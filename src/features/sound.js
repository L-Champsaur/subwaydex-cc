// Coup de tampon sonore : un « toc » sourd et court, synthétisé (aucun fichier).
// Le navigateur n'autorise le son qu'après un geste : `unlockSound()` est appelé
// au début de l'appui sur « J'y suis passé ! », `playStamp()` à l'impact.
let context = null

export function unlockSound() {
  const AudioContext = window.AudioContext ?? window.webkitAudioContext
  if (!AudioContext) return
  context ??= new AudioContext()
  if (context.state === 'suspended') context.resume()
}

// `delay` : secondes avant l'impact. `golden` : une petite note claire en plus.
export function playStamp({ delay = 0, golden = false } = {}) {
  if (!context) return
  const at = context.currentTime + delay
  const out = context.createGain()
  out.gain.value = 0.5
  out.connect(context.destination)

  // Corps du coup : une note grave qui descend vite.
  const thump = context.createOscillator()
  const thumpGain = context.createGain()
  thump.frequency.setValueAtTime(150, at)
  thump.frequency.exponentialRampToValueAtTime(48, at + 0.12)
  thumpGain.gain.setValueAtTime(0.9, at)
  thumpGain.gain.exponentialRampToValueAtTime(0.001, at + 0.16)
  thump.connect(thumpGain).connect(out)
  thump.start(at)
  thump.stop(at + 0.17)

  // Claquement du tampon sur le papier : un bref souffle filtré.
  const length = Math.floor(context.sampleRate * 0.05)
  const buffer = context.createBuffer(1, length, context.sampleRate)
  const data = buffer.getChannelData(0)
  for (let i = 0; i < length; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / length) ** 2
  const noise = context.createBufferSource()
  const filter = context.createBiquadFilter()
  filter.type = 'lowpass'
  filter.frequency.value = 1400
  const noiseGain = context.createGain()
  noiseGain.gain.value = 0.35
  noise.buffer = buffer
  noise.connect(filter).connect(noiseGain).connect(out)
  noise.start(at)

  if (!golden) return
  // Tampon doré : deux notes claires qui s'éteignent doucement.
  for (const [frequency, offset] of [
    [1568, 0.06],
    [2093, 0.14],
  ]) {
    const bell = context.createOscillator()
    const bellGain = context.createGain()
    bell.type = 'sine'
    bell.frequency.value = frequency
    bellGain.gain.setValueAtTime(0.0001, at + offset)
    bellGain.gain.exponentialRampToValueAtTime(0.18, at + offset + 0.01)
    bellGain.gain.exponentialRampToValueAtTime(0.0001, at + offset + 0.6)
    bell.connect(bellGain).connect(out)
    bell.start(at + offset)
    bell.stop(at + offset + 0.62)
  }
}
