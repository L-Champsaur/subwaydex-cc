// Illustrations des écrans vides, chacune d'un seul tenant et en gris discret.

// Aucun résultat : une entrée de tunnel, les rails qui s'y enfoncent et un « ? »
// dans l'obscurité.
function NotFound() {
  return (
    <>
      <path className="ill-fill" d="M22 98V58a38 38 0 0 1 76 0v40Z" />
      <path className="ill-dark" d="M36 98V60a24 24 0 0 1 48 0v38Z" />
      <path d="M14 98h92M48 98l7-22M72 98l-7-22M51 89h18M53 82h14" />
      <path className="ill-mark" d="M55 51a5 5 0 1 1 7 4.6c-1.4.6-2 1.6-2 3.1M60 66h.01" />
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
