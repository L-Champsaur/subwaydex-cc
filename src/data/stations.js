// Île-de-France Mobilités, « Gares et stations du réseau ferré d'Île-de-France ».
// Coordonnées : moyenne des quais de toutes les lignes de la station.
// Liste triée par ordre alphabétique.
export const stations = [
  { id: 'abbesses', name: 'Abbesses', lines: ['12'], lat: 48.88459, lng: 2.33795 },
  { id: 'anvers', name: 'Anvers', lines: ['2'], lat: 48.88297, lng: 2.34467 },
  { id: 'arts-et-metiers', name: 'Arts et Métiers', lines: ['3', '11'], lat: 48.86545, lng: 2.35673 },
  { id: 'bastille', name: 'Bastille', lines: ['1', '5', '8'], lat: 48.85296, lng: 2.36897 },
  { id: 'bir-hakeim', name: 'Bir-Hakeim', lines: ['6'], lat: 48.85394, lng: 2.28933 },
  { id: 'charles-de-gaulle-etoile', name: 'Charles de Gaulle - Étoile', lines: ['1', '2', '6'], lat: 48.87490, lng: 2.29576 },
  { id: 'chatelet', name: 'Châtelet', lines: ['1', '4', '7', '11', '14'], lat: 48.85863, lng: 2.34705 },
  { id: 'cite', name: 'Cité', lines: ['4'], lat: 48.85494, lng: 2.34732 },
  { id: 'cluny-la-sorbonne', name: 'Cluny - La Sorbonne', lines: ['10'], lat: 48.85105, lng: 2.34427 },
  { id: 'gare-de-lyon', name: 'Gare de Lyon', lines: ['1', '14'], lat: 48.84468, lng: 2.37385 },
  { id: 'gare-du-nord', name: 'Gare du Nord', lines: ['4', '5'], lat: 48.87999, lng: 2.35671 },
  { id: 'jaures', name: 'Jaurès', lines: ['2', '5', '7bis'], lat: 48.88243, lng: 2.37078 },
  { id: 'montparnasse-bienvenue', name: 'Montparnasse - Bienvenüe', lines: ['4', '6', '12', '13'], lat: 48.84299, lng: 2.32275 },
  { id: 'nation', name: 'Nation', lines: ['1', '2', '6', '9'], lat: 48.84809, lng: 2.39549 },
  { id: 'opera', name: 'Opéra', lines: ['3', '7', '8'], lat: 48.87058, lng: 2.33176 },
  { id: 'place-d-italie', name: "Place d'Italie", lines: ['5', '6', '7'], lat: 48.83111, lng: 2.35578 },
  { id: 'porte-des-lilas', name: 'Porte des Lilas', lines: ['3bis', '11'], lat: 48.87714, lng: 2.40660 },
  { id: 'republique', name: 'République', lines: ['3', '5', '8', '9', '11'], lat: 48.86765, lng: 2.36375 },
  { id: 'saint-lazare', name: 'Saint-Lazare', lines: ['3', '12', '13', '14'], lat: 48.87549, lng: 2.32548 },
  { id: 'trocadero', name: 'Trocadéro', lines: ['6', '9'], lat: 48.86334, lng: 2.28691 },
]

export const stationById = Object.fromEntries(
  stations.map((station) => [station.id, station]),
)
