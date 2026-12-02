// Petites illustrations des écrans vides : rame de métro vue de face, avec un
// point d'interrogation (aucun résultat) ou une loupe (aucune visite).
function Train() {
  return (
    <g>
      <path
        className="ill-body"
        d="M30 60a30 30 0 0 1 60 0v22a12 12 0 0 1-12 12H42a12 12 0 0 1-12-12Z"
      />
      <path className="ill-window" d="M40 66v-7a10 10 0 0 1 10-10h20a10 10 0 0 1 10 10v7Z" />
      <path d="M41 80h.01M79 80h.01" className="ill-lights" />
      <path d="m42 94-7 10m43-10 7 10M22 106h76" />
    </g>
  )
}

export default function Illustration({ kind }) {
  return (
    <svg className="illustration" viewBox="0 0 120 120" aria-hidden="true">
      {kind === 'not-found' ? (
        <>
          <Train />
          <circle className="ill-badge" cx="92" cy="28" r="16" />
          <path className="ill-mark" d="M86.5 23.5a5.5 5.5 0 1 1 7.8 5c-1.6.8-2.3 1.8-2.3 3.5M92 38.5h.01" />
        </>
      ) : (
        <>
          <g transform="translate(-12 0)">
            <Train />
          </g>
          <circle className="ill-lens" cx="86" cy="70" r="17" />
          <path className="ill-handle" d="m98.5 82.5 11 11" />
        </>
      )}
    </svg>
  )
}
