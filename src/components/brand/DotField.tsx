import { useEffect, useRef } from 'react'

/**
 * A dot matrix that breathes: square dots, sized by a gradient and a slow wave, swelling under the
 * pointer. `from` is the side it is densest on; `beat` sends a pulse through it when it changes.
 */
export default function DotField({ color = '#f07004', from = 'right', step = 7, power = 1, beat, className = 'absolute inset-0 h-full w-full' }: { color?: string; from?: 'right' | 'top' | 'bottom' | 'left'; step?: number; power?: number; beat?: unknown; className?: string }) {
  const ref = useRef<HTMLCanvasElement>(null), ink = useRef(color), pulse = useRef(-9), kick = useRef(() => {})
  useEffect(() => { ink.current = color; pulse.current = performance.now() / 1000; kick.current() }, [color, beat])
  useEffect(() => {
    const c = ref.current!, g = c.getContext('2d')!, host = c.parentElement!
    const calm = matchMedia('(prefers-reduced-motion: reduce)').matches
    let w = 0, h = 0, raf = 0, on = false, last = 0
    const m = { x: -999, y: -999, k: 0, to: 0 }
    const paint = (t: number) => {
      m.k += (m.to - m.k) * 0.14
      g.clearRect(0, 0, w, h); g.fillStyle = ink.current
      const since = t - pulse.current
      for (let y = step / 2; y < h; y += step) for (let x = step / 2; x < w; x += step) {
        const u = x / w, v = y / h, d = from === 'right' ? u : from === 'left' ? 1 - u : from === 'top' ? 1 - v : v
        let a = Math.max(0, d * 1.5 - 0.62) * (0.62 + 0.38 * Math.sin(u * 7 + v * 4 - t * 0.9) * Math.cos(v * 5 - u * 3 + t * 0.6))
        if (m.k > 0.01) a += Math.exp(-((x - m.x) ** 2 + (y - m.y) ** 2) / 5200) * 0.75 * m.k
        if (!calm && since < 1.6) a += Math.exp(-(((u - since * 1.1) * 7) ** 2)) * 0.55 * (1 - since / 1.6)
        a = Math.min(1, a * power)
        if (a < 0.09) continue
        const s = 1 + a * (step * 0.5); g.globalAlpha = 0.25 + a * 0.7
        g.fillRect(x - s / 2, y - s / 2, s, s)
      }
      g.globalAlpha = 1
    }
    const loop = (now: number) => { raf = on ? requestAnimationFrame(loop) : 0; if (now - last > 32) { last = now; paint(now / 1000) } }
    const size = () => { const d = Math.min(devicePixelRatio || 1, 2); w = c.clientWidth; h = c.clientHeight; c.width = w * d; c.height = h * d; g.setTransform(d, 0, 0, d, 0, 0); paint(calm ? 2 : performance.now() / 1000) }
    kick.current = () => { if (calm && w) paint(2) }
    const ro = new ResizeObserver(size); ro.observe(c)
    const io = new IntersectionObserver(([e]) => { on = e.isIntersecting && !calm; if (on && !raf) raf = requestAnimationFrame(loop) }); io.observe(c)
    const move = (e: PointerEvent) => { if (e.pointerType === 'touch') return; const r = c.getBoundingClientRect(); m.x = e.clientX - r.left; m.y = e.clientY - r.top; m.to = 1 }, out = () => { m.to = 0 }
    host.addEventListener('pointermove', move, { passive: true }); host.addEventListener('pointerleave', out)
    return () => { on = false; cancelAnimationFrame(raf); ro.disconnect(); io.disconnect(); host.removeEventListener('pointermove', move); host.removeEventListener('pointerleave', out) }
  }, [from, step, power])
  return <canvas ref={ref} aria-hidden="true" className={`pointer-events-none ${className}`} />
}
