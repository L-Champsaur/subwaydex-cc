// Titres d'explorateur, selon le nombre de stations visitées.
// Paliers de médaille : 0 gris, 1-3 bronze, 4-6 argent, 7-9 or, 10 diamant.
export const titles = [
  { level: 0, name: 'Voyageur en partance', from: 0 },
  { level: 1, name: 'Explorateur novice', from: 1 },
  { level: 2, name: 'Passager curieux', from: 10 },
  { level: 3, name: 'Habitué des correspondances', from: 25 },
  { level: 4, name: 'Explorateur confirmé', from: 50 },
  { level: 5, name: 'Arpenteur du réseau', from: 80 },
  { level: 6, name: 'Explorateur chevronné', from: 120 },
  { level: 7, name: 'Connaisseur des quais', from: 160 },
  { level: 8, name: 'Grand voyageur souterrain', from: 220 },
  { level: 9, name: 'Légende du métro', from: 280 },
  { level: 10, name: 'Maître du réseau', from: 321 },
]

export function titleFor(count) {
  const current = titles.findLast(({ from }) => count >= from)
  return { current, next: titles[current.level + 1] ?? null }
}

export function medalFor(level) {
  if (level === 0) return { metal: 'grey', laurels: 0 }
  if (level === 10) return { metal: 'diamond', laurels: 2 }
  const metal = ['bronze', 'silver', 'gold'][Math.floor((level - 1) / 3)]
  return { metal, laurels: (level - 1) % 3 }
}
