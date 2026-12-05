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

// Un seul appel partagé : React lance les effets deux fois en développement,
// et deux connexions simultanées créeraient deux utilisateurs anonymes.
let userIdPromise = null

export function getUserId() {
  userIdPromise ??= (async () => {
    const { data } = await supabase.auth.getSession()
    if (data.session) return data.session.user.id
    const { data: signedIn, error } = await supabase.auth.signInAnonymously()
    if (error) throw error
    return signedIn.user.id
  })().catch((error) => {
    userIdPromise = null // On réessaiera au prochain appel (ex. retour du réseau).
    throw error
  })
  return userIdPromise
}
