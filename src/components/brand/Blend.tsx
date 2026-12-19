import { useEffect, useRef } from 'react'
import { ladder } from '../../lib/brand'
import { CELL, fitCells } from './dither'

/* the same 8x8 order the shaders use */
const B: number[] = (() => { const m = [[0, 2], [3, 1]]; const at = (x: number, y: number, n: number): number => (n === 1 ? 0 : 4 * at(x % (n / 2), y % (n / 2), n / 2) + m[Math.floor((2 * y) / n) % 2][Math.floor((2 * x) / n) % 2]); return Array.from({ length: 64 }, (_, i) => (at(i % 8, i >> 3, 8) + 0.5) / 64) })()
const px = (hex: string) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16))

/**
 * A brand's gradient, set in the site's dither. `up` runs from deep at the foot to light at the top, `coil` is a turn of
 * the shell, `right` thins out to nothing on its left and keeps `clear` (a share of the width, or pixels) free for text. A new colour spreads through cell by cell. `deep` keeps it dark enough for a white logo on top.
 */
export default function Blend({ acc, shape = 'up', cell = CELL, deep, clear = 0.5, className = 'absolute inset-0 h-full w-full' }: { acc: string; shape?: 'up' | 'coil' | 'right'; cell?: number; deep?: boolean; clear?: number; className?: string }) {
  const ref = useRef<HTMLCanvasElement>(null), was = useRef(acc), now = useRef(acc), keep = useRef(clear), go = useRef(() => {})
  useEffect(() => {
    const c = ref.current!, g = c.getContext('2d')!, box = c.parentElement!
    const calm = matchMedia('(prefers-reduced-motion: reduce)').matches
    let raf = 0
    const draw = (k: number) => {
      const w = c.width, h = c.height, im = g.createImageData(w, h), d = im.data, a = ladder(was.current).map(px), b = ladder(now.current).map(px), m = Math.min(w, h), s0 = Math.min(0.9, keep.current > 1 ? Math.max(0.5, keep.current / box.clientWidth) : keep.current)
      for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
        const u = (x + 0.5) / w, v = (y + 0.5) / h, th = B[(y % 8) * 8 + (x % 8)]
        let t: number, on = 1
        if (shape === 'up') t = 1.02 - v * 1.02 + (u - 0.5) * 0.16
        else if (shape === 'right') { const e = (u - s0) / (1 - s0); on = e * 1.5 - 0.06 - Math.sin(v * 3.1) * 0.12; t = 0.96 - Math.max(0, e) * 0.62 + (0.5 - v) * 0.3 }
        else {
          const qx = (x - w * 0.5) / m, qy = (y - h * 0.62) / m, r = Math.hypot(qx, qy) + 1e-3, s = Math.log(r) / 0.64 - Math.atan2(qy, qx) / 6.2832, f = s - Math.floor(s)
          t = (0.1 + Math.sin(f * 3.1416) * 0.62 + (-qy / r) * 0.22 - qx * 0.12) * Math.min(1, f * 5 + 0.2)
        }
        if (deep) t = 0.08 + t * 0.56
        const i = (y * w + x) * 4
        if (on < B[((y + 3) % 8) * 8 + ((x + 5) % 8)]) continue
        const n = Math.min(0.999, Math.max(0, t)) * 6, q = Math.min(6, Math.floor(n) + (n % 1 > th ? 1 : 0)), C = (k * 1.5 - u * 0.5 > th ? b : a)[q]
        d[i] = C[0]; d[i + 1] = C[1]; d[i + 2] = C[2]; d[i + 3] = 255
      }
      g.putImageData(im, 0, 0)
    }
    const size = () => { if (!box.clientWidth) return; fitCells(c, box.clientWidth, box.clientHeight, cell); draw(1) }
    go.current = () => {
      cancelAnimationFrame(raf)
      if (calm || was.current === now.current) { was.current = now.current; draw(1); return }
      const t0 = performance.now(), step = (t: number) => { const k = Math.min(1, (t - t0) / 480); draw(k); if (k < 1) raf = requestAnimationFrame(step); else was.current = now.current }
      raf = requestAnimationFrame(step)
    }
    size()
    const ro = new ResizeObserver(size); ro.observe(box)
    return () => { cancelAnimationFrame(raf); ro.disconnect() }
  }, [shape, cell, deep])
  useEffect(() => { keep.current = clear; go.current() }, [clear])
  useEffect(() => { if (now.current === acc) return; was.current = now.current; now.current = acc; go.current() }, [acc])
  return <span aria-hidden="true" className={`pointer-events-none block overflow-hidden ${className}`}><canvas ref={ref} className="block max-w-none" /></span>
}
