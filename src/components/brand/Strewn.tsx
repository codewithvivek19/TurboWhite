import { useEffect, useRef } from 'react'
import { useReducedMotion } from 'motion/react'
import type { Kind } from './things3d'

/**
 * The pieces of the games, left lying on the paper round the phones. They are the same models as in the opening, by the window this time,
 * and they roll a little as the page moves past. `x` is in rem from the middle, `y` in rem from the top.
 */
const SET: { k: Kind; x: number; y: number; s: number; turn: [number, number, number]; roll: [number, number, number] }[] = [
  { k: 'ball', x: -42.5, y: 33, s: 17, turn: [0.5, 0.3, 0.2], roll: [0.9, 0.5, 0] },
  { k: 'die', x: -36, y: 23.6, s: 6.6, turn: [0.62, 0.62, 0.1], roll: [0, 0, 0.35] },
  { k: 'chip', x: 38.6, y: 24.4, s: 9.6, turn: [-0.2, 0.16, 0.5], roll: [0, 0, 0.7] },
  { k: 'chip', x: 45, y: 29.4, s: 9.6, turn: [-0.14, -0.2, 1.4], roll: [0, 0, -0.5] },
  { k: 'card', x: 42.6, y: 40, s: 17, turn: [-0.08, 0.12, -0.34], roll: [0, 0, 0.12] },
  { k: 'lotto', x: 35.6, y: 36, s: 6, turn: [0.1, -0.2, -0.3], roll: [0.6, -0.4, 0] },
]
export default function Strewn() {
  const box = useRef<HTMLDivElement>(null), calm = useReducedMotion()
  useEffect(() => {
    const host = box.current!, els = [...host.querySelectorAll('canvas')]; let raf = 0, dead = false, on = false, draw: null | (() => void) = null
    const ask = () => { if (!raf && on && draw) raf = requestAnimationFrame(() => { raf = 0; draw?.() }) }
    const io = new IntersectionObserver(([e]) => { on = e.isIntersecting; ask() }, { rootMargin: '100px' }); io.observe(host)
    const wide = matchMedia('(min-width: 1180px)')
    const load = () => { if (draw || !wide.matches) return; import('./things3d').then(async (m) => {
      const kit = await m.loadThings(SET.map((x) => x.k), 'day'); if (dead) return
      draw = () => { const r = host.getBoundingClientRect(), p = calm ? 0 : Math.max(-1, Math.min(1, (r.top + r.height / 2 - innerHeight / 2) / innerHeight)); SET.forEach((o, i) => m.drawThing(kit, els[i], o.k, 'day', o.turn[0] + o.roll[0] * p, o.turn[1] + o.roll[1] * p, o.turn[2] + o.roll[2] * p, Math.round(o.s * 16 * 1.6))) }
      ask()
    }).catch(() => { /* no WebGL: the paper is simply bare */ }) }
    const near = new IntersectionObserver(([e]) => { if (e.isIntersecting) { near.disconnect(); load() } }, { rootMargin: '900px' }); near.observe(host); wide.addEventListener('change', load)
    addEventListener('scroll', ask, { passive: true })
    return () => { dead = true; cancelAnimationFrame(raf); io.disconnect(); near.disconnect(); wide.removeEventListener('change', load); removeEventListener('scroll', ask) }
  }, [calm])
  return <div ref={box} className="pointer-events-none absolute inset-0 -z-[5] max-[1179px]:hidden" aria-hidden="true">{SET.map((o, i) => <canvas key={i} className="strewn absolute left-1/2" style={{ top: `${o.y}rem`, width: `${o.s}rem`, height: `${o.s}rem`, marginLeft: `${o.x - o.s / 2}rem` }} />)}</div>
}
