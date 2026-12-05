import { useEffect, useState } from 'react'
import { stationById } from '../data/stations.js'
import { getUserId, onUserChange, supabase } from './supabase.js'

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
// réseau manque. Renvoie true si le serveur a refusé une action.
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
      if (error && status === 0) break // Hors ligne : on réessaiera au retour du réseau.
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
  for (const key of [VISITED_KEY, UNSEEN_KEY, PENDING_KEY, OWNER_KEY]) localStorage.removeItem(key)
}

// Se déconnecter : on tente d'envoyer les actions en attente, puis on quitte la
// session de cet appareil seulement. Le cache est vidé quand Supabase signale la
// déconnexion (voir useVisited), et un nouveau compte anonyme est créé.
export async function signOut() {
  await flush().catch(() => {})
  await supabase.auth.signOut({ scope: 'local' })
}

// Migration, envoi des actions en attente, puis lecture de la collection.
async function sync() {
  const userId = await getUserId()
  await migrate(userId)
  await flush()
  const { data, error } = await supabase
    .from('visits')
    .select('station_id')
    .eq('user_id', userId)
    .order('visited_at')
  if (error) throw error
  return { userId, ids: data.map((row) => row.station_id) }
}

export function useVisited() {
  const [visited, setVisited] = useState(() => load(VISITED_KEY))
  const [unseen, setUnseen] = useState(() => load(UNSEEN_KEY))

  // Remplace la collection par celle du serveur (plus les actions en attente).
  const refresh = () =>
    sync()
      .then(async ({ userId, ids }) => {
        // L'utilisateur a changé pendant le chargement : ce résultat est périmé.
        if (userId !== (await getUserId())) return
        const next = withPending(ids)
        const nextUnseen = load(UNSEEN_KEY).filter((id) => next.includes(id))
        setVisited(next)
        setUnseen(nextUnseen)
        save(VISITED_KEY, next)
        save(UNSEEN_KEY, nextUnseen)
      })
      .catch((error) => console.error('Synchronisation avec Supabase impossible :', error))

  // Au lancement, puis à chaque retour du réseau et à chaque changement d'utilisateur.
  useEffect(() => {
    if (!supabase) return
    refresh()
    window.addEventListener('online', refresh)
    const stop = onUserChange((userId) => {
      if (!userId) clearCollection() // Déconnexion.
      setVisited(load(VISITED_KEY))
      setUnseen(load(UNSEEN_KEY))
      refresh()
    })
    return () => {
      window.removeEventListener('online', refresh)
      stop()
    }
  }, [])

  // Reste à jour si l'app est ouverte dans un autre onglet du navigateur.
  useEffect(() => {
    const onStorage = ({ key }) => {
      if (key === VISITED_KEY || key === null) setVisited(load(VISITED_KEY))
      if (key === UNSEEN_KEY || key === null) setUnseen(load(UNSEEN_KEY))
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
    if (adding) update([...visited, id], [...without(unseen), id])
    else update(without(visited), without(unseen))

    if (!supabase) return
    save(PENDING_KEY, { ...loadPending(), [id]: { op: adding ? 'add' : 'remove', at: new Date().toISOString() } })
    // Refus du serveur : on revient à son état. Hors ligne : l'action attend.
    flush()
      .then((rejected) => rejected && refresh())
      .catch((error) => console.error('Connexion à Supabase impossible :', error))
  }

  const markSeen = () => {
    setUnseen([])
    save(UNSEEN_KEY, [])
  }

  return { visited, unseen, toggle, markSeen }
}
