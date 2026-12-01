// Couleurs officielles : Île-de-France Mobilités, « Référentiel des lignes ».
export const lines = [
  { id: '1', color: '#ffbe00' },
  { id: '2', color: '#0055c8' },
  { id: '3', color: '#6e6e00' },
  { id: '3bis', color: '#82c8e6' },
  { id: '4', color: '#a0006e' },
  { id: '5', color: '#ff5a00' },
  { id: '6', color: '#82dc73' },
  { id: '7', color: '#ff82b4' },
  { id: '7bis', color: '#82dc73' },
  { id: '8', color: '#d282be' },
  { id: '9', color: '#d2d200' },
  { id: '10', color: '#dc9600' },
  { id: '11', color: '#6e491e' },
  { id: '12', color: '#00643c' },
  { id: '13', color: '#82c8e6' },
  { id: '14', color: '#640082' },
]

export const lineById = Object.fromEntries(lines.map((line) => [line.id, line]))
