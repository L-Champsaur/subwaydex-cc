// Illustrations des écrans vides, chacune d'un seul tenant :
// - aucun résultat : un panneau de station sur son poteau, un « ? » à la place du nom ;
// - aucune visite : une loupe dont la lentille encadre une rame de métro.
function NotFound() {
  return (
    <>
      <path d="M60 64v38M44 104h32" />
      <circle className="ill-fill" cx="60" cy="40" r="26" />
      <circle className="ill-ring" cx="60" cy="40" r="19" />
      <path className="ill-mark" d="M53 34a7 7 0 1 1 9.8 6.4c-2 .9-2.8 2.3-2.8 4.4M60 52h.01" />
    </>
  )
}

function NoVisit() {
  return (
    <>
      <path className="ill-handle" d="m80 80 20 20" />
      <circle className="ill-fill" cx="54" cy="54" r="34" />
      <g className="ill-train">
        <path d="M40 58a14 14 0 0 1 28 0v11a6 6 0 0 1-6 6H46a6 6 0 0 1-6-6Z" />
        <path className="ill-window" d="M45 61v-3a5 5 0 0 1 5-5h8a5 5 0 0 1 5 5v3Z" />
        <path d="M47 68h.01M61 68h.01" className="ill-lights" />
        <path d="m47 75-3 5m17-5 3 5" />
      </g>
    </>
  )
}

export default function Illustration({ kind }) {
  return (
    <svg className="illustration" viewBox="0 0 120 120" aria-hidden="true">
      {kind === 'not-found' ? <NotFound /> : <NoVisit />}
    </svg>
  )
}
