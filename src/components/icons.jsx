// Style commun : trait épais et arrondi, aplat translucide de la même couleur.
const soft = { fill: 'currentColor', fillOpacity: 0.2 }

export const metroIcon = (
  <>
    <path {...soft} d="M5 10.5a7 7 0 0 1 14 0V15a3.5 3.5 0 0 1-3.5 3.5h-7A3.5 3.5 0 0 1 5 15Z" />
    <path d="M8.2 12.5V10.2A3 3 0 0 1 11.2 7.2h1.6a3 3 0 0 1 3 3v2.3ZM9 15.5h.01M15 15.5h.01M8 19l-1.5 2M16 19l1.5 2" />
  </>
)

export const stampIcon = (
  <>
    <path
      {...soft}
      d="M12 2.8l2.3 1.7 2.9-.2.8 2.8 2.5 1.5-1 2.7 1 2.7-2.5 1.5-.8 2.8-2.9-.2L12 19.8l-2.3-1.7-2.9.2-.8-2.8L3.5 14l1-2.7-1-2.7L6 7.1l.8-2.8 2.9.2Z"
    />
    <path d="m8.8 11.5 2.3 2.3 4.2-4.6" />
  </>
)

export const routeIcon = (
  <>
    <path d="M6.5 19H15a3.75 3.75 0 0 0 0-7.5H9A3.75 3.75 0 0 1 9 4h6" />
    <circle {...soft} cx="4.5" cy="19" r="2" />
    <circle {...soft} cx="12" cy="11.5" r="2" />
    <circle {...soft} cx="17.5" cy="4" r="2" />
  </>
)

export const closeIcon = <path d="m6 6 12 12M18 6 6 18" />

export const alphaIcon = (
  <path d="M3.5 11 7 3.5 10.5 11M4.8 8.5h4.4M4 14.5h6l-6 6h6M17 5v14m0 0 3.5-3.5M17 19l-3.5-3.5" />
)

export const pinIcon = (
  <>
    <path d="M12 21s7-6 7-11.5a7 7 0 0 0-14 0C5 15 12 21 12 21Z" />
    <circle cx="12" cy="9.5" r="2.5" />
  </>
)

export const calendarIcon = (
  <path d="M7 5h10a3 3 0 0 1 3 3v9a3 3 0 0 1-3 3H7a3 3 0 0 1-3-3V8a3 3 0 0 1 3-3ZM4 10h16M8 3v4M16 3v4" />
)

export const bookIcon = (
  <path d="M12 6.5C10 5 7 4.5 4 5v13c3-.5 6 0 8 1.5 2-1.5 5-2 8-1.5V5c-3-.5-6 0-8 1.5ZM12 6.5v13" />
)

export const bulbIcon = (
  <path d="M9.5 18.5h5M10.5 21h3M12 3a6 6 0 0 0-3.5 10.9c.6.4 1 1.1 1 1.9V16h5v-.2c0-.8.4-1.5 1-1.9A6 6 0 0 0 12 3Z" />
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

export const lockIcon = (
  <path d="M8 11V8a4 4 0 0 1 8 0v3M7.5 11h9a1.5 1.5 0 0 1 1.5 1.5v6a1.5 1.5 0 0 1-1.5 1.5h-9A1.5 1.5 0 0 1 6 18.5v-6A1.5 1.5 0 0 1 7.5 11ZM12 14.5v2" />
)

export const chartIcon = (
  <>
    <path fill="currentColor" fillOpacity="0.2" stroke="none" d="M4 17.5 9 12l4 3.5 7-8V20H4Z" />
    <path d="M4 17.5 9 12l4 3.5 7-8M15 7.5h5v5" />
  </>
)

export const gridIcon = (
  <path d="M5 5h5v5H5ZM14 5h5v5h-5ZM5 14h5v5H5ZM14 14h5v5h-5Z" />
)

// Vue en liste : des cartes empilées (et non trois traits, qui évoquent un menu).
export const rowsIcon = (
  <path d="M6 4.5h12a1.5 1.5 0 0 1 1.5 1.5v3A1.5 1.5 0 0 1 18 10.5H6A1.5 1.5 0 0 1 4.5 9V6A1.5 1.5 0 0 1 6 4.5ZM6 13.5h12a1.5 1.5 0 0 1 1.5 1.5v3a1.5 1.5 0 0 1-1.5 1.5H6A1.5 1.5 0 0 1 4.5 18v-3A1.5 1.5 0 0 1 6 13.5Z" />
)

// Cible avec une fléchette plantée au centre : un fût et un empennage en V.
// Décalée pour que le centre de la cible tombe au centre de l'icône.
export const targetIcon = (
  <g transform="translate(1.5 -1.5)">
    <circle cx="10.5" cy="13.5" r="7.5" fill="currentColor" fillOpacity="0.2" />
    <circle cx="10.5" cy="13.5" r="3.5" />
    <path d="m10.5 13.5 8-8M18.5 5.5V2.5M18.5 5.5h3M16.5 7.5V4.5M16.5 7.5h3" />
  </g>
)

// Flèche qui revient en arrière (annuler).
export const undoIcon = <path d="M9 14 4 9l5-5M4 9h10.5a5.5 5.5 0 0 1 0 11H11" />

export const mapIcon = (
  <>
    <path
      fill="currentColor"
      fillOpacity="0.2"
      stroke="none"
      d="M9 4.5 15 6.5v13l-6-2Z"
    />
    <path d="M9 4.5 3.5 6.5v13L9 17.5l6 2 5.5-2v-13L15 6.5 9 4.5ZM9 4.5v13M15 6.5v13" />
  </>
)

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

// i d'info de l'encadré Titre : trait court et épais, bien centré dans le cercle.
export const titleInfoIcon = (
  <>
    <circle cx="12" cy="12" r="9" />
    <path className="info-i" d="M12 11.3v4.2M12 8.2h.01" />
  </>
)
