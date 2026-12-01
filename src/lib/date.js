// '1900-09-01' → '1er septembre 1900'
export function formatDate(iso) {
  const text = new Date(`${iso}T00:00:00Z`).toLocaleDateString('fr-FR', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
    timeZone: 'UTC',
  })
  return text.replace(/^1 /, '1er ')
}
