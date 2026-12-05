import { useEffect, useState } from 'react'
import Sheet from './Sheet.jsx'
import { supabase } from '../lib/supabase.js'
import { signOut } from '../lib/useVisited.js'

// Sans SMTP perso, Supabase envoie 2 emails par heure pour tout le projet, et
// impose 60 s entre deux liens pour la même personne (erreur 429).
function errorMessage(error) {
  if (error.status === 429) {
    const seconds = error.message.match(/(\d+) seconds?/)?.[1]
    return seconds
      ? `Un lien vient d’être envoyé. Réessayez dans ${seconds} s.`
      : 'Trop d’emails envoyés (2 par heure au maximum). Réessayez plus tard.'
  }
  return 'Envoi impossible. Réessayez plus tard.'
}

// Panneau « Mon compte » : sauvegarder la collection avec un email (le compte
// anonyme devient permanent), ou se connecter à un compte existant par lien.
// linkError : message à afficher au retour d'un lien expiré ou déjà utilisé.
export default function Account({ ref, linkError = null }) {
  const [user, setUser] = useState(null)
  const [email, setEmail] = useState('')
  // form : saisie de l'email ; exists : l'email a déjà un compte ; sent : lien envoyé.
  const [step, setStep] = useState('form')
  const [error, setError] = useState(null)
  const [busy, setBusy] = useState(false)

  useEffect(() => {
    if (linkError) setError(linkError)
  }, [linkError])

  useEffect(() => {
    if (!supabase) return
    const { data } = supabase.auth.onAuthStateChange((_event, session) => setUser(session?.user ?? null))
    return () => data.subscription.unsubscribe()
  }, [])

  // save : relier l'email au compte anonyme ; signIn : lien de connexion.
  const send = async (action) => {
    setBusy(true)
    setError(null)
    const emailRedirectTo = window.location.origin
    const { error } =
      action === 'save'
        ? await supabase.auth.updateUser({ email }, { emailRedirectTo })
        : await supabase.auth.signInWithOtp({ email, options: { emailRedirectTo, shouldCreateUser: false } })
    setBusy(false)
    if (!error) setStep('sent')
    else if (action === 'save' && ['email_exists', 'user_already_exists'].includes(error.code)) setStep('exists')
    else {
      console.error('Envoi du lien impossible :', error)
      setError(errorMessage(error))
    }
  }

  const restart = () => {
    setStep('form')
    setError(null)
  }

  let content
  if (!supabase) {
    content = <p>La sauvegarde en ligne n’est pas configurée : votre collection reste sur cet appareil.</p>
  } else if (user?.email && !user.is_anonymous) {
    content = (
      <>
        <p>
          Connecté avec <strong>{user.email}</strong>. Votre collection est sauvegardée et vous la
          retrouvez sur chaque appareil connecté à cet email.
        </p>
        <button
          type="button"
          className="account-button"
          onClick={async () => {
            await signOut()
            setEmail('')
            restart()
          }}
        >
          Se déconnecter
        </button>
      </>
    )
  } else if (step === 'sent') {
    content = (
      <>
        <p>
          Lien envoyé à <strong>{email}</strong>. Ouvrez-le sur cet appareil. Pensez à regarder dans
          les spams.
        </p>
        <button type="button" className="account-link" onClick={restart}>
          Changer d’email
        </button>
      </>
    )
  } else if (step === 'exists') {
    content = (
      <>
        <p>
          <strong>{email}</strong> a déjà un compte. Recevez un lien pour vous y connecter : les
          stations de cet appareil seront ajoutées à sa collection.
        </p>
        <button type="button" className="account-button" disabled={busy} onClick={() => send('signIn')}>
          Recevoir un lien de connexion
        </button>
        {error && <p className="account-error">{error}</p>}
        <button type="button" className="account-link" onClick={restart}>
          Changer d’email
        </button>
      </>
    )
  } else {
    content = (
      <form
        className="account"
        onSubmit={(event) => {
          event.preventDefault()
          send('save')
        }}
      >
        <p>
          Sauvegardez votre collection avec votre email pour la retrouver sur un autre appareil. Pas
          de mot de passe : vous recevez un lien.
        </p>
        <input
          className="account-input"
          type="email"
          required
          autoComplete="email"
          placeholder="vous@exemple.fr"
          aria-label="Email"
          value={email}
          onChange={(event) => setEmail(event.target.value.trim())}
        />
        <button type="submit" className="account-button" disabled={busy}>
          Recevoir un lien
        </button>
        {error && <p className="account-error">{error}</p>}
      </form>
    )
  }

  return (
    <Sheet ref={ref} label="Mon compte">
      <div className="account">{content}</div>
    </Sheet>
  )
}
