/* Paints the object surfaces in a headless browser and saves them to public/things.
   Needs puppeteer-core and Chrome: PUPPETEER=/path/to/puppeteer-core node scripts/things/bake.mjs */
import { build } from 'esbuild'
import { writeFileSync } from 'node:fs'
const puppeteer = (await import(process.env.PUPPETEER ?? 'puppeteer-core')).default
const { outputFiles: [js] } = await build({ stdin: { contents: "import { all } from './paint'; window.all = all", resolveDir: 'scripts/things', loader: 'ts' }, bundle: true, write: false, format: 'iife' })
const b = await puppeteer.launch({ executablePath: process.env.CHROME ?? '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', headless: 'new' }), p = await b.newPage()
await p.goto(process.env.SITE ?? 'http://localhost:5183/credits-none'); await p.setContent('<body></body>'); await p.evaluate(js.text)
const out = await p.evaluate(async () => {
  for (const [n, u] of [['Turbo Display', '/fonts/turbo-display.woff2']]) { const f = new FontFace(n, `url(${location.origin}${u})`); document.fonts.add(await f.load()) }
  return Object.fromEntries(Object.entries(window.all()).map(([k, c]) => [k, c.toDataURL('image/webp', /-m$/.test(k) ? 0.8 : 0.86).split(',')[1]]))
})
for (const [k, v] of Object.entries(out)) { const d = Buffer.from(v, 'base64'); writeFileSync(`public/things/${k}.webp`, d); console.log(k, Math.round(d.length / 1024) + 'kB') }
await b.close()
