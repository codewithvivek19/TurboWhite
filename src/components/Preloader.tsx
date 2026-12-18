import { useEffect, useRef, useState } from 'react'

const root = document.documentElement
/** Runs `f` once the preloader has let go of the page (straight away when there is none). */
export const ready = (f: () => void) => { if (root.classList.contains('loading')) window.addEventListener('turbo:ready', f, { once: true }); else f() }

/* decided once, as the page opens */
const PLAY = (() => {
  let seen = false
  try { seen = !!sessionStorage.getItem('turbo-in'); sessionStorage.setItem('turbo-in', '1') } catch { /* private mode: just play it */ }
  const go = !seen && !window.matchMedia('(prefers-reduced-motion: reduce)').matches
  if (go) root.classList.add('loading')
  return go
})()

const B8 = [0, 32, 8, 40, 2, 34, 10, 42, 48, 16, 56, 24, 50, 18, 58, 26, 12, 44, 4, 36, 14, 46, 6, 38, 60, 28, 52, 20, 62, 30, 54, 22, 3, 35, 11, 43, 1, 33, 9, 41, 51, 19, 59, 27, 49, 17, 57, 25, 15, 47, 7, 39, 13, 45, 5, 37, 63, 31, 55, 23, 61, 29, 53, 21].map((v) => (v + 0.5) / 64)
const RAMP = ['#4a0d1c', '#8f1420', '#cf2413', '#ee4a12', '#f5700a', '#ff9a30', '#ffc069']
const MIN = 1300, MAX = 6000

/**
 * The shell winds itself up out of dots as the fonts and the phone really load, then opens from the
 * middle onto the page. First visit of a session only; never with reduced motion.
 */
export default function Preloader() {
  const [on, setOn] = useState(PLAY)
  const canvas = useRef<HTMLCanvasElement>(null), num = useRef<HTMLSpanElement>(null)

  useEffect(() => {
    if (!on) return
    root.classList.add('loading')
    const c = canvas.current!, g = c.getContext('2d')!, t0 = performance.now()
    let real = 0.25, p = 0, out = 0, last = t0, raf = 0, freed = false
    const part = (n: number) => () => { real += n }
    document.fonts.ready.then(part(0.25))
    import('./demo/phone3d').then((m) => m.loadPhone()).then(part(0.5), part(0.5))
    const d = Math.min(devicePixelRatio || 1, 2)
    const free = () => { if (freed) return; freed = true; root.classList.remove('loading'); window.dispatchEvent(new Event('turbo:ready')) }
    const frame = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000), W = innerWidth, H = innerHeight
      last = now
      if (c.width !== Math.round(W * d) || c.height !== Math.round(H * d)) { c.width = Math.round(W * d); c.height = Math.round(H * d) }
      const age = now - t0, aim = age > MAX ? 1 : Math.min(real, age / MIN)
      p = Math.min(aim, p + dt * 1.6, p + (aim - p) * 0.16 + 0.002)
      if (p >= 0.999) out += dt / 1.05
      if (num.current) { num.current.textContent = String(Math.round(p * 100)); num.current.parentElement!.style.opacity = String(Math.max(0, 1 - out * 5)) }
      const cell = W < 768 ? 6 : 8, cx = W / 2, cy = H * 0.44, far = Math.hypot(W / 2, H * 0.56) + 60, rest = Math.min(W * 0.34, H * 0.25)
      const e = out < 1 ? out * out * (3 - 2 * out) : 1
      const R = rest * (0.06 + 0.94 * p) + (far * 1.25 - rest) * Math.min(1, e * 1.9), hole = out > 0.3 ? ((out - 0.3) / 0.7) ** 1.6 * far * 1.3 : 0
      const soft = rest * 0.34 + R * 0.12, spin = p * 1.5 + e * 1.1 + age * 0.00012
      g.setTransform(d, 0, 0, d, 0, 0); g.fillStyle = '#f6f0eb'; g.fillRect(0, 0, W, H)
      const n0 = Math.floor((cx - R) / cell), n1 = Math.ceil((cx + R) / cell), m0 = Math.floor((cy - R) / cell), m1 = Math.ceil((cy + R) / cell)
      for (let m = Math.max(0, m0); m <= Math.min(m1, H / cell); m++) for (let n = Math.max(0, n0); n <= Math.min(n1, W / cell); n++) {
        const x = (n + 0.5) * cell - cx, y = (m + 0.5) * cell - cy, r = Math.hypot(x, y), b = B8[(m & 7) * 8 + (n & 7)]
        if (hole && (hole - r) / (far * 0.22) > b) { g.clearRect(n * cell, m * cell, cell, cell); continue }
        if ((R - r) / soft < b) continue
        /* one log spiral; each turn runs plum to cream with a thin gap */
        let f = Math.log(r / rest + 0.015) * 1.05 - Math.atan2(y, x) / 6.28318 - spin; f -= Math.floor(f)
        if (f < 0.07) continue
        const k = (f - 0.07) / 0.93 * RAMP.length - 0.5 + (b - 0.5)
        g.fillStyle = RAMP[Math.max(0, Math.min(RAMP.length - 1, Math.round(k)))]; g.fillRect(n * cell, m * cell, cell, cell)
      }
      if (out > 0.34) { free(); c.parentElement!.style.pointerEvents = 'none' }
      if (out >= 1) { setOn(false); return }
      raf = requestAnimationFrame(frame)
    }
    raf = requestAnimationFrame(frame)
    return () => { cancelAnimationFrame(raf); free() }
  }, [on])

  if (!on) return null
  return (
    <div className="fixed inset-0 z-[300] touch-none" role="status" aria-label="Loading">
      <canvas ref={canvas} className="h-full w-full" />
      <p className="absolute inset-x-0 top-[76%] text-center font-brand text-[clamp(2.600rem,6vw,4.200rem)] leading-none text-coal" aria-hidden="true"><span ref={num}>0</span></p>
    </div>
  )
}
