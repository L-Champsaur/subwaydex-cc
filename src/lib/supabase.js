import { createClient } from '@supabase/supabase-js'

const url = import.meta.env.VITE_SUPABASE_URL
const key = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY

if (!url || !key) {
  console.error(
    'Supabase non configuré : renseignez VITE_SUPABASE_URL et VITE_SUPABASE_PUBLISHABLE_KEY dans .env.local. La collection reste sur cet appareil.',
  )
}

// La session (et donc l'identifiant de l'appareil) est gardée dans le localStorage.
export const supabase = url && key ? createClient(url, key) : null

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
