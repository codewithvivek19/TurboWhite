// Films film/index.html. Needs `npx vite --port 5190` and puppeteer-core (PUPPETEER=path if it is not installed here).
//   node film/shoot.mjs screens            photographs the example apps for the phone
//   node film/shoot.mjs stills OUT 1.2 3.4 single frames, at these seconds
//   node film/shoot.mjs sound OUT.wav
//   node film/shoot.mjs all OUT [N] [from] [to]
import fs from 'node:fs'
const { default: puppeteer } = await import(process.env.PUPPETEER ?? 'puppeteer-core')
const [mode, out, ...a] = process.argv.slice(2), base = process.env.BASE ?? 'http://localhost:5190'
const b = await puppeteer.launch({ executablePath: '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', headless: 'new', protocolTimeout: 600000, args: ['--use-angle=metal', '--enable-gpu'] })
const p = await b.newPage(); await p.evaluateOnNewDocument(() => { window.WebSocket = class extends EventTarget { send() {} close() {} } }) // an edit elsewhere must not reload the take
p.on('pageerror', (e) => console.log('ERR', String(e).slice(0, 400))); p.on('console', (m) => ['error', 'warn'].includes(m.type()) && console.log(m.text().slice(0, 500)))
if (mode === 'screens') {
  await p.setViewport({ width: 1400, height: 700, deviceScaleFactor: 4 }); await p.goto(base + '/film/screens.html', { waitUntil: 'load' }); await new Promise((r) => setTimeout(r, 5000)); fs.mkdirSync('film/shots', { recursive: true })
  let i = 0; for (const e of await p.$$('.shot')) await e.screenshot({ path: `film/shots/${i++}.png`, omitBackground: true })
} else if (mode === 'sound') {
  await p.goto(base + '/film/sound.html', { waitUntil: 'load' }); await p.waitForFunction('!!window.wav'); console.log(JSON.stringify(await p.evaluate('window.info'))); fs.writeFileSync(out, Buffer.from(await p.evaluate('window.wav'), 'base64'))
} else {
  await p.setViewport({ width: 1920, height: 1080 }); await p.goto(base + '/film/', { waitUntil: 'load' }); await p.waitForFunction('!!window.ready'); await p.evaluate('window.ready'); fs.mkdirSync(out, { recursive: true })
  const { FPS, DUR } = await p.evaluate(() => ({ FPS: film.FPS, DUR: film.DUR })), N = mode === 'all' ? +(a[0] ?? 64) : +(process.env.N ?? 32)
  const list = mode === 'all' ? Array.from({ length: Math.round(DUR * FPS) }, (_, i) => i).slice(+(a[1] ?? 0), +(a[2] ?? 1e9)) : a.map((s) => Math.round(+s * FPS)), t0 = Date.now()
  await p.evaluate((n) => film.frame(n, 2), list[0]); await new Promise((r) => setTimeout(r, 1500))
  for (const n of list) { const d = await p.evaluate((n, N) => { film.frame(n, N); return film.grab(0.97) }, n, N); fs.writeFileSync(`${out}/${String(n).padStart(4, '0')}.jpg`, Buffer.from(d.split(',')[1], 'base64')) }
  console.log(list.length, 'frames', ((Date.now() - t0) / 1000).toFixed(1) + 's')
}
await Promise.race([b.close(), new Promise((r) => setTimeout(r, 3000))]); process.exit(0)
