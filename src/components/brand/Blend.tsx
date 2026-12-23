import { useEffect, useRef, type CSSProperties } from 'react'
import { ladder } from '../../lib/brand'
import { fitCells } from './dither'

/* the same 8x8 order the shaders use */
const B: number[] = (() => { const m = [[0, 2], [3, 1]]; const at = (x: number, y: number, n: number): number => (n === 1 ? 0 : 4 * at(x % (n / 2), y % (n / 2), n / 2) + m[Math.floor((2 * y) / n) % 2][Math.floor((2 * x) / n) % 2]); return Array.from({ length: 64 }, (_, i) => (at(i % 8, i >> 3, 8) + 0.5) / 64) })()

type Shape = 'up' | 'coil' | 'right'
/** A brand's gradient as plain CSS. `deep` keeps it dark enough for a white logo; `right` starts from nothing at `clear`. */
export function wash(acc: string, shape: Shape = 'up', deep = false, clear: number | string = '50%') {
  const t = ladder(acc)
  if (shape === 'right') return `linear-gradient(100deg, ${t[6]}00 ${typeof clear === 'number' ? (clear > 1 ? `max(50%, ${clear}px)` : `${clear * 100}%`) : clear}, ${t[5]} 82%, ${t[3]} 102%)`
  if (shape === 'coil') return `radial-gradient(120% 70% at 50% 34%, ${t[3]}, ${t[2]} 45%, ${t[1]} 100%)`
  return deep ? `linear-gradient(200deg, ${t[4]}, ${t[2]} 62%, ${t[1]})` : `linear-gradient(200deg, ${t[5]}, ${t[3]} 48%, ${t[1]})`
}

/**
 * A brand's gradient. At rest it is perfectly smooth. With `turn`, a change of colour crosses it in the site's dither,
 * cell by cell, and is gone again in half a second: the one place outside the shell where the dots appear.
 */
export default function Blend({ acc, shape = 'up', deep, clear = 0.5, turn, className = 'absolute inset-0 h-full w-full' }: { acc: string; shape?: Shape; deep?: boolean; clear?: number; turn?: boolean; className?: string }) {
  const ref = useRef<HTMLCanvasElement>(null), was = useRef(acc), bg = wash(acc, shape, deep, clear)
  useEffect(() => {
    const from = was.current, c = ref.current; was.current = acc
    if (!turn || !c || from === acc || matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const box = c.parentElement!, g = c.getContext('2d')!, w0 = box.clientWidth
    fitCells(c, w0, box.clientHeight)
    const w = c.width, h = c.height, s0 = shape === 'right' ? Math.min(0.9, clear > 1 ? Math.max(0.5, clear / w0) : clear) : 0, t = ladder(from)
    /* the old colour is laid over the new one and its cells drop away from the left */
    const grad = shape === 'right' ? g.createLinearGradient(w * s0, 0, w, 0) : g.createLinearGradient(0, 0, 0, h)
    grad.addColorStop(0, shape === 'right' ? `${t[6]}00` : t[5]); grad.addColorStop(0.55, t[5]); grad.addColorStop(1, t[3])
    g.fillStyle = grad; g.fillRect(0, 0, w, h)
    const base = g.getImageData(0, 0, w, h), alpha = base.data.filter((_, i) => i % 4 === 3)
    let raf = 0
    const t0 = performance.now(), step = (now: number) => {
      const k = Math.min(1, (now - t0) / 620)
      for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const u = (x / w - s0) / (1 - s0); base.data[(y * w + x) * 4 + 3] = k * 1.7 - u * 0.7 > B[(y % 8) * 8 + (x % 8)] ? 0 : alpha[y * w + x] }
      g.putImageData(base, 0, 0)
      if (k < 1) raf = requestAnimationFrame(step); else g.clearRect(0, 0, w, h)
    }
    step(t0); raf = requestAnimationFrame(step)
    return () => { cancelAnimationFrame(raf); g.clearRect(0, 0, w, h) }
    // `clear` only says where the text ends; it never starts a change by itself
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [acc, turn, shape])
  return <span aria-hidden="true" className={`pointer-events-none block overflow-hidden ${className}`} style={{ background: bg } as CSSProperties}>{turn && <canvas ref={ref} className="block max-w-none" />}</span>
}
