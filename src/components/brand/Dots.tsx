import { useEffect, useRef } from 'react'

const B = [0, 32, 8, 40, 2, 34, 10, 42, 48, 16, 56, 24, 50, 18, 58, 26, 12, 44, 4, 36, 14, 46, 6, 38, 60, 28, 52, 20, 62, 30, 54, 22, 3, 35, 11, 43, 1, 33, 9, 41, 51, 19, 59, 27, 49, 17, 57, 25, 15, 47, 7, 39, 13, 45, 5, 37, 63, 31, 55, 23, 61, 29, 53, 21]
/** An ordered 8x8 pattern: true where a cell of strength `v` (0 to 1) is filled. */
export const lit = (x: number, y: number, v: number) => v * 64 > B[(y & 7) * 8 + (x & 7)] + 0.5

/**
 * The brand's dots: where one colour gives way to another, it breaks up into small squares. `fill` answers how much of the colour is left at a
 * point, x and y both in px. Painted once per size, so it costs nothing afterwards. Used only at the edge between two colours.
 */
export default function Dither({ color, cell = 3, fill, className = '' }: { color: string; cell?: number; fill: (x: number, y: number, w: number, h: number) => number; className?: string }) {
  const ref = useRef<HTMLCanvasElement>(null), f = useRef(fill); f.current = fill
  useEffect(() => {
    const c = ref.current!, g = c.getContext('2d')!
    const n = parseInt(color.slice(1), 16)
    const paint = () => {
      const w = c.clientWidth, h = c.clientHeight, W = Math.ceil(w / cell), H = Math.ceil(h / cell)
      if (!W || !H || (c.width === W && c.height === H)) return
      c.width = W; c.height = H
      const im = g.createImageData(W, H), d = im.data
      for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (lit(x, y, f.current(x * cell, y * cell, w, h))) { const i = (y * W + x) * 4; d[i] = n >> 16; d[i + 1] = (n >> 8) & 255; d[i + 2] = n & 255; d[i + 3] = 255 }
      g.putImageData(im, 0, 0)
    }
    const ro = new ResizeObserver(paint); ro.observe(c)
    return () => ro.disconnect()
  }, [color, cell])
  return <canvas ref={ref} aria-hidden="true" className={`pointer-events-none absolute inset-0 h-full w-full [image-rendering:pixelated] ${className}`} />
}
