import { useEffect, useRef } from 'react'
import gsap from 'gsap'

/**
 * The mascot, assembled from light. The snail is sampled into a grid of dither
 * dots; as you scroll the dots fly in from the dark and lock into the shape, hold
 * (with a slow shimmer like a lit LED board), then pour down toward the cards.
 * Canvas 2D, one draw per frame while visible. Reduced motion: the formed snail.
 */

type Dot = { tx: number; ty: number; sx: number; sy: number; ex: number; ey: number; c: string; s: number; d: number; ph: number }

const PALETTE = ['#5e140b', '#9b260f', '#d9431a', '#ff5a1f', '#ff8a4f', '#ffc39e', '#fff1e4']

export default function DitherSnail({ className = '', trigger }: { className?: string; trigger: () => HTMLElement | null }) {
  const ref = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const cv = ref.current!
    const ctx = cv.getContext('2d')!
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    let dots: Dot[] = []
    let W = 0, H = 0, cell = 6
    const state = { p: reduce ? 0.6 : 0 }
    let visible = false, id = 0
    const img = new Image()
    img.src = '/turbo-snail.png'

    const build = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2)
      W = cv.clientWidth; H = cv.clientHeight
      cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr)
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      if (!img.complete || !img.naturalWidth || !W) return
      cell = W < 360 ? 5 : 6
      // crop to the snail's own bounds (the PNG carries a lot of empty margin)
      const sw0 = Math.max(1, Math.round(img.naturalWidth / 4)), sh0 = Math.max(1, Math.round(img.naturalHeight / 4))
      const pre = document.createElement('canvas'); pre.width = sw0; pre.height = sh0
      const pc = pre.getContext('2d', { willReadFrequently: true })!
      pc.drawImage(img, 0, 0, sw0, sh0)
      const pd = pc.getImageData(0, 0, sw0, sh0).data
      let x0 = sw0, y0 = sh0, x1 = 0, y1 = 0
      for (let y = 0; y < sh0; y++) for (let x = 0; x < sw0; x++) if (pd[(y * sw0 + x) * 4 + 3] > 40) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y }
      if (x1 <= x0) { x0 = 0; y0 = 0; x1 = sw0 - 1; y1 = sh0 - 1 }
      const sx0 = x0 * 4, sy0 = y0 * 4, sW = (x1 - x0 + 1) * 4, sH = (y1 - y0 + 1) * 4
      // fit the snail in the box
      const k = Math.min((W * 0.94) / sW, (H * 0.9) / sH)
      const iw = Math.round(sW * k), ih = Math.round(sH * k)
      const ox = (W - iw) / 2, oy = (H - ih) / 2
      const cols = Math.floor(iw / cell), rows = Math.floor(ih / cell)
      const off = document.createElement('canvas')
      off.width = cols; off.height = rows
      const o = off.getContext('2d', { willReadFrequently: true })!
      o.drawImage(img, sx0, sy0, sW, sH, 0, 0, cols, rows)
      const px = o.getImageData(0, 0, cols, rows).data
      dots = []
      // ordered (Bayer 4×4) dither threshold so tone becomes dot density, not mush
      const bayer = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5]
      for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) {
        const i = (y * cols + x) * 4
        const a = px[i + 3] / 255
        if (a < 0.35) continue
        const lum = (0.2126 * px[i] + 0.7152 * px[i + 1] + 0.0722 * px[i + 2]) / 255
        const th = (bayer[(y % 4) * 4 + (x % 4)] + 0.5) / 16
        if (lum * 1.35 + 0.08 < th * 0.9) continue
        const tone = Math.min(PALETTE.length - 1, Math.floor(Math.pow(lum, 0.8) * PALETTE.length * 1.05))
        const tx = ox + x * cell + cell / 2, ty = oy + y * cell + cell / 2
        const ang = Math.random() * Math.PI * 2, rad = (0.5 + Math.random()) * Math.max(W, H) * 0.7
        dots.push({
          tx, ty,
          sx: W / 2 + Math.cos(ang) * rad, sy: H / 2 + Math.sin(ang) * rad * 0.6,
          ex: tx + (Math.random() - 0.5) * 60, ey: H + 40 + Math.random() * H * 0.6,
          c: PALETTE[tone], s: cell * (0.42 + lum * 0.38), d: (x / cols) * 0.35 + Math.random() * 0.12, ph: Math.random() * 6.28,
        })
      }
    }

    const ease = (t: number) => 1 - Math.pow(1 - t, 3)
    const draw = (time: number) => {
      ctx.clearRect(0, 0, W, H)
      const p = state.p
      for (const d of dots) {
        // 0 → 0.55 assemble (left to right), 0.55 → 0.8 hold, 0.8 → 1 pour down
        const a = ease(Math.min(1, Math.max(0, (p / 0.55 - d.d) / (1 - 0.47))))
        const b = Math.min(1, Math.max(0, ((p - 0.8) / 0.2 - d.d * 0.6) / 0.6))
        let x = d.sx + (d.tx - d.sx) * a, y = d.sy + (d.ty - d.sy) * a
        if (b > 0) { const bb = b * b; x += (d.ex - d.tx) * bb; y += (d.ey - d.ty) * bb }
        const tw = reduce ? 1 : 0.78 + 0.22 * Math.sin(time * 1.6 + d.ph + d.tx * 0.02)
        ctx.globalAlpha = Math.min(1, 0.15 + a * 0.85) * (1 - b * 0.9) * tw
        ctx.fillStyle = d.c
        const s = d.s * (0.6 + a * 0.4)
        ctx.fillRect(x - s / 2, y - s / 2, s, s)
      }
      ctx.globalAlpha = 1
    }
    const loop = (t: number) => { draw(t / 1000); if (visible && !reduce) id = requestAnimationFrame(loop) }

    img.onload = () => { build(); draw(0) }
    const ro = new ResizeObserver(() => { build(); draw(performance.now() / 1000) })
    ro.observe(cv)
    const io = new IntersectionObserver(([e]) => {
      visible = e.isIntersecting
      cancelAnimationFrame(id)
      if (visible) id = requestAnimationFrame(loop)
    })
    io.observe(cv)

    let tw: gsap.core.Tween | undefined
    if (!reduce) {
      tw = gsap.to(state, {
        p: 1, ease: 'none',
        scrollTrigger: { trigger: trigger() ?? cv, start: 'top 85%', end: 'bottom 15%', scrub: 0.6 },
      })
    }
    return () => { ro.disconnect(); io.disconnect(); cancelAnimationFrame(id); tw?.scrollTrigger?.kill(); tw?.kill() }
  }, [trigger])

  return <canvas ref={ref} aria-hidden="true" className={`pointer-events-none block ${className}`} />
}
