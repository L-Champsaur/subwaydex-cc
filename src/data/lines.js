// Couleurs officielles : Île-de-France Mobilités, « Référentiel des lignes ».
export const lines = [
  { id: '1', color: '#ffbe00', text: '#000000' },
  { id: '2', color: '#0055c8', text: '#ffffff' },
  { id: '3', color: '#6e6e00', text: '#ffffff' },
  { id: '3bis', color: '#82c8e6', text: '#000000' },
  { id: '4', color: '#a0006e', text: '#ffffff' },
  { id: '5', color: '#ff5a00', text: '#000000' },
  { id: '6', color: '#82dc73', text: '#000000' },
  { id: '7', color: '#ff82b4', text: '#000000' },
  { id: '7bis', color: '#82dc73', text: '#000000' },
  { id: '8', color: '#d282be', text: '#000000' },
  { id: '9', color: '#d2d200', text: '#000000' },
  { id: '10', color: '#dc9600', text: '#000000' },
  { id: '11', color: '#6e491e', text: '#ffffff' },
  { id: '12', color: '#00643c', text: '#ffffff' },
  { id: '13', color: '#82c8e6', text: '#000000' },
  { id: '14', color: '#640082', text: '#ffffff' },
]

export const lineById = Object.fromEntries(lines.map((line) => [line.id, line]))
