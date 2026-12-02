// Petit retour haptique. Android : API de vibration. iPhone (Safari 18 et plus) :
// pas de vibration web, mais toucher un interrupteur natif <input switch> en
// déclenche un ; on en crée un invisible le temps d'un clic.
export function haptic() {
  if (navigator.vibrate) {
    navigator.vibrate(20)
    return
  }
  const label = document.createElement('label')
  const input = document.createElement('input')
  input.type = 'checkbox'
  input.setAttribute('switch', '')
  label.append(input)
  label.style.cssText = 'position:fixed;opacity:0;pointer-events:none'
  document.body.append(label)
  label.click()
  label.remove()
}
