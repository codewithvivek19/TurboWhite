import { useEffect, useRef, useSyncExternalStore, type CSSProperties, type PointerEvent, type ReactNode } from 'react'
import { motion, useInView, useMotionTemplate, useReducedMotion, useScroll, useSpring, useTransform, type MotionValue } from 'motion/react'
import Head from '../components/ui/Head'

/**
 * Four printed posters pasted edge to edge. Each word is the picture, and one photographed
 * object finishes it: the chip is the second O, the loupe reads the E, the lamp hangs in the U, the key turns in the O.
 */
const STEPS = [
  { t: 'Choose', by: 'You', d: 'You pick the products and countries. The demo can help you decide.', P: Choose },
  { t: 'Check', by: 'You, with Turbo', d: 'You find out which licence each country needs. Ask Turbo which payments and suppliers it offers there.', P: Check },
  { t: 'Set up', by: 'Turbo, with you', d: 'Turbo adds your brand to the software. You set the rules.', P: SetUp },
  { t: 'Open', by: 'You', d: 'Your team tests everything. You open once the licence and payments are in place.', P: Open },
]
const spring = { stiffness: 70, damping: 14 }

/**
 * One line runs under all four posters. It is the same line as in Who does what: high where you lead, low where Turbo does. It comes in from the left as the
 * strip rises on the page, with ordinary scrolling, and everything can be read before it arrives.
 */
const LEAD = [0.19, 0.35, 0.757, 0.19]
const N = 480
function Level({ steps, from }: { steps: number[]; from: number }) {
  const box = useRef<HTMLDivElement>(null), calm = useReducedMotion(), id = `lv${from}`
  useEffect(() => {
    const el = box.current!, fields = el.querySelectorAll<SVGPathElement>('[data-f]'), words = el.querySelector<HTMLElement>('[data-ink]')!
    let raf = 0, last = 0, x = 0, v = 0, seen = false, done = -1
    const draw = (p: number, swell: number) => {
      const w = el.clientWidth, h = el.clientHeight, cols = steps.length, bend = w < 1024 ? 26 : 72, head = p * (w + 160) - 80, pts: string[] = []
      for (let i = 0; i <= N; i++) {
        const px = (i / N) * w, k = px / (w / cols), c = Math.min(cols - 1, Math.floor(k)), near = Math.round(k), d = px - near * (w / cols)
        let lv = LEAD[steps[c]]; if (near > 0 && near < cols && Math.abs(d) < bend / 2) { const t = d / bend + 0.5, e = t * t * (3 - 2 * t); lv = LEAD[steps[near - 1]] + (LEAD[steps[near]] - LEAD[steps[near - 1]]) * e }
        /* behind the front the line is at its level; ahead of it, under the floor */
        const a = Math.max(0, Math.min(1, (head - px) / 130 + 0.5)), rise = a * a * (3 - 2 * a), y = h + 4 - (h + 4 - lv * h) * rise - Math.exp(-(((px - head + 60) / 46) ** 2)) * swell * rise
        pts.push(`${px.toFixed(1)} ${y.toFixed(1)}`)
      }
      const d = `M0 ${h + 4}L${pts.join('L')}L${w} ${h + 4}Z`; fields.forEach((f) => f.setAttribute('d', d)); words.style.clipPath = `path('${d}')`
    }
    const want = () => { const r = el.getBoundingClientRect(), vh = innerHeight, small = el.clientWidth < 1024, top = small ? r.top : r.top - el.clientWidth / 3, a = small ? 0.96 : 0.8, b = small ? 0.72 : 0.3; return Math.max(0, Math.min(1, (a - top / vh) / (a - b))) }
    if (calm) { draw(1, 0); const ro = new ResizeObserver(() => draw(1, 0)); ro.observe(el); return () => ro.disconnect() }
    x = want() >= 1 ? 1 : 0
    const frame = (now: number) => {
      raf = seen ? requestAnimationFrame(frame) : 0; const dt = Math.min(0.034, (now - (last || now)) / 1000); last = now; const to = want()
      v += ((to - x) * 120 - v * 26) * dt; x += v * dt; const key = Math.round(x * 4000) + el.clientWidth * 1e4; if (key === done) return; done = key; draw(x, Math.min(7, Math.abs(v) * 9))
    }
    draw(x, 0); const io = new IntersectionObserver((all) => { const e = all[all.length - 1];  seen = e.isIntersecting; if (seen && !raf) { last = 0; raf = requestAnimationFrame(frame) } }, { rootMargin: '20%' }); io.observe(el)
    return () => { seen = false; cancelAnimationFrame(raf); io.disconnect() }
  }, [calm, steps])
  const label = (ink: boolean) => steps.map((n) => <p key={n} className="level-by" style={{ alignItems: 'center' }}><span className="level-n" aria-hidden="true">{n + 1}</span><span>{!ink && <span className="sr-only">Done by: </span>}{STEPS[n].by}</span></p>)
  return (
    <div ref={box} className="level" style={{ '--n': steps.length } as CSSProperties}>
      <svg aria-hidden="true"><defs><linearGradient id={id}><stop stopColor="#f07004" /><stop offset="1" stopColor="#ff9d3c" /></linearGradient></defs><path data-f fill={`url(#${id})`} /></svg>
      <div className="level-row text-bone">{label(false)}</div>
      <div data-ink className="level-row text-coal" aria-hidden="true">{label(true)}</div>
    </div>
  )
}
const ALL = [[0, 1, 2, 3]], PAIRS = [[0, 1], [2, 3]]
const wideQuery = '(min-width: 1024px)'
const useWide = () => useSyncExternalStore((f) => { const m = matchMedia(wideQuery); m.addEventListener('change', f); return () => m.removeEventListener('change', f) }, () => matchMedia(wideQuery).matches, () => true)

export default function Launch() {
  const ref = useRef<HTMLDivElement>(null), rows = useWide() ? ALL : PAIRS
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start end', 'end start'] })
  return (
    <section id="launch" className="overflow-hidden pt-4">
      <div className="wrap"><Head title="How a launch works">Four stages take you from the first call to opening. Where the line is high, you lead. Where it is low, Turbo does.</Head></div>
      <div ref={ref} className="mt-8 lg:mt-10">
        {rows.map((row) => (
          <div key={row.length + '-' + row[0]} className="level-set" style={{ '--n': row.length } as CSSProperties}>
            <div className="level-row !static" aria-hidden="true">{row.map((n) => { const P = STEPS[n].P; return <div key={n} className="min-w-0"><P scroll={scrollYProgress} /></div> })}</div>
            <Level steps={row} from={row[0]} />
            <ol className="level-row !static" start={row[0] + 1}>{row.map((n) => <li key={n} className="level-d"><h3 className="sr-only">Step {n + 1}: {STEPS[n].t}</h3><p>{STEPS[n].d}</p></li>)}</ol>
          </div>
        ))}
      </div>
    </section>
  )
}

type Props = { scroll: MotionValue<number> }
const Sheet = ({ src, children, move, leave }: { src: string; children: ReactNode; move?: (x: number, y: number) => void; leave?: () => void }) => (
  <div className="relative aspect-[3/4] overflow-hidden" onPointerMove={(e: PointerEvent<HTMLDivElement>) => { if (!move || e.pointerType !== 'mouse') return; const r = e.currentTarget.getBoundingClientRect(); move((e.clientX - r.left) / r.width, (e.clientY - r.top) / r.height) }} onPointerLeave={leave}>
    <img src={`/steps/${src}.webp`} alt="" width={900} height={1200} loading="lazy" className="absolute inset-0 h-full w-full" draggable={false} />{children}
  </div>
)
const lift = 'drop-shadow-[10px_14px_10px_rgba(20,4,0,.42)]'

function Choose({ scroll }: Props) {
  const calm = useReducedMotion()
  const flick = useSpring(0, { stiffness: 40, damping: 13 }), roll = useTransform(scroll, [0, 1], calm ? [-18, -18] : [-170, 130])
  const rotate = useTransform(() => roll.get() + flick.get())
  return <Sheet src="p-choose"><div className={`absolute left-[48.900%] top-[31.200%] w-[49%] ${lift}`}><motion.img src="/steps/chip.webp" alt="" onPointerEnter={() => !calm && flick.set(flick.get() + 240)} style={{ rotate }} className="w-full" draggable={false} /></div></Sheet>
}

/* The glass really reads what is under it: the same poster in black, enlarged around the lens. */
function Check({ scroll }: Props) {
  const calm = useReducedMotion()
  const x = useSpring(27, spring), y = useSpring(50, spring), on = useRef(false)
  const drift = useTransform(scroll, [0.2, 0.75], calm ? [0, 0] : [-13, 13])
  const px = useTransform(() => x.get() + (on.current ? 0 : drift.get() * 0.7)), py = useTransform(() => y.get() + (on.current ? 0 : drift.get()))
  const clip = useMotionTemplate`ellipse(29.600% 22.200% at ${px}% ${py}%)`, origin = useMotionTemplate`${px}% ${py}%`
  const left = useMotionTemplate`${px}%`, top = useMotionTemplate`${py}%`
  return (
    <Sheet src="p-check" move={(a, b) => { on.current = true; x.set(a * 100); y.set(b * 100) }} leave={() => { on.current = false; x.set(27); y.set(50) }}>
      <motion.div className="absolute inset-0" style={{ clipPath: clip }}><motion.img src="/steps/p-checkink.webp" alt="" loading="lazy" className="h-full w-full" style={{ scale: 1.32, transformOrigin: origin }} draggable={false} /></motion.div>
      {/* 20.700% down the cut-out is the centre of the glass */}
      <motion.div className={`pointer-events-none absolute w-[66.700%] ${lift}`} style={{ left, top }}><div className="-translate-x-1/2 -translate-y-[20.700%] -rotate-[36deg]" style={{ transformOrigin: '50% 20.700%' }}><img src="/steps/loupe.webp" alt="" className="w-full" draggable={false} /></div></motion.div>
    </Sheet>
  )
}

function SetUp(_: Props) {
  const calm = useReducedMotion(), ref = useRef<HTMLDivElement>(null)
  const lit = useInView(ref, { amount: 0.15, once: true })
  const rotate = useSpring(0, { stiffness: 26, damping: 2.6 })
  return (
    <Sheet src="p-setupoff" move={(a) => !calm && rotate.set((a - 0.5) * -11)} leave={() => rotate.set(0)}>
      <div ref={ref} className="absolute inset-0"><img src="/steps/p-setupon.webp" alt="" loading="lazy" className={`absolute inset-0 h-full w-full transition-opacity duration-300 ${lit ? 'lamp-on opacity-100' : 'opacity-0'}`} draggable={false} /></div>
      <motion.div style={{ rotate }} className="pointer-events-none absolute left-[59.550%] top-0 w-[27.700%] origin-top">
        <span className="absolute left-1/2 top-[-4%] h-[22%] w-[4.200%] -translate-x-1/2 bg-[#0f0b09]" />
        <img src="/steps/bulb.webp" alt="" className={`relative mt-[30%] w-full transition-[filter] duration-300 ${lit ? 'lamp-on' : 'brightness-[.32] saturate-50'}`} draggable={false} />
      </motion.div>
    </Sheet>
  )
}

function Open({ scroll }: Props) {
  const calm = useReducedMotion()
  const turn = useSpring(0, { stiffness: 60, damping: 11 }), base = useTransform(scroll, [0.15, 0.7], calm ? [24, 24] : [-64, 24])
  const rotate = useTransform(() => base.get() + turn.get())
  return <Sheet src="p-open" move={() => !calm && turn.set(90)} leave={() => turn.set(0)}><div className={`pointer-events-none absolute left-[32.100%] top-[1.600%] w-[35.800%] ${lift}`}><motion.img src="/steps/key.webp" alt="" style={{ rotate }} className="w-full" draggable={false} /></div></Sheet>
}
