import { hideToast, useNotice } from '../lib/notice.js'
import { checkIcon, infoIcon } from './icons.jsx'

const banners = {
  offline: 'Hors ligne : vos visites seront enregistrées au retour du réseau',
  unreachable: 'Sauvegarde en ligne indisponible pour le moment. Vos visites restent sur cet appareil.',
}

// Bandeau d'état (au-dessus de la barre d'onglets) et pastille éphémère.
export default function Notice() {
  const { banner, toast } = useNotice()
  return (
    <>
      {banner && (
        <p className="notice-banner" role="status">
          <svg viewBox="0 0 24 24" aria-hidden="true">
            {infoIcon}
          </svg>
          {banners[banner]}
        </p>
      )}
      {toast && (
        <p
          key={toast.id}
          className={toast.tone === 'error' ? 'toast is-error' : 'toast'}
          role={toast.tone === 'error' ? 'alert' : 'status'}
          onAnimationEnd={hideToast}
        >
          <svg viewBox="0 0 24 24" aria-hidden="true">
            {toast.tone === 'error' ? infoIcon : checkIcon}
          </svg>
          {toast.text}
        </p>
      )}
    </>
  )
}
