import { useRef, type PointerEvent, type ReactNode } from 'react'
import { motion, useInView, useMotionTemplate, useReducedMotion, useScroll, useSpring, useTransform, type MotionValue } from 'motion/react'

/**
 * Four printed posters pasted edge to edge. Each word is the picture, and one photographed
 * object finishes it: the chip is the second O, the loupe reads the E, the lamp hangs in the U, the key turns in the O.
 */
const STEPS = [
  { t: 'Choose', d: 'Pick your products and the countries you want to serve.', P: Choose },
  { t: 'Check', d: 'We map the licence and payment needs for each market with you.', P: Check },
  { t: 'Set up', d: 'Your brand, domain, limits and cashier go in, on a private site.', P: SetUp },
  { t: 'Open', d: 'Your team tests it, approves it, and the doors open.', P: Open },
]
const spring = { stiffness: 70, damping: 14 }

export default function Launch() {
  const ref = useRef<HTMLDivElement>(null)
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start end', 'end start'] })
  return (
    <section id="launch" className="overflow-hidden pt-[clamp(5rem,10vw,9.500rem)]">
      <div className="wrap grid gap-6 lg:grid-cols-[1.25fr_1fr] lg:items-end lg:gap-16">
        <h2 className="t-section max-w-[15ch]">Four steps from idea to open doors.</h2>
        <p className="copy-lg max-w-[32rem]"><strong>You make the decisions.</strong> We do the building, and nothing opens until your team says so.</p>
      </div>
      <div ref={ref} className="mt-12 lg:mt-16">
        <ol className="relative flex snap-x snap-mandatory overflow-x-auto [scrollbar-width:none] md:grid md:grid-cols-2 xl:grid-cols-4">
          {STEPS.map((s, i) => (
            <li key={s.t} className="flex w-[82vw] flex-col shrink-0 snap-center sm:w-[420px] md:w-auto">
              <s.P scroll={scrollYProgress} />
              <div className="flex flex-1 gap-4 border-r border-[#cdbcae] px-5 py-7 lg:px-7 lg:py-9">
                <span className="font-brand text-[34px] leading-[.85] text-[#d94f0a]" aria-hidden="true">{i + 1}</span>
                <div><h3 className="sr-only">Step {i + 1}: {s.t}</h3><p className="max-w-[26ch] text-[18.500px] font-medium leading-[1.38] tracking-[-0.018em] text-[#2e2520]">{s.d}</p></div>
              </div>
            </li>
          ))}
        </ol>
        <div className="border-t border-[#cdbcae]" />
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
  const lit = useInView(ref, { amount: 0.5 })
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
