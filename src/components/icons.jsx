// Style commun : trait épais et arrondi, aplat translucide de la même couleur.
const soft = { fill: 'currentColor', fillOpacity: 0.2 }

export const metroIcon = (
  <>
    <path {...soft} d="M5 10.5a7 7 0 0 1 14 0V15a3.5 3.5 0 0 1-3.5 3.5h-7A3.5 3.5 0 0 1 5 15Z" />
    <path d="M8.2 12.5V10.2A3 3 0 0 1 11.2 7.2h1.6a3 3 0 0 1 3 3v2.3ZM9 15.5h.01M15 15.5h.01M8 19l-1.5 2M16 19l1.5 2" />
  </>
)

export const closeIcon = <path d="m6 6 12 12M18 6 6 18" />

export const alphaIcon = (
  <path d="M3.5 11 7 3.5 10.5 11M4.8 8.5h4.4M4 14.5h6l-6 6h6M17 5v14m0 0 3.5-3.5M17 19l-3.5-3.5" />
)

// Rame vue de face, en aplats : même dessin que l'icône de l'onglet du navigateur
// (public/favicon.svg). `window` est la couleur des vitres et des phares.
export function BrandTrain({ color, window }) {
  return (
    <g>
      <path fill={color} d="M6.5 10a5.5 5.5 0 0 1 11 0v5.5a2.5 2.5 0 0 1-2.5 2.5H9a2.5 2.5 0 0 1-2.5-2.5Z" />
      <path fill={window} d="M8.6 11.6V10a2 2 0 0 1 2-2h2.8a2 2 0 0 1 2 2v1.6Z" />
      <circle cx="9.3" cy="15.2" r="1.05" fill={window} />
      <circle cx="14.7" cy="15.2" r="1.05" fill={window} />
      <path d="m8.8 18-1.4 2.4M15.2 18l1.4 2.4" stroke={color} strokeWidth="1.5" fill="none" />
    </g>
  )
}

export const checkIcon = <path d="m5 12.5 4.5 4.5L19 7.5" />

// Alerte : cercle et point d'exclamation (erreurs).
export const alertIcon = (
  <>
    <circle cx="12" cy="12" r="9" />
    <path d="M12 7v6M12 16h.01" />
  </>
)

export const chartIcon = (
  <>
    <path fill="currentColor" fillOpacity="0.2" stroke="none" d="M4 17.5 9 12l4 3.5 7-8V20H4Z" />
    <path d="M4 17.5 9 12l4 3.5 7-8M15 7.5h5v5" />
  </>
)

export const gridIcon = (
  <>
    <rect x="4" y="4" width="7" height="7" rx="2" />
    <rect x="13" y="4" width="7" height="7" rx="2" />
    <rect x="4" y="13" width="7" height="7" rx="2" />
    <rect x="13" y="13" width="7" height="7" rx="2" />
  </>
)

// Vue en liste : des cartes empilées (et non trois traits, qui évoquent un menu).
export const rowsIcon = (
  <>
    <rect x="4" y="4" width="16" height="7" rx="2" />
    <rect x="4" y="13" width="16" height="7" rx="2" />
  </>
)

// Flèche qui revient en arrière (annuler).
export const undoIcon = <path d="M9 14 4 9l5-5M4 9h10.5a5.5 5.5 0 0 1 0 11H11" />

export const locateIcon = (
  <>
    <circle cx="12" cy="12" r="6.5" />
    <circle cx="12" cy="12" r="2" fill="currentColor" />
    <path d="M12 2.5v3M12 18.5v3M2.5 12h3M18.5 12h3" />
  </>
)

export const infoIcon = (
  <>
    <circle cx="12" cy="12" r="9" />
    <path d="M12 11v5.5M12 7.8h.01" />
  </>
)

export const numberIcon = <path d="M9.5 4 7.5 20M16.5 4l-2 16M4.5 9h15M3.5 15h15" />

