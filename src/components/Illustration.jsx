// Illustrations des états vides et de l'écran Oups : traits au niveau du texte
// discret, aplats couleur carte, pour rester en retrait du titre et du bouton.

// Aucun résultat : une rame à quai et un panneau de station « ? ».
function NotFound() {
  return (
    <>
      <path className="ill-line" d="M14 128h172" strokeWidth="2.5" />
      <path className="ill-dash" d="M24 136h24M88 136h24M152 136h24" strokeWidth="3" />
      <rect className="ill-card" x="40" y="38" width="76" height="70" rx="20" strokeWidth="3" />
      <path className="ill-line" d="M40 74h76" strokeWidth="3" />
      <rect className="ill-sunk" x="54" y="48" width="48" height="18" rx="6" />
      <circle className="ill-dot" cx="58" cy="90" r="5" />
      <circle className="ill-dot" cx="98" cy="90" r="5" />
      <path className="ill-line" d="M54 108l-6 20M102 108l6 20" strokeWidth="3" />
      <path className="ill-line" d="M152 128V76" strokeWidth="3" />
      <circle className="ill-card" cx="152" cy="56" r="20" strokeWidth="3" />
      <text className="ill-mark" x="152" y="65" textAnchor="middle" fontSize="26">
        ?
      </text>
    </>
  )
}

// Aucune visite : un classeur de tampons ouvert, emplacements vides en pointillés.
function NoVisit() {
  const slots = [42, 76, 124, 158].flatMap((cx) => [60, 96].map((cy) => [cx, cy]))
  return (
    <>
      <rect className="ill-card" x="18" y="32" width="80" height="92" rx="12" strokeWidth="3" />
      <rect className="ill-card" x="102" y="32" width="80" height="92" rx="12" strokeWidth="3" />
      {slots.map(([cx, cy]) => (
        <circle key={`${cx}-${cy}`} className="ill-line" cx={cx} cy={cy} r="12" strokeWidth="2.5" strokeDasharray="4 4" />
      ))}
      {[46, 74, 102].map((y) => (
        <rect key={y} className="ill-ring" x="92" y={y} width="16" height="9" rx="4.5" strokeWidth="3" />
      ))}
    </>
  )
}

// Plantage : la rame penchée, quelques éclats autour.
function Crash() {
  return (
    <>
      <path className="ill-line" d="M14 128h172" strokeWidth="2.5" />
      <path className="ill-dash" d="M24 136h24M88 136h24M152 136h24" strokeWidth="3" />
      <g transform="rotate(10 100 80)">
        <rect className="ill-card" x="62" y="34" width="76" height="70" rx="20" strokeWidth="3" />
        <path className="ill-line" d="M62 70h76" strokeWidth="3" />
        <rect className="ill-sunk" x="76" y="44" width="48" height="18" rx="6" />
        <circle className="ill-dot" cx="80" cy="86" r="5" />
        <circle className="ill-dot" cx="120" cy="86" r="5" />
        <path className="ill-line" d="M76 104l-8 14M124 104l8 14" strokeWidth="3" />
      </g>
      <path className="ill-line" d="M150 30l8-10M162 42l12-4M146 20l1-12M40 40l-8-6M36 54h-10" strokeWidth="3.5" />
    </>
  )
}

const drawings = { 'not-found': NotFound, 'no-visit': NoVisit, crash: Crash }

export default function Illustration({ kind }) {
  const Drawing = drawings[kind]
  return (
    <svg className="illustration" viewBox="0 0 200 150" aria-hidden="true">
      <Drawing />
    </svg>
  )
}
