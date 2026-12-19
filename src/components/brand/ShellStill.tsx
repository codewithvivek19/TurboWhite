import { useEffect, useRef } from 'react'
import { fitCells } from './dither'
import { createShell, SHELL, type ShellParams } from './shellShader'

/** One WebGL context draws every still on the page; each is copied to its own canvas at that canvas's exact size. */
let press: { c: HTMLCanvasElement; s: NonNullable<ReturnType<typeof createShell>> } | null | undefined
const shared = () => {
  if (press === undefined) { const c = document.createElement('canvas'), s = createShell(c, {}); press = s ? { c, s } : null }
  return press
}

/**
 * The shell, held still and cut to fit, so its halftone sits on real pixels instead of being scaled with an image.
 * It turns while its card is pointed at. `wide` takes over from 1280px.
 */
export default function ShellStill({ wide, narrow, className }: { wide?: Partial<ShellParams>; narrow: Partial<ShellParams>; className?: string }) {
  const ref = useRef<HTMLCanvasElement>(null)
  useEffect(() => {
    const c = ref.current!, card = c.closest('li, section, div.group') ?? c.parentElement!, g = c.getContext('2d')!
    const calm = matchMedia('(prefers-reduced-motion: reduce)').matches || matchMedia('(hover: none)').matches
    let raf = 0, over = false, v = 0, spin = 0, last = 0, seen = false, time = 5, side = 3
    const at = { x: 0, y: 0, tx: 0, ty: 0 }
    const draw = () => {
      const p = shared(), box = c.parentElement!
      if (!p || !box.clientWidth) return
      side = fitCells(c, box.clientWidth, box.clientHeight)
      const w = c.width, h = c.height, set = wide && innerWidth >= 1280 ? wide : narrow
      if (p.c.width !== w || p.c.height !== h) { p.c.width = w; p.c.height = h }
      Object.assign(p.s.params, SHELL, { base: undefined }, set, { spin: (set.spin ?? SHELL.spin) + spin, mouse: [at.x / side, (box.clientHeight - at.y) / side, v] })
      p.s.draw(time)
      g.clearRect(0, 0, w, h); g.drawImage(p.c, 0, 0)
    }
    const tick = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000); last = now
      v += ((over ? 1 : 0) - v) * (1 - Math.exp(-dt * 3)); spin += v * dt * 0.07; time += v * dt; at.x += (at.tx - at.x) * 0.14; at.y += (at.ty - at.y) * 0.14
      draw(); raf = over || v > 0.01 ? requestAnimationFrame(tick) : 0
    }
    const aim = (e: PointerEvent) => { const r = c.getBoundingClientRect(); at.tx = e.clientX - r.left; at.ty = e.clientY - r.top }
    const enter = (e: PointerEvent) => { over = true; aim(e); if (v < 0.02) { at.x = at.tx; at.y = at.ty } if (!raf && !calm) { last = performance.now(); raf = requestAnimationFrame(tick) } }, leave = () => { over = false }
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting && !seen) { seen = true; draw() } else if (!e.isIntersecting) over = false }, { rootMargin: '700px' })
    const ro = new ResizeObserver(() => { if (seen) draw() })
    io.observe(c.parentElement!); ro.observe(c.parentElement!)
    card.addEventListener('pointerenter', enter as EventListener); card.addEventListener('pointermove', aim as EventListener, { passive: true }); card.addEventListener('pointerleave', leave)
    return () => { cancelAnimationFrame(raf); io.disconnect(); ro.disconnect(); card.removeEventListener('pointerenter', enter as EventListener); card.removeEventListener('pointermove', aim as EventListener); card.removeEventListener('pointerleave', leave) }
    // placement is fixed per card
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])
  return <div aria-hidden="true" className={`overflow-hidden ${className ?? ''}`}><canvas ref={ref} className="block max-w-none" /></div>
}
