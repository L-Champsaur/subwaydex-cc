import { useEffect, useState } from 'react'
import Sheet from './Sheet.jsx'
import { alertIcon, checkIcon } from './icons.jsx'
import { supabase, verifyEmailCode } from '../lib/supabase.js'
import { signOut } from '../lib/useVisited.js'

// Supabase limite le nombre d'emails par heure pour tout le projet, et impose
// 60 s entre deux envois pour la même personne (erreur 429).
function errorMessage(error) {
  if (error.status === 429) {
    const seconds = error.message.match(/(\d+) seconds?/)?.[1]
    return seconds
      ? `Un email vient d’être envoyé. Réessayez dans ${seconds} s.`
      : 'Trop d’emails envoyés. Réessayez dans quelques minutes.'
  }
  return 'Envoi impossible. Réessayez plus tard.'
}

// Supabase renvoie la même erreur (otp_expired) pour un code faux ou expiré.
function codeErrorMessage(error) {
  if (error.status === 429) return 'Trop d’essais. Réessayez dans quelques minutes.'
  if (error.status === 0 || error.name === 'AuthRetryableFetchError')
    return 'Pas de connexion. Réessayez quand le réseau revient.'
  if (error.code === 'otp_expired') return 'Code incorrect ou expiré. Vérifiez-le, ou demandez-en un nouveau.'
  return 'Vérification impossible. Réessayez plus tard.'
}

// Panneau « Mon compte » : sauvegarder la collection avec un email (le compte
// anonyme devient permanent), ou se connecter à un compte existant par lien.
// linkError : message à afficher au retour d'un lien expiré ou déjà utilisé.
export default function Account({ ref, linkError = null }) {
  const [user, setUser] = useState(null)
  const [email, setEmail] = useState('')
  // form : saisie de l'email ; exists : l'email a déjà un compte ; sent : lien et code envoyés.
  const [step, setStep] = useState('form')
  // Dernier envoi ('save' ou 'signIn') : il décide du type de code à vérifier.
  const [action, setAction] = useState('save')
  const [code, setCode] = useState('')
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
    setAction(action)
    setCode('')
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

  // Code reçu par email : même résultat que le lien. Le panneau passe à
  // « Connecté avec … » quand Supabase signale la nouvelle session.
  const verify = async () => {
    setBusy(true)
    setError(null)
    const type = action === 'save' ? 'email_change' : 'email'
    const { error } = await verifyEmailCode({ email, token: code, type })
    setBusy(false)
    if (!error) return
    console.error('Code refusé :', error)
    setError(codeErrorMessage(error))
  }

  const restart = () => {
    setStep('form')
    setError(null)
  }

  // Affichage seulement : message d'erreur dans un encadré rouge.
  const errorBox = error && (
    <p className="account-error" role="alert">
      <svg viewBox="0 0 24 24" aria-hidden="true">
        {alertIcon}
      </svg>
      {error}
    </p>
  )

  let content
  if (!supabase) {
    content = <p>La sauvegarde en ligne n’est pas configurée : votre collection reste sur cet appareil.</p>
  } else if (user?.email && !user.is_anonymous) {
    content = (
      <div className="account-saved">
        <div className="account-saved-body">
          <span className="account-saved-check" aria-hidden="true">
            <svg viewBox="0 0 24 24">{checkIcon}</svg>
          </span>
          <div>
            <p className="account-saved-title">Collection sauvegardée</p>
            <p className="account-saved-email">{user.email}</p>
            <p className="account-saved-hint">Retrouvez-la sur chaque appareil connecté à cet email.</p>
          </div>
        </div>
        <div className="account-saved-footer">
          <button
            type="button"
            className="account-sign-out"
            onClick={async () => {
              await signOut()
              setEmail('')
              restart()
            }}
          >
            Se déconnecter
          </button>
        </div>
      </div>
    )
  } else if (step === 'sent') {
    // Cases du code : une par chiffre (8 par défaut, plus si le code est plus long).
    const boxes = Math.max(8, code.length)
    content = (
      <>
        <div className="account-sent">
          <span className="account-sent-icon" aria-hidden="true">
            <svg viewBox="0 0 24 24">
              <rect x="3" y="5" width="18" height="14" rx="2" />
              <path d="m3 7 9 6 9-6" />
            </svg>
          </span>
          <p>
            Email envoyé à <strong>{email}</strong>. Ouvrez le lien sur cet appareil, ou tapez le code
            reçu. <span className="account-muted">Pensez à regarder dans les spams.</span>
          </p>
        </div>
        <form
          className="account"
          onSubmit={(event) => {
            event.preventDefault()
            verify()
          }}
        >
          {/* Un seul champ (remplissage automatique iOS), affiché en cases. */}
          <div className={error && code ? 'code-field is-error' : 'code-field'}>
            <input
              className="account-code"
              type="text"
              inputMode="numeric"
              autoComplete="one-time-code"
              pattern="[0-9]{6,10}"
              maxLength={10}
              required
              aria-label="Code reçu par email"
              value={code}
              onChange={(event) => setCode(event.target.value.replace(/\D/g, ''))}
            />
            <div className="code-boxes" aria-hidden="true">
              {Array.from({ length: boxes }, (_, i) => (
                <span key={i} className={i === Math.min(code.length, boxes - 1) ? 'is-next' : undefined}>
                  {code[i]}
                </span>
              )).flatMap((box, i) =>
                boxes === 8 && i === 4 ? [<i key="dash" className="code-dash" />, box] : [box],
              )}
            </div>
          </div>
          {errorBox}
          <button type="submit" className="button-primary" disabled={busy}>
            Valider le code
          </button>
        </form>
        <div className="account-links">
          <button type="button" className="account-link" disabled={busy} onClick={() => send(action)}>
            Renvoyer un email
          </button>
          <button type="button" className="account-link" onClick={restart}>
            Changer d’email
          </button>
        </div>
      </>
    )
  } else if (step === 'exists') {
    content = (
      <>
        <p>
          <strong>{email}</strong> a déjà un compte. Recevez un lien et un code pour vous y connecter :{' '}
          <span className="account-muted">les stations de cet appareil seront ajoutées à sa collection.</span>
        </p>
        <button type="button" className="button-primary" disabled={busy} onClick={() => send('signIn')}>
          Recevoir un lien et un code
        </button>
        {errorBox}
        <div className="account-links">
          <button type="button" className="account-link" onClick={restart}>
            Changer d’email
          </button>
        </div>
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
        {/* Retour d'un lien expiré : le message passe en tête. */}
        {error === linkError && errorBox}
        <p>
          Sauvegardez votre collection avec votre email pour la retrouver sur un autre appareil.{' '}
          <span className="account-muted">Pas de mot de passe : vous recevez un lien et un code.</span>
        </p>
        <label className="account-field">
          <span>Email</span>
          <input
            className="account-input"
            type="email"
            required
            autoComplete="email"
            placeholder="vous@exemple.fr"
            value={email}
            onChange={(event) => setEmail(event.target.value.trim())}
          />
        </label>
        <button type="submit" className="button-primary" disabled={busy}>
          Recevoir un lien et un code
        </button>
        {error !== linkError && errorBox}
      </form>
    )
  }

  return (
    <Sheet ref={ref} label="Mon compte">
      <div className="account">{content}</div>
    </Sheet>
  )
}
