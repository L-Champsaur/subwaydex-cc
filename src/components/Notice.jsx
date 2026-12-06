import { hideToast, useNotice } from '../lib/notice.js'
import { alertIcon, checkIcon } from './icons.jsx'

// Bandeaux d'état : texte et icône (hors ligne : wifi barré ; serveur
// injoignable : nuage barré).
const banners = {
  offline: {
    text: 'Hors ligne : vos visites seront enregistrées au retour du réseau',
    icon: <path d="M2 8.5a15 15 0 0 1 20 0M5.5 12a10 10 0 0 1 13 0M9 15.5a5 5 0 0 1 6 0M12 19h.01M3 3l18 18" />,
  },
  unreachable: {
    text: 'Sauvegarde en ligne indisponible pour le moment. Vos visites restent sur cet appareil.',
    icon: <path d="M7 18h10a4 4 0 0 0 .5-8 6 6 0 0 0-11.4 1.5A3.3 3.3 0 0 0 7 18zM4 4l16 16" />,
  },
}

// Bandeau d'état (au-dessus de la barre d'onglets) et pastille éphémère (en haut).
export default function Notice() {
  const { banner, toast } = useNotice()
  return (
    <>
      {banner && (
        <p className="notice-banner" role="status">
          <span className="notice-banner-icon">
            <svg viewBox="0 0 24 24" aria-hidden="true">
              {banners[banner].icon}
            </svg>
          </span>
          {banners[banner].text}
        </p>
      )}
      {toast && (
        <p
          key={toast.id}
          className={toast.tone === 'error' ? 'toast is-error' : 'toast'}
          role={toast.tone === 'error' ? 'alert' : 'status'}
          onAnimationEnd={(event) => event.animationName === 'toast' && hideToast()}
        >
          <svg viewBox="0 0 24 24" aria-hidden="true">
            {toast.tone === 'error' ? alertIcon : checkIcon}
          </svg>
          {toast.text}
        </p>
      )}
    </>
  )
}
