import { useEffect, useRef, type CSSProperties } from 'react'
import { fitCells } from './dither'
import { createShell, type ShellParams } from './shellShader'

/** Every live shell on the page, so the opening can fly into the one on screen. */
export const shells = new Map<HTMLCanvasElement, ShellParams>()

/**
 * The live shell. Turns slowly, turns faster as the page scrolls, and answers the
 * pointer: light follows it, the coil bends under it, a press sends a ring out.
 * Draws only while on screen; holds one frame when motion is reduced.
 */
export default function ShellCanvas({ wide, narrow, tones, className, style }: {
  tones?: string[]
  wide: Partial<ShellParams>; narrow?: Partial<ShellParams>; className?: string; style?: CSSProperties
}) {
  const ref = useRef<HTMLCanvasElement>(null), worn = useRef(tones), still = useRef(() => {})
  useEffect(() => { worn.current = tones; still.current() }, [tones])
  useEffect(() => {
    const c = ref.current
    if (!c) return
    const shell = createShell(c, wide)
    if (!shell) return
    const P = shell.params
    P.tones = worn.current
    shells.set(c, P)
    const calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const box = c.parentElement!
    let cell = 3
    let raf = 0, on = false, last = performance.now(), press = -1e6, y = window.scrollY, push = 0
    const base: [number, number] = wide.light ?? [-0.45, 0.75]
    const aim = { x: base[0], y: base[1], mx: 0, my: 0, on: 0 }
    const size = () => {
      cell = fitCells(c, box.clientWidth, box.clientHeight)
      const { mouse, rip, spin, light } = P
      Object.assign(P, wide, window.innerWidth < 1024 && narrow ? narrow : {}, { mouse, rip, spin, light })
      shell.draw(performance.now() / 1000 + 3)
    }
    /* with motion reduced the new colour is simply there */
    still.current = () => { if (calm) { P.tones = worn.current; shell.draw(performance.now() / 1000 + 3); shell.draw(performance.now() / 1000 + 30) } }
    const at = (e: PointerEvent) => {
      const r = c.getBoundingClientRect()
      return { x: e.clientX - r.left, y: e.clientY - r.top, r }
    }
    const move = (e: PointerEvent) => {
      if (!on) return
      const { x, y, r } = at(e)
      aim.x = (x / r.width - 0.5) * 1.5; aim.y = 0.35 - (y / r.height - 0.5) * 1.1
      const fresh = aim.on === 0 && P.mouse[2] < 0.02
      aim.mx = x / cell; aim.my = (r.height - y) / cell
      aim.on = e.pointerType !== 'touch' && x > 0 && x < r.width && y > 0 && y < r.height ? 1 : 0
      if (fresh) P.mouse = [aim.mx, aim.my, P.mouse[2]]
    }
    const down = (e: PointerEvent) => {
      const { x, y, r } = at(e)
      if (x < 0 || x > r.width || y < 0 || y > r.height) return
      press = performance.now(); P.rip = [x / cell, (r.height - y) / cell, 0]
    }
    const out = () => { aim.on = 0 }
    const tick = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000); last = now
      const e = 1 - Math.exp(-dt * 2.6), q = 1 - Math.exp(-dt * 7)
      const sy = window.scrollY; push += (Math.abs(sy - y) * 0.004 - push) * q; y = sy
      P.spin += dt * (0.032 + Math.min(push, 0.28))
      P.light = [P.light[0] + (aim.x - P.light[0]) * e, P.light[1] + (aim.y - P.light[1]) * e]
      P.mouse = [P.mouse[0] + (aim.mx - P.mouse[0]) * q, P.mouse[1] + (aim.my - P.mouse[1]) * q, P.mouse[2] + (aim.on - P.mouse[2]) * e]
      P.rip = [P.rip[0], P.rip[1], (now - press) / 1000]
      P.tones = worn.current
      shell.draw(now / 1000 + 3)
      raf = requestAnimationFrame(tick)
    }
    const io = new IntersectionObserver(([e]) => {
      if (e.isIntersecting && !on && !calm) { on = true; last = performance.now(); y = window.scrollY; raf = requestAnimationFrame(tick) }
      else if (!e.isIntersecting && on) { on = false; cancelAnimationFrame(raf) }
    })
    const ro = new ResizeObserver(size)
    ro.observe(box); io.observe(c)
    if (!calm) {
      window.addEventListener('pointermove', move, { passive: true })
      window.addEventListener('pointerdown', down, { passive: true })
      document.documentElement.addEventListener('pointerleave', out)
    }
    return () => {
      shells.delete(c); cancelAnimationFrame(raf); io.disconnect(); ro.disconnect()
      window.removeEventListener('pointermove', move); window.removeEventListener('pointerdown', down)
      document.documentElement.removeEventListener('pointerleave', out)
    }
    // params are static per instance
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])
  return <div aria-hidden="true" className={`overflow-hidden ${className ?? ''}`} style={style}><canvas ref={ref} className="block max-w-none" /></div>
}
