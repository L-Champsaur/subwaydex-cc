import { useEffect, useState } from 'react'
import { stationById } from '../data/stations.js'
import { clearBanner, setBanner, showToast } from './notice.js'
import { getUserId, onUserChange, ping, supabase } from './supabase.js'

// Supabase (table visits) est la source de vérité. Ce cache local permet
// un affichage instantané au lancement, et hors ligne.
const VISITED_KEY = 'subwaydex:visited'
// Stations ajoutées depuis le dernier passage dans l'onglet Collection (local seulement).
const UNSEEN_KEY = 'subwaydex:unseen'
// Actions pas encore envoyées à Supabase : { [stationId]: { op: 'add' | 'remove', at } }.
// Une seule entrée par station : seule la dernière action compte.
const PENDING_KEY = 'subwaydex:pending'
// Utilisateur à qui appartient le cache local. S'il diffère de l'utilisateur
// connecté (premier lancement, connexion par lien), le cache est ajouté à son compte.
const OWNER_KEY = 'subwaydex:cache-owner'
// Date de visite de chaque station : { [stationId]: date ISO }. Clé à part : le
// cache des visites garde son ancien format. Une date absente est simplement inconnue.
const DATES_KEY = 'subwaydex:visited-at'

function load(key) {
  try {
    const ids = JSON.parse(localStorage.getItem(key))
    if (!Array.isArray(ids)) return []
    return [...new Set(ids)].filter((id) => Object.hasOwn(stationById, id))
  } catch {
    return []
  }
}

function save(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value))
  } catch {
    // Stockage indisponible : la collection vit le temps de la session.
  }
}

function loadDates() {
  try {
    const dates = JSON.parse(localStorage.getItem(DATES_KEY))
    if (!dates || typeof dates !== 'object' || Array.isArray(dates)) return {}
    return Object.fromEntries(Object.entries(dates).filter(([, at]) => typeof at === 'string'))
  } catch {
    return {}
  }
}

// Dates des stations visitées : celle du serveur, sinon celle du tampon en attente
// d'envoi (visite faite hors ligne), sinon celle déjà connue localement.
function datesFor(ids, serverDates = {}) {
  const pending = loadPending()
  const known = loadDates()
  return Object.fromEntries(
    ids
      .map((id) => [id, serverDates[id] ?? (pending[id]?.op === 'add' ? pending[id].at : known[id])])
      .filter(([, at]) => at),
  )
}

function loadPending() {
  try {
    const pending = JSON.parse(localStorage.getItem(PENDING_KEY))
    return pending && typeof pending === 'object' ? pending : {}
  } catch {
    return {}
  }
}

// Visites du serveur, corrigées par les actions pas encore envoyées.
function withPending(ids) {
  const pending = loadPending()
  const kept = ids.filter((id) => Object.hasOwn(stationById, id) && pending[id]?.op !== 'remove')
  const added = Object.keys(pending).filter((id) => pending[id].op === 'add' && !kept.includes(id))
  return [...kept, ...added]
}

// Le cache vient d'un autre utilisateur (ou d'avant Supabase) : on l'ajoute au
// compte connecté. Les stations déjà présentes sont ignorées : union, sans perte.
async function migrate(userId) {
  if (localStorage.getItem(OWNER_KEY) === userId) return
  const ids = load(VISITED_KEY)
  if (ids.length) {
    // Dates inconnues : on les espace d'une milliseconde pour garder l'ordre.
    const base = Date.now() - ids.length
    const rows = ids.map((id, i) => ({
      user_id: userId,
      station_id: id,
      visited_at: new Date(base + i).toISOString(),
    }))
    const { error } = await supabase
      .from('visits')
      .upsert(rows, { onConflict: 'user_id,station_id', ignoreDuplicates: true })
    if (error) throw error
  }
  localStorage.setItem(OWNER_KEY, userId)
}

function send(userId, id, { op, at }) {
  const visits = supabase.from('visits')
  if (op === 'add') {
    return visits.upsert(
      { user_id: userId, station_id: id, visited_at: at },
      { onConflict: 'user_id,station_id', ignoreDuplicates: true },
    )
  }
  return visits.delete().eq('user_id', userId).eq('station_id', id)
}

// Envoie les actions en attente, une par une. S'arrête sans rien perdre si le
// réseau manque (erreur levée). Renvoie true si le serveur a refusé une action.
let flushing = null
function flush() {
  flushing ??= (async () => {
    let rejected = false
    const userId = await getUserId()
    for (;;) {
      const [entry] = Object.entries(loadPending())
      if (!entry) break
      const [id, action] = entry
      const { error, status } = await send(userId, id, action)
      if (error && status === 0) throw error // Hors ligne : on réessaiera au retour du réseau.
      if (error) {
        console.error(`Visite de ${id} refusée par Supabase :`, error)
        rejected = true
      }
      // Retire l'action, sauf si une plus récente l'a remplacée pendant l'envoi.
      const pending = loadPending()
      if (pending[id]?.op === action.op && pending[id]?.at === action.at) {
        delete pending[id]
        save(PENDING_KEY, pending)
      }
    }
    return rejected
  })().finally(() => {
    flushing = null
  })
  return flushing
}

// Vide la collection locale (à la déconnexion : elle reste dans le compte email).
function clearCollection() {
  for (const key of [VISITED_KEY, UNSEEN_KEY, PENDING_KEY, OWNER_KEY, DATES_KEY]) localStorage.removeItem(key)
}

// Se déconnecter : on tente d'envoyer les actions en attente, puis on quitte la
// session de cet appareil seulement. Le cache est vidé quand Supabase signale la
// déconnexion (voir useVisited), et un nouveau compte anonyme est créé.
export async function signOut() {
  await flush().catch(() => {})
  await supabase.auth.signOut({ scope: 'local' })
}

// Retour du réseau. Événements écoutés (voir useVisited) : « online », « offline »
// et retour de l'app au premier plan. Au moindre signe, une sonde rapide (ping,
// 3 s au plus) décide : réseau revenu, le bandeau part et la synchro repart ;
// sinon, bandeau « hors ligne ». En dernier recours, tant qu'un bandeau est
// affiché, la sonde (puis la synchro) est relancée de plus en plus rarement
// (RETRY_DELAYS, puis 60 s), jusqu'à la prochaine synchro réussie : les
// événements sont peu fiables sur iPhone, et Supabase peut revenir sans
// prévenir, ou refuser durablement (inutile alors d'insister toutes les 5 s).
const RETRY_DELAYS = [5000, 10_000, 30_000, 60_000]
let reconnect = null // Sonde puis synchro ; fournie par useVisited.
let retry = null
let attempt = 0 // Relances depuis la dernière synchro réussie.

// banner : 'offline' (réseau absent) ou 'unreachable' (Supabase injoignable).
// Une relance déjà prévue n'est pas avancée. App cachée au moment de la relance :
// rien, le retour au premier plan relance de lui-même (voir useVisited).
function retryLater(banner) {
  setBanner(banner)
  if (retry) return
  const delay = RETRY_DELAYS[Math.min(attempt, RETRY_DELAYS.length - 1)]
  attempt += 1
  retry = setTimeout(() => {
    retry = null
    if (document.visibilityState === 'visible') reconnect?.()
  }, delay)
}

const goOffline = () => retryLater('offline')

function stopPolling() {
  clearTimeout(retry)
  retry = null
}

// Synchro impossible : la sonde dit si c'est le réseau (bandeau « hors ligne »)
// ou Supabase (« sauvegarde indisponible » : en panne, en pause, qui refuse, ou
// requête partie pendant la coupure et abandonnée depuis). Dans les deux cas,
// on réessaie plus tard. L'erreur détaillée reste dans la console.
async function syncFailed(context, error) {
  console.error(context, error)
  retryLater((await ping()) ? 'unreachable' : 'offline')
}

// Synchro réussie : le réseau est là. Tout est envoyé : plus de bandeau.
function syncDone() {
  stopPolling()
  attempt = 0
  if (Object.keys(loadPending()).length === 0) setBanner(null)
}

// Migration, envoi des actions en attente, puis lecture de la collection.
async function sync() {
  const userId = await getUserId()
  await migrate(userId)
  await flush()
  const { data, error } = await supabase
    .from('visits')
    .select('station_id, visited_at')
    .eq('user_id', userId)
    .order('visited_at')
  if (error) throw error
  const dates = Object.fromEntries(data.map((row) => [row.station_id, row.visited_at]))
  return { userId, ids: data.map((row) => row.station_id), dates }
}

export function useVisited() {
  const [visited, setVisited] = useState(() => load(VISITED_KEY))
  const [unseen, setUnseen] = useState(() => load(UNSEEN_KEY))
  const [visitedAt, setVisitedAt] = useState(() => loadDates())

  // Remplace la collection par celle du serveur (plus les actions en attente).
  const refresh = () =>
    sync()
      .then(async ({ userId, ids, dates }) => {
        // L'utilisateur a changé pendant le chargement : ce résultat est périmé.
        if (userId !== (await getUserId())) return
        const next = withPending(ids)
        const nextUnseen = load(UNSEEN_KEY).filter((id) => next.includes(id))
        const nextDates = datesFor(next, dates)
        setVisited(next)
        setUnseen(nextUnseen)
        setVisitedAt(nextDates)
        save(VISITED_KEY, next)
        save(UNSEEN_KEY, nextUnseen)
        save(DATES_KEY, nextDates)
        syncDone()
      })
      .catch((error) => syncFailed('Synchronisation avec Supabase impossible :', error))

  // Synchro au lancement et à chaque changement d'utilisateur. Au retour du
  // réseau ou de l'app au premier plan (Supabase était peut-être injoignable) :
  // sonde d'abord, puis synchro si elle répond.
  useEffect(() => {
    if (!supabase) return
    let checking = false
    const check = async () => {
      if (checking) return
      checking = true
      try {
        if (!(await ping())) return goOffline()
        stopPolling()
        clearBanner('offline')
        refresh()
      } finally {
        checking = false
      }
    }
    reconnect = check
    if (!navigator.onLine) goOffline()
    refresh()
    const onVisible = () => document.visibilityState === 'visible' && check()
    window.addEventListener('online', check)
    window.addEventListener('offline', goOffline)
    document.addEventListener('visibilitychange', onVisible)
    const stop = onUserChange((userId) => {
      if (!userId) clearCollection() // Déconnexion.
      setVisited(load(VISITED_KEY))
      setUnseen(load(UNSEEN_KEY))
      setVisitedAt(loadDates())
      refresh()
    })
    return () => {
      window.removeEventListener('online', check)
      window.removeEventListener('offline', goOffline)
      document.removeEventListener('visibilitychange', onVisible)
      stopPolling()
      reconnect = null
      stop()
    }
  }, [])

  // Reste à jour si l'app est ouverte dans un autre onglet du navigateur.
  useEffect(() => {
    const onStorage = ({ key }) => {
      if (key === VISITED_KEY || key === null) setVisited(load(VISITED_KEY))
      if (key === UNSEEN_KEY || key === null) setUnseen(load(UNSEEN_KEY))
      if (key === DATES_KEY || key === null) setVisitedAt(loadDates())
    }
    window.addEventListener('storage', onStorage)
    return () => window.removeEventListener('storage', onStorage)
  }, [])

  const update = (nextVisited, nextUnseen) => {
    setVisited(nextVisited)
    setUnseen(nextUnseen)
    save(VISITED_KEY, nextVisited)
    save(UNSEEN_KEY, nextUnseen)
  }

  // Mise à jour optimiste : le tampon s'affiche tout de suite, l'envoi suit.
  // Annuler une visite retire aussi son signalement, s'il n'a pas été vu.
  const toggle = (id) => {
    const adding = !visited.includes(id)
    const without = (ids) => ids.filter((other) => other !== id)
    const at = new Date().toISOString()
    if (adding) update([...visited, id], [...without(unseen), id])
    else update(without(visited), without(unseen))
    const { [id]: _, ...otherDates } = visitedAt
    const nextDates = adding ? { ...otherDates, [id]: at } : otherDates
    setVisitedAt(nextDates)
    save(DATES_KEY, nextDates)

    if (!supabase) return
    save(PENDING_KEY, { ...loadPending(), [id]: { op: adding ? 'add' : 'remove', at } })
    // Refus du serveur : on le dit et on revient à son état. Hors ligne : l'action attend.
    flush()
      .then((rejected) => {
        if (!rejected) return syncDone()
        showToast('Une visite n’a pas pu être enregistrée', 'error')
        refresh()
      })
      .catch((error) => syncFailed('Connexion à Supabase impossible :', error))
  }

  const markSeen = () => {
    setUnseen([])
    save(UNSEEN_KEY, [])
  }

  return { visited, visitedAt, unseen, toggle, markSeen }
}
