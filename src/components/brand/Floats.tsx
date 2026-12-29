import { useEffect, useRef } from 'react'
import { useReducedMotion, type MotionValue } from 'motion/react'
import type { Dress, Kind } from './things3d'
import type { Brand } from '../../lib/brand'
import { LENS, dolly } from './lens'

/**
 * The real objects of the games, hanging in the same light and seen through the same lens as the phone. Each is a model that keeps turning.
 * `at` is where it rests, in rem from the middle of the stage; `s` how large it looks there; `z` how far it stands in front of the phone (or
 * behind, under 0) in px. Everything else follows from that distance: how much it moves with the camera and the pointer, how it grows as the
 * camera nears, and how far out of focus it falls. Small screens keep the ones with `m`.
 */
export type Float = { k: Kind; at: [number, number]; s: number; z: number; turn: [number, number, number]; spin: [number, number]; m?: [number, number, number] }
const ALL: Float[] = [
  { k: 'card', at: [-15.2, 3.4], s: 11, z: -190, turn: [-0.14, 0.24, -0.28], spin: [0.07, 0.3], m: [-9, 1.4, 6.4] },
  { k: 'lotto', at: [15.4, 4.6], s: 6.6, z: -230, turn: [0.12, -0.3, -0.22], spin: [0.1, 0.42], m: [8.8, 2.4, 3.6] },
  { k: 'ball', at: [24, 11.6], s: 16.5, z: -90, turn: [0.4, 0.7, 0.2], spin: [0.055, 0], m: [10.6, 13.5, 9] },
  { k: 'chip', at: [-24, 12.6], s: 14.5, z: 60, turn: [-0.5, 0.62, 0.24], spin: [0.08, 0.34], m: [-9.6, 17.5, 7.4] },
  { k: 'die', at: [15, 27.5], s: 8.2, z: 170, turn: [0.5, 0.62, 0.18], spin: [0.09, 0.5], m: [7.6, 28.5, 5] },
  { k: 'die', at: [-15.4, 28.6], s: 6.6, z: 60, turn: [-0.42, -0.5, 0.75], spin: [0.11, 0.5] },
  /* a pair close to the lens in the lower corners and a pair far behind, so both sides fall out of focus alike */
  { k: 'chip', at: [36.5, 23.5], s: 18, z: 560, turn: [0.72, -0.5, 0.5], spin: [0.06, 0.26] },
  { k: 'die', at: [-36.5, 23.5], s: 15, z: 540, turn: [0.5, 0.7, 0.3], spin: [0.06, 0.26] },
  { k: 'lotto', at: [-32.5, 3.4], s: 4.6, z: -620, turn: [0.2, 0.4, 0.3], spin: [0.08, 0.3] },
  { k: 'chip', at: [32.5, 3], s: 5, z: -620, turn: [0.6, 0.5, 0.2], spin: [0.08, 0.3] },
]
const clamp = (v: number, a = 0, b = 1) => Math.max(a, Math.min(b, v)), out = (t: number) => 1 - (1 - t) ** 3
/** How soft a thing is, in px, for its distance from the plane in focus. */
const soft = (z: number, focus: number) => { const d = z - focus; return Math.max(0, Math.abs(d) - 150) * (d > 0 ? 0.027 : 0.0115) }

export default function Floats({ rise, go, small, set: SET = ALL, brand }: { rise: MotionValue<number>; go: MotionValue<number>; small?: boolean; set?: Float[]; /** whose set this is; ours if left out. On a change every piece turns once and comes round in the new print. */ brand?: Brand }) {
  const box = useRef<HTMLDivElement>(null), calm = useReducedMotion(), dress = useRef<{ d?: Dress; at: number }>({ at: -9e9 }), wake = useRef(() => {})
  useEffect(() => {
    let dead = false
    const wear = (d?: Dress) => { if (dead || dress.current.d === d) return; dress.current = { d, at: performance.now() }; wake.current() }
    if (!brand) wear(); else import('./things3d').then((m) => m.dressThings(brand)).then(wear).catch(() => {})
    return () => { dead = true }
  }, [brand?.acc, brand?.mark, brand?.name])
  useEffect(() => {
    const host = box.current!, set = SET.filter((f) => !small || f.m), els = [...host.querySelectorAll('canvas')], stage = host.parentElement!
    let raf = 0, on = false, dead = false, last = 0, clock = 0, tick = 0
    const ptr = { x: 0, y: 0, tx: 0, ty: 0 }, rem = 16, room = small && innerWidth >= 640 ? 1.62 : 1, dpr = Math.max(1.5, Math.min(devicePixelRatio || 1, 2))
    let draw: null | ((c: HTMLCanvasElement, f: Float, a: number, b: number, c2: number, px: number) => void) = null
    const paint = (t: number) => {
      raf = 0; if (!draw || dead) return
      const dt = Math.min(50, last ? t - last : 16); last = t; clock += dt / 1000; tick++
      const flip = calm ? 0 : (1 - clamp((t - dress.current.at) / 1100)) ** 3 * Math.PI * 2
      const r = rise.get(), g = go.get(), cam = dolly(r) + g * 120, focus = r < 1 ? (1 - out(clamp((r - 0.25) / 0.6))) * 420 : 0, ease = 1 - Math.exp(-dt / 240)
      ptr.x += (ptr.tx - ptr.x) * ease; ptr.y += (ptr.ty - ptr.y) * ease
      set.forEach((f, n) => {
        const c = els[n], [x0, y0, s0] = small ? [f.m![0] * room, f.m![1] * (room > 1 ? 1.12 : 1), f.m![2]] : [...f.at, f.s], near = LENS / Math.max(60, LENS - f.z - cam), k = near / (LENS / (LENS - f.z)), p = n * 2.4 + 1
        /* let go from behind the phone: quick at first, then all but still, as things are in thin air */
        const a = clamp((r - 0.1 - n * 0.03) / 0.68), e = out(a), way = LENS / (LENS - f.z)
        const dx = (Math.sin(clock / 1.9 + p) * 5 + Math.sin(clock / 3.1 + p * 1.7) * 6) * way, dy = (Math.sin(clock / 1.5 + p * 1.3) * 6 + Math.sin(clock / 2.7 + p) * 8) * way
        const X = x0 * rem * (0.3 + 0.7 * e) * k + Math.sin(e * Math.PI) * Math.sign(x0) * 70 + dx - ptr.x * f.z * 0.045, Y = y0 * rem * k + (1 - e) * (300 + (f.z > 0 ? 220 : 60)) + dy - ptr.y * f.z * 0.03 - g * f.z * (small ? 0.1 : 0.24)
        const blur = soft(f.z + cam, focus), show = clamp(a * 9) * clamp((LENS - f.z - cam - 90) / 200)
        c.style.transform = `translate3d(${(X - (s0 * rem) / 2).toFixed(2)}px,${Y.toFixed(2)}px,0) scale(${k.toFixed(4)})`
        c.style.opacity = show.toFixed(3); c.style.filter = `${blur > 0.4 ? `blur(${(blur / k).toFixed(1)}px) ` : ''}brightness(${(f.z < 0 ? 1 + f.z * 0.00055 : f.z > 400 ? (f.k === 'die' ? 0.62 : 1.05) : 1).toFixed(2)})`
        if (!show) return
        /* soft things are drawn smaller and less often: no one can see the difference */
        const every = r < 1 || flip ? 1 : blur > 3 ? 3 : small ? 2 : 1
        if ((tick + n) % every && c.width > 300) return
        const fly = (1 - e) * (n % 2 ? 2.6 : -2.6), w = f.k === 'ball' ? clock * 0.16 : Math.sin(clock * f.spin[1] + p) * 0.34
        draw!(c, f, f.turn[0] + Math.sin(clock * 0.31 + p) * f.spin[0] * 1.6 + fly * 0.5, f.turn[1] + w + fly + flip * (n % 2 ? 1 : -1), f.turn[2] + Math.sin(clock * 0.23 + p * 2) * 0.1 + fly * 0.3, Math.round(Math.min(760, s0 * rem * dpr * Math.min(1.5, k) * (blur > 3 ? 0.5 : 1))))
      })
      if (on && !calm) raf = requestAnimationFrame(paint)
    }
    const ask = () => { if (!raf && on && draw) raf = requestAnimationFrame(paint) }
    wake.current = () => { tick = 0; ask() }
    const io = new IntersectionObserver((all) => { const e = all[all.length - 1];  on = e.isIntersecting; last = 0; ask() }); io.observe(stage)
    const off = [rise.on('change', ask), go.on('change', ask)]
    const move = (e: PointerEvent) => { if (e.pointerType === 'mouse') { ptr.tx = (e.clientX / innerWidth) * 2 - 1; ptr.ty = (e.clientY / innerHeight) * 2 - 1 } }
    if (!calm) addEventListener('pointermove', move, { passive: true })
    import('./things3d').then(async (m) => { const k = await m.loadThings(set.map((f) => f.k), 'sun'); if (dead) return; draw = (c, f, x, y, z, px) => m.drawThing(k, c, f.k, 'sun', x, y, z, px, dress.current.d); ask() }).catch(() => { /* no WebGL: the phone stands alone */ })
    return () => { dead = true; on = false; cancelAnimationFrame(raf); io.disconnect(); off.forEach((f) => f()); removeEventListener('pointermove', move) }
  }, [rise, go, small, calm, SET])
  return (
    <div ref={box} className="pointer-events-none contents" aria-hidden="true">
      {SET.filter((f) => !small || f.m).map((f, n) => { const s = small ? f.m![2] : f.s; return <canvas key={n + String(small)} className="absolute left-1/2 top-0 opacity-0 will-change-transform" style={{ width: `${s}rem`, height: `${s}rem`, zIndex: f.z > 0 ? 20 : 0 }} /> })}
    </div>
  )
}
