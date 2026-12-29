import { useCallback, useEffect, useRef, type ReactNode } from 'react'
import { animate, motion, useMotionValue, useReducedMotion, useScroll, useTransform, type MotionValue } from 'motion/react'
import { seen } from './lens'
import Dither from './Dots'

/** Dust in the beam: a few soft motes, drifting up. Drawn only while the stage is on screen. */
export function Dust() {
  const ref = useRef<HTMLCanvasElement>(null)
  useEffect(() => {
    const c = ref.current!, g = c.getContext('2d')!, n = innerWidth < 768 ? 8 : 16
    const P = Array.from({ length: n }, (_, i) => ({ x: (i * 0.618) % 1, y: (i * 0.377) % 1, r: 0.5 + ((i * 7) % 10) / 6, v: 0.00012 + ((i * 3) % 7) / 60000, p: i * 1.7 }))
    let raf = 0, on = false
    const draw = (t: number) => {
      raf = 0
      const w = c.clientWidth, h = c.clientHeight
      if (c.width !== w || c.height !== h) { c.width = w; c.height = h }
      g.clearRect(0, 0, w, h)
      for (const p of P) {
        const y = 1 - ((p.y + t * p.v * 0.12) % 1), x = p.x + Math.sin(t / 5200 + p.p) * 0.012, mid = 1 - Math.min(1, Math.hypot((x - 0.5) * 1.9, (y - 0.62) * 1.5))
        g.globalAlpha = Math.max(0, mid) * (0.35 + 0.3 * Math.sin(t / 1400 + p.p)); g.fillStyle = '#ffc890'
        g.beginPath(); g.arc(x * w, y * h, p.r, 0, 7); g.fill()
      }
      if (on) raf = requestAnimationFrame(draw)
    }
    const io = new IntersectionObserver((all) => { const e = all[all.length - 1];  on = e.isIntersecting; if (on && !raf) raf = requestAnimationFrame(draw) })
    io.observe(c)
    return () => { on = false; cancelAnimationFrame(raf); io.disconnect() }
  }, [])
  return <canvas ref={ref} className="absolute inset-0 h-full w-full" />
}

/**
 * How the opening is directed. `rise` runs once from 0 to 1 when the phone is ready: the light comes up, then the phone climbs out of the dark
 * in front of it. `go` follows the scroll and only pushes the camera in. Reduced motion, or a page opened part-way down, gets the last frame.
 */
export function useRise() {
  const calm = useReducedMotion(), rise = useMotionValue(calm ? 1 : 0), { scrollY } = useScroll(), go = useTransform(scrollY, [0, 760], calm ? [0, 0] : [0, 1])
  const begun = useRef(false)
  const begin = useCallback(() => {
    if (begun.current) return
    begun.current = true
    if (calm || scrollY.get() > 300) rise.set(1); else animate(rise, 1, { duration: 2.7, ease: [0.26, 0.4, 0.1, 1] })
  }, [calm, rise, scrollY])
  /* the scene never waits for the model */
  useEffect(() => { const t = setTimeout(begin, 2600); return () => clearTimeout(t) }, [begin])
  return { rise, go, begin }
}

/* how bright the sky is at a point: a sun behind the phone, and the long low light it throws to both sides */
const sky = (x: number, y: number, w: number) => {
  const m = Math.min(1, w / 1100), dx = (x - w / 2) / (560 * m + 90), dy = (y - 700) / 380, side = (y - 830) / 230
  return 0.9 * Math.exp(-(dx * dx + dy * dy) * 1.15) + 0.4 * Math.exp(-side * side)
}
/* the edge where the light gives way to the dark, and nowhere else */
const band = (v: number, a: number, b: number) => { const t = Math.max(0, Math.min(1, (v - a) / (b - a))); return t * (1 - t) * 3 }
/* the words stand in clear air */
const clear = (x: number, y: number, w: number) => Math.max(0, Math.min(1, Math.max((y - 372) / 120, (Math.abs(x - w / 2) - 330) / 160)))

/** The dark stage each page opens on: a low orange sun far out of focus with its light lying along the whole horizon, and dust in the beam. */
export default function Stage({ rise, go, children }: { rise: MotionValue<number>; go: MotionValue<number>; children: ReactNode }) {
  const calm = useReducedMotion(), lit = useTransform(rise, [0, 0.4], [0.4, 1])
  const scale = useTransform(() => 1.14 - 0.12 * Math.min(1, rise.get()) + go.get() * 0.1), y = useTransform(() => (1 - rise.get()) * 110 + go.get() * 90)
  return (
    <>
      <div className="absolute inset-0 -z-10 overflow-hidden bg-[#0b0605]" aria-hidden="true">
        <motion.div className="stage-haze" style={{ opacity: lit }} />
        <motion.div className="stage-sun" style={{ scale, y, opacity: lit }} />
        <motion.div className="absolute inset-0" style={{ opacity: lit }}>
          <div className="stage-low" />
          <Dither cell={2} color="#0d0604" fill={(x, y, w) => band(sky(x, y, w), 0.1, 0.52) * clear(x, y, w)} className="opacity-[.15]" />
        </motion.div>
        <div className="stage-floor" />
        <div className="stage-top" /><div className="stage-grain" />
        {!calm && <Dust />}
      </div>
      {children}
    </>
  )
}
/** Lifts the phone out of the floor while `rise` runs, close to the lens at first, then back to its mark. */
export function Lift({ rise, go, children }: { rise: MotionValue<number>; go: MotionValue<number>; children: ReactNode }) {
  const y = useTransform(() => (1 - rise.get()) * 480 + go.get() * 40), scale = useTransform(() => seen(rise.get()))
  return <motion.div className="aloft relative z-10" style={{ y, scale }}>{children}</motion.div>
}
