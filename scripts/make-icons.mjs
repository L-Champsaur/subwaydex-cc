// Génère les icônes de l'app à partir de scripts/icon-artwork.svg (la rame sur ses rails),
// avec Chrome sans fenêtre : node scripts/make-icons.mjs [dossier de sortie, public par défaut]
//
// - icon-192.png, icon-512.png : coins arrondis comme sur la maquette ;
// - icon-maskable-512.png : fond plein cadre, dessin réduit à 80 % (zone sûre d'Android) ;
// - apple-touch-icon.png (180) : carré plein, l'iPhone arrondit lui-même les coins ;
// - favicon.svg : l'icône arrondie, en vectoriel.
// Chrome : chemin macOS par défaut, ou variable d'environnement CHROME.
import { spawn } from 'node:child_process'
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join, resolve } from 'node:path'

const out = resolve(process.argv[2] ?? 'public')
const source = readFileSync(new URL('./icon-artwork.svg', import.meta.url), 'utf8')
const artwork = source.slice(source.indexOf('<defs>'), source.lastIndexOf('</svg>'))
const svg = (body) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100">${body}</svg>`

// Fond (dégradé des tons du thème sombre et reflet), puis le dessin posé dessus.
const background =
  '<rect width="100" height="100" fill="url(#icL)"/><rect width="100" height="100" fill="url(#icH)"/>'
const cut = artwork.indexOf('</defs>')
const defs = artwork.slice(0, cut)
const drawing = artwork.slice(cut + '</defs>'.length).replace(background, '')

const variants = {
  rounded: svg(
    `<clipPath id="round"><rect width="100" height="100" rx="22"/></clipPath><g clip-path="url(#round)">${artwork}</g>`,
  ),
  full: svg(artwork),
  // Fond plein cadre, dessin réduit au centre (zone sûre : 80 %).
  maskable: svg(
    `${defs}</defs>${background}<g transform="translate(10 10) scale(.8)">${drawing}</g>`,
  ),
}

const files = [
  ['icon-192.png', 'rounded', 192],
  ['icon-512.png', 'rounded', 512],
  ['icon-maskable-512.png', 'maskable', 512],
  ['apple-touch-icon.png', 'full', 180],
]

const chromePath =
  process.env.CHROME ?? '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'
const profile = mkdtempSync(join(tmpdir(), 'subwaydex-icons-'))
const chrome = spawn(
  chromePath,
  ['--headless=new', '--remote-debugging-port=9334', `--user-data-dir=${profile}`, 'about:blank'],
  { stdio: 'ignore' },
)
const sleep = (ms) => new Promise((done) => setTimeout(done, ms))

try {
  let page
  for (let i = 0; i < 50 && !page; i++) {
    try {
      const targets = await (await fetch('http://127.0.0.1:9334/json')).json()
      page = targets.find((target) => target.type === 'page')
    } catch {
      await sleep(200)
    }
  }
  const socket = new WebSocket(page.webSocketDebuggerUrl)
  await new Promise((done) => (socket.onopen = done))
  let id = 0
  const waiting = new Map()
  socket.onmessage = ({ data }) => {
    const message = JSON.parse(data)
    waiting.get(message.id)?.(message.result)
    waiting.delete(message.id)
  }
  const send = (method, params = {}) =>
    new Promise((done) => {
      waiting.set(++id, done)
      socket.send(JSON.stringify({ id, method, params }))
    })

  await send('Page.enable')
  // Fond transparent : les coins arrondis restent transparents dans le PNG.
  await send('Emulation.setDefaultBackgroundColorOverride', { color: { r: 0, g: 0, b: 0, a: 0 } })
  for (const [name, variant, size] of files) {
    await send('Emulation.setDeviceMetricsOverride', {
      width: size,
      height: size,
      deviceScaleFactor: 1,
      mobile: false,
    })
    const html = `<!doctype html><style>html,body{margin:0;background:transparent}svg{display:block;width:${size}px;height:${size}px}</style>${variants[variant]}`
    await send('Page.navigate', {
      url: `data:text/html;base64,${Buffer.from(html).toString('base64')}`,
    })
    await sleep(400)
    const { data } = await send('Page.captureScreenshot', {
      format: 'png',
      clip: { x: 0, y: 0, width: size, height: size, scale: 1 },
    })
    writeFileSync(join(out, name), Buffer.from(data, 'base64'))
    console.log(`${name} (${size} px)`)
  }
  writeFileSync(join(out, 'favicon.svg'), `${variants.rounded}\n`)
  console.log('favicon.svg')
  socket.close()
} finally {
  chrome.kill()
  await sleep(300)
  rmSync(profile, { recursive: true, force: true })
}
