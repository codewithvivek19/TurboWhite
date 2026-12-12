/**
 * Renders motion/control-room/index.html to public/video/control-room{,-960}.mp4.
 * Needs the dev server running (npm run dev, port 5180) plus two tools that are
 * not project dependencies:  npm i -D puppeteer-core ffmpeg-static  (or pass paths
 * via CHROME / FFMPEG env vars). Frame-exact: each frame seeks the GSAP timeline.
 *   node motion/render.mjs
 */
import { spawn } from 'node:child_process'
import puppeteer from 'puppeteer-core'
import ffmpegPath from 'ffmpeg-static'

const FPS = 30, W = 1280, H = 800, DPR = 1.25
const CHROME = process.env.CHROME || '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'
const FFMPEG = process.env.FFMPEG || ffmpegPath
const OUT = new URL('../public/video/', import.meta.url).pathname

const b = await puppeteer.launch({ executablePath: CHROME, headless: 'new', args: ['--use-angle=metal'] })
const p = await b.newPage()
await p.setViewport({ width: W, height: H, deviceScaleFactor: DPR })
await p.goto('http://localhost:5180/motion/control-room/index.html?render', { waitUntil: 'networkidle0' })
await p.waitForFunction('window.__ready === true', { timeout: 60000 })
const dur = await p.evaluate(() => window.__duration)
const frames = Math.round(dur * FPS)

const ff = spawn(FFMPEG, [
  '-y', '-f', 'image2pipe', '-framerate', String(FPS), '-c:v', 'mjpeg', '-i', '-',
  // full size for desktop
  '-filter_complex', '[0:v]split=2[a][b];[b]scale=960:600:flags=lanczos[s]',
  '-map', '[a]', '-c:v', 'libx264', '-preset', 'slow', '-crf', '23', '-pix_fmt', 'yuv420p', '-movflags', '+faststart', '-an', `${OUT}control-room.mp4`,
  // small for phones
  '-map', '[s]', '-c:v', 'libx264', '-preset', 'slow', '-crf', '24', '-pix_fmt', 'yuv420p', '-movflags', '+faststart', '-an', `${OUT}control-room-960.mp4`,
], { stdio: ['pipe', 'ignore', 'inherit'] })

for (let f = 0; f < frames; f++) {
  await p.evaluate((t) => window.__seek(t), f / FPS)
  await p.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))))
  const buf = await p.screenshot({ type: 'jpeg', quality: 92 })
  if (!ff.stdin.write(buf)) await new Promise((r) => ff.stdin.once('drain', r))
  if (f % 60 === 0) process.stdout.write(`frame ${f}/${frames}\n`)
  if (f === Math.round(5.5 * FPS)) await p.screenshot({ path: `${OUT}control-room-poster.jpg`, type: 'jpeg', quality: 82 })
}
ff.stdin.end()
await new Promise((r) => ff.on('close', r))
await b.close()
console.log('done')
