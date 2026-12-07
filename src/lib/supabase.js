import { createClient } from '@supabase/supabase-js'

const url = import.meta.env.VITE_SUPABASE_URL
const key = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY

if (!url || !key) {
  console.error(
    'Supabase non configuré : renseignez VITE_SUPABASE_URL et VITE_SUPABASE_PUBLISHABLE_KEY dans .env.local. La collection reste sur cet appareil.',
  )
}

// Retour depuis un lien reçu par email : Supabase lit les jetons dans le #
// de l'adresse, puis l'efface. On le note avant qu'il disparaisse.
const fromEmailLink = window.location.hash.includes('access_token=')

// Lien expiré ou déjà utilisé : Supabase renvoie une erreur dans le #
// (ex. #error=access_denied&error_code=otp_expired&error_description=…).
// On la retient, puis on remplace l'adresse par l'onglet où se trouve « Mon
// compte », avant que l'app ne lise le # pour choisir son écran.
const hashParams = new URLSearchParams(window.location.hash.slice(1))
let linkError = hashParams.get('error_code') ?? hashParams.get('error')
if (linkError) {
  console.error('Lien email refusé par Supabase :', Object.fromEntries(hashParams))
  history.replaceState(null, '', '#/progression')
}

// Rend l'erreur du lien une seule fois (null s'il n'y en a pas).
export function takeLinkError() {
  const error = linkError
  linkError = null
  return error
}

// Délai maximal d'une requête Supabase. Sans lui, une requête partie pendant une
// coupure peut rester bloquée longtemps (iPhone), et la synchro, qui n'en lance
// qu'une à la fois, attend avec elle. Une requête abandonnée finit en erreur
// réseau (status 0), comme hors ligne : l'action reste en attente.
const REQUEST_TIMEOUT = 10_000

function fetchWithTimeout(input, init = {}) {
  if (init.signal) return fetch(input, init)
  const controller = new AbortController()
  const timer = setTimeout(() => controller.abort(), REQUEST_TIMEOUT)
  return fetch(input, { ...init, signal: controller.signal }).finally(() => clearTimeout(timer))
}

// La session (et donc l'identifiant de l'appareil) est gardée dans le localStorage.
export const supabase = url && key ? createClient(url, key, { global: { fetch: fetchWithTimeout } }) : null

// Sonde réseau : Supabase répond-il, en moins de `timeout` ms ? Requête « no-cors »
// sans en-tête (pas de requête préalable CORS) : toute réponse, même une erreur
// HTTP, prouve que le réseau est revenu. navigator.onLine ne suffit pas : sur
// iPhone, il reste souvent à true sans réseau, et l'événement « online » tarde.
export async function ping(timeout = 3000) {
  if (!supabase) return false
  const controller = new AbortController()
  const timer = setTimeout(() => controller.abort(), timeout)
  try {
    await fetch(`${url}/auth/v1/health`, { mode: 'no-cors', cache: 'no-store', signal: controller.signal })
    return true
  } catch {
    return false
  } finally {
    clearTimeout(timer)
  }
}

// Un compte anonyme devenu permanent garde un jeton marqué « anonyme » jusqu'à
// son renouvellement (doc « Convert an anonymous user ») : on le renouvelle.
if (supabase && fromEmailLink) {
  supabase.auth.getSession().then(() => supabase.auth.refreshSession())
}

// Code reçu par email, à la place du lien (utile dans l'app ajoutée à l'écran
// d'accueil de l'iPhone, qui ne partage pas sa session avec Safari).
// type : 'email_change' après updateUser (sauvegarde du compte anonyme),
// 'email' après signInWithOtp (connexion à un compte existant).
// Même suite qu'avec le lien : le jeton est renouvelé pour ne plus être « anonyme ».
export async function verifyEmailCode({ email, token, type }) {
  const { error } = await supabase.auth.verifyOtp({ email, token, type })
  if (error) return { error }
  if (type === 'email_change') await supabase.auth.refreshSession()
  return { error: null }
}

async function sessionUserId() {
  const { data } = await supabase.auth.getSession()
  return data.session?.user.id ?? null
}

async function signIn() {
  // Un autre onglet a peut-être créé le compte pendant qu'on attendait le verrou.
  const existing = await sessionUserId()
  if (existing) return existing
  const { data, error } = await supabase.auth.signInAnonymously()
  if (error) throw error
  return data.user.id
}

// Un seul appel partagé : React lance les effets deux fois en développement,
// et deux connexions simultanées créeraient deux utilisateurs anonymes.
// Entre onglets, un verrou du navigateur joue le même rôle.
let userIdPromise = null

export function getUserId() {
  userIdPromise ??= (async () => {
    const existing = await sessionUserId()
    if (existing) return existing
    if (!navigator.locks) return signIn()
    return navigator.locks.request('subwaydex:anonymous-sign-in', signIn)
  })().catch((error) => {
    userIdPromise = null // On réessaiera au prochain appel (ex. retour du réseau).
    throw error
  })
  return userIdPromise
}

// Changement d'utilisateur (connexion par lien, déconnexion, ou action faite
// dans un autre onglet) : getUserId() oublie l'ancien identifiant et l'app est
// prévenue. Le passage de « personne » à un compte anonyme, créé par
// getUserId() lui-même, ne compte pas.
const userListeners = new Set()
let knownUserId = null

export function onUserChange(listener) {
  userListeners.add(listener)
  return () => userListeners.delete(listener)
}

supabase?.auth.onAuthStateChange((_event, session) => {
  const id = session?.user.id ?? null
  if (id === knownUserId) return
  const previous = knownUserId
  knownUserId = id
  userIdPromise = id ? Promise.resolve(id) : null
  // Par précaution, l'app n'appelle pas Supabase depuis l'intérieur de ce callback.
  if (previous) setTimeout(() => userListeners.forEach((listener) => listener(id)))
})
