// Illustrations des écrans vides, chacune d'un seul tenant.

// Aucun résultat : un panneau de station sur deux poteaux, un « ? » à la place
// du nom.
function NotFound() {
  return (
    <>
      <path d="M38 62v38M82 62v38M24 100h72" />
      <rect className="ill-fill" x="20" y="22" width="80" height="42" rx="10" />
      <path
        className="ill-mark"
        d="M54 34.5a6 6 0 1 1 8.4 5.5c-1.7.8-2.4 2-2.4 3.8M60 50h.01"
      />
    </>
  )
}

// Aucune visite : un carnet de tampons ouvert. Page de gauche : quelques lignes ;
// page de droite : l'emplacement vide d'un tampon, en pointillé.
function NoVisit() {
  return (
    <>
      <path
        className="ill-fill"
        d="M60 32c-10-6-26-8-40-6v62c14-2 30 0 40 6 10-6 26-8 40-6V26c-14-2-30 0-40 6Z"
      />
      <path d="M60 32v62" />
      <path className="ill-dim" d="M29 44h21M29 54h21M29 64h14" />
      <circle className="ill-slot" cx="80" cy="58" r="13" />
      <path className="ill-plus" d="M80 52.5v11M74.5 58h11" />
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
