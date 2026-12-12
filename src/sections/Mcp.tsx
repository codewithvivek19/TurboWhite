import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import gsap from 'gsap'
import { mcp } from '../content'
import { FadeUp, SplitReveal } from '../components/ui/Reveal'
import AgentLogo, { AgentWordmark, BRAND_GLOW } from '../components/ui/AgentLogo'

const script = [
  { who: 'you', t: 'Launch a weekend reload for high-value poker regs in the EU.' },
  { who: 'route', t: '' },
  { who: 'agent', t: 'segments.query(tier ≥ 3, product = poker, region = EU) → 1,284 players' },
  { who: 'agent', t: 'bonus.draft(type = reload, match = 50%, cap = €200, wager = 10×)' },
  { who: 'agent', t: 'risk.check → 3 accounts flagged for velocity, excluded' },
  { who: 'approve', t: 'Awaiting approval · est. cost €18.4k · projected NGR +€61k' },
]

const ROUTE_TO = 1 // Claude: a multi-step plan with tools → the reasoning model

/** The router: the request is scored against every connected model, the
 *  highlight sweeps across them, slows, and locks on the one that fits. */
function Router({ models, onLock }: { models: readonly string[]; onLock: (m: string) => void }) {
  const [k, setK] = useState(0)
  const [locked, setLocked] = useState(false)
  useEffect(() => {
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    if (reduce) { setK(ROUTE_TO); setLocked(true); onLock(models[ROUTE_TO]); return }
    const total = models.length * 2 + ROUTE_TO // two full sweeps, then land
    let i = 0, id: ReturnType<typeof setTimeout>
    const tick = () => {
      i++
      setK(i % models.length)
      if (i >= total) { setLocked(true); onLock(models[ROUTE_TO]); return }
      id = setTimeout(tick, 45 + Math.pow(i / total, 3) * 260) // decelerates like a wheel
    }
    id = setTimeout(tick, 60)
    return () => clearTimeout(id)
  }, [])
  return (
    <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
      <span className="text-paper/45"><span className="text-amber">◆</span> router</span>
      <span className="flex gap-1">
        {models.map((m, i) => (
          <span key={m} title={m} className={`grid h-6 w-6 place-items-center rounded-full transition-[background,box-shadow,opacity] duration-150 ${k === i ? (locked ? 'bg-[#2a0f09] opacity-100 shadow-[0_0_0_1px_rgba(255,90,31,0.9),0_0_14px_rgba(255,90,31,0.7)]' : 'bg-white/[0.08] opacity-100 shadow-[0_0_0_1px_rgba(255,255,255,0.35)]') : 'bg-white/[0.03] opacity-40'}`}>
            <AgentLogo name={m} className="h-3.5 w-3.5" />
          </span>
        ))}
      </span>
      <span className={`text-paper/60 transition-opacity duration-300 ${locked ? 'opacity-100' : 'opacity-0'}`}>→ {models[ROUTE_TO]} · multi-step plan · 38 ms</span>
    </div>
  )
}

function Terminal({ onRoute }: { onRoute: (m: string) => void }) {
  const [n, setN] = useState(0)
  const ref = useRef<HTMLDivElement>(null)
  useEffect(() => {
    let id: ReturnType<typeof setTimeout>
    const io = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) return
      io.disconnect()
      const step = (k: number) => { setN(k); if (k < script.length) id = setTimeout(() => step(k + 1), script[k - 1]?.who === 'route' ? 1900 : 900) }
      step(1)
    }, { threshold: 0.4 })
    io.observe(ref.current!)
    return () => { io.disconnect(); clearTimeout(id) }
  }, [])
  return (
    <div ref={ref} className="relative overflow-hidden rounded-[18px] bg-[linear-gradient(180deg,#170b09,#0c0706)] shadow-[0_40px_90px_-30px_rgba(0,0,0,0.95),inset_0_0_0_1px_rgba(255,255,255,0.06)]">
      <span aria-hidden="true" className="absolute inset-x-6 top-0 h-px bg-[linear-gradient(90deg,transparent,rgba(255,200,160,0.7),transparent)]" />
      <div className="flex items-center gap-2 border-b border-white/[0.06] px-4 py-2.5 text-[11.5px] text-paper/50">
        <span className="flex gap-1.5">{[0, 1, 2].map((k) => <span key={k} className="h-2 w-2 rounded-full bg-white/[0.12]" />)}</span>
        <span className="ml-2">Turbo MCP · session 7f2a</span>
        <span className="ml-auto flex items-center gap-1.5 text-[#9ce6bb]"><span className="h-1.5 w-1.5 rounded-full bg-[#5fd394] shadow-[0_0_8px_#5fd394]" />connected</span>
      </div>
      <div className="p-4 text-[12.5px] leading-relaxed md:p-5">
        {script.slice(0, n).map((l, i) => (
          <div key={i} className="mb-2.5 animate-[fadein_.5s_ease]">
            {l.who === 'you' && <p className="text-paper"><span className="text-turbo">›</span> {l.t}</p>}
            {l.who === 'route' && <Router models={mcp.models} onLock={onRoute} />}
            {l.who === 'agent' && <p className="text-paper/60"><AgentLogo name={mcp.models[ROUTE_TO]} className="mr-1.5 inline-block h-3 w-3 align-[-1px]" />{l.t}</p>}
            {l.who === 'approve' && (
              <div className="mt-4 rounded-[12px] bg-[linear-gradient(135deg,rgba(255,90,31,0.16),rgba(125,20,13,0.12))] p-3 text-paper shadow-[inset_0_0_0_1px_rgba(255,90,31,0.28)]">
                <p>{l.t}</p>
                <div className="mt-3 flex gap-2">
                  <span className="rounded-lg bg-paper px-3 py-1 text-void">Approve ⏎</span>
                  <span className="rounded-lg bg-white/[0.06] px-3 py-1">Edit</span>
                  <span className="rounded-lg bg-white/[0.06] px-3 py-1">Deny</span>
                </div>
              </div>
            )}
          </div>
        ))}
        {n < script.length && <span className="inline-block h-4 w-2 animate-pulse bg-turbo align-middle" />}
      </div>
      <style>{`@keyframes fadein{from{opacity:0;transform:translateY(6px)}to{opacity:1;transform:none}}`}</style>
    </div>
  )
}

/** Agent vortex — a Bayer-dithered ember vortex rendered at dither resolution
 *  (one canvas pixel = one dither cell) and scaled up with crisp pixels. */
const B8 = [0, 32, 8, 40, 2, 34, 10, 42, 48, 16, 56, 24, 50, 18, 58, 26, 12, 44, 4, 36, 14, 46, 6, 38, 60, 28, 52, 20, 62, 30, 54, 22, 3, 35, 11, 43, 1, 33, 9, 41, 51, 19, 59, 27, 49, 17, 57, 25, 15, 47, 7, 39, 13, 45, 5, 37, 63, 31, 55, 23, 61, 29, 53, 21].map((v) => (v + 0.5) / 64)
const RAMP: [number, number, number][] = [[18, 6, 5], [92, 16, 9], [168, 34, 14], [255, 90, 31], [255, 176, 122], [255, 242, 228]]

function Vortex({ boost }: { boost: { current: number } }) {
  const cvs = useRef<HTMLCanvasElement>(null)
  useEffect(() => {
    const c = cvs.current!
    const N = 150
    c.width = N; c.height = N
    const ctx = c.getContext('2d')!
    const img = ctx.createImageData(N, N)
    let raf = 0, run = false, t = 0, last = performance.now()
    const draw = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000); last = now
      t += dt * (1 + boost.current * 2.5)
      boost.current *= 0.96
      const d = img.data
      for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
        const dx = (x - N / 2) / (N / 2), dy = (y - N / 2) / (N / 2)
        const r = Math.hypot(dx, dy) + 1e-4
        const a = Math.atan2(dy, dx)
        // log-spiral arms swirling inward + concentric pulses
        const arms = 0.5 + 0.5 * Math.sin(a * 3 + Math.log(r) * 7 - t * 1.6)
        const rings = 0.5 + 0.5 * Math.sin(r * 26 - t * 3.2)
        const halo = Math.exp(-Math.pow((r - 0.55) / 0.22, 2))
        const core = Math.exp(-r * r * 26) * 1.4
        let v = (arms * 0.65 + rings * 0.35) * halo * (0.75 + boost.current * 0.6) + core
        v *= r > 1 ? 0 : 1 - Math.pow(r, 6)
        const q = Math.min(RAMP.length - 1, Math.floor(v * (RAMP.length - 1) + B8[(y & 7) * 8 + (x & 7)]))
        const [R, G, B] = RAMP[Math.max(0, q)]
        const i = (y * N + x) * 4
        d[i] = R; d[i + 1] = G; d[i + 2] = B; d[i + 3] = q <= 0 ? 0 : 255
      }
      ctx.putImageData(img, 0, 0)
      if (run) raf = requestAnimationFrame(draw)
    }
    const io = new IntersectionObserver(([e]) => {
      if (e.isIntersecting && !run) { run = true; last = performance.now(); raf = requestAnimationFrame(draw) }
      else if (!e.isIntersecting) { run = false; cancelAnimationFrame(raf) }
    })
    io.observe(c)
    return () => { io.disconnect(); cancelAnimationFrame(raf) }
  }, [boost])
  return <canvas ref={cvs} className="h-full w-full [image-rendering:pixelated]" />
}

export default function Mcp() {
  const root = useRef<HTMLElement>(null)
  const boost = useRef(0)
  const [routed, setRouted] = useState<string | null>(null)
  useLayoutEffect(() => {
    const ctx = gsap.context(() => {
      gsap.fromTo('.mc-orbit', { rotate: 0 }, { rotate: 120, ease: 'none', scrollTrigger: { trigger: root.current, start: 'top bottom', end: 'bottom top', scrub: true } })
      gsap.fromTo('.mc-chip', { rotate: 0 }, { rotate: -120, ease: 'none', scrollTrigger: { trigger: root.current, start: 'top bottom', end: 'bottom top', scrub: true } })
      gsap.from('.mc-stage', { scale: 0.85, opacity: 0, duration: 1.6, ease: 'expo.out', scrollTrigger: { trigger: root.current, start: 'top 70%' } })
    }, root)
    return () => ctx.revert()
  }, [])
  const models = mcp.models
  return (
    <section ref={root} id="mcp" className="relative overflow-hidden py-28 md:py-40">
      <div className="mx-auto grid max-w-[1300px] grid-cols-1 items-center gap-16 px-5 md:px-8 lg:grid-cols-[0.9fr_1.1fr]">
        <div className="relative z-10">
          <p className="eyebrow mb-5">{mcp.eyebrow}</p>
          <SplitReveal text={mcp.title} className="max-w-[13ch] text-[clamp(2.4rem,5vw,4.8rem)] font-medium leading-[0.98] tracking-[-0.045em]" />
          <FadeUp>
            <p data-r className="mt-6 max-w-[44ch] text-[16.5px] leading-relaxed text-paper/65">{mcp.body}</p>
            <div data-r className="mt-8 flex flex-wrap gap-2">
              {models.map((m) => (
                <button key={m} type="button" aria-label={m} onMouseEnter={() => (boost.current = 1)} onFocus={() => (boost.current = 1)} className="group flex h-14 items-center gap-3 rounded-2xl border border-white/[0.08] bg-white/[0.03] pl-2.5 pr-5 transition hover:border-white/20 hover:bg-white/[0.06]">
                  <span className="grid h-9 w-9 place-items-center rounded-xl bg-[#0b0605] shadow-[inset_0_0_0_1px_rgba(255,255,255,0.08)] transition-shadow duration-300 group-hover:shadow-[inset_0_0_0_1px_rgba(255,255,255,0.14),0_0_22px_var(--g)]" style={{ ['--g' as string]: BRAND_GLOW[m] }}><AgentLogo name={m} className="h-5 w-5" /></span>
                  <AgentWordmark name={m} className="h-[17px] opacity-90 transition-opacity group-hover:opacity-100" />
                </button>
              ))}
            </div>
            <p data-r className="mt-6 text-[13.5px] text-paper/45">{mcp.foot}</p>
          </FadeUp>
        </div>

        <div className="mc-stage relative mx-auto w-full max-w-[600px]">
          <div className="relative aspect-square w-full">
          <div className="absolute inset-[6%]"><Vortex boost={boost} /></div>
          {/* orbit of agents */}
          <div className="mc-orbit absolute inset-[2%] rounded-full">
            <span aria-hidden="true" className="absolute inset-0 rounded-full p-px [background:conic-gradient(from_0deg,transparent_0%,rgba(255,140,80,0.45)_18%,transparent_34%,transparent_50%,rgba(255,140,80,0.3)_68%,transparent_84%)] [mask:linear-gradient(#000_0_0)_content-box_exclude,linear-gradient(#000_0_0)] [-webkit-mask:linear-gradient(#000_0_0)_content-box,linear-gradient(#000_0_0)] [-webkit-mask-composite:xor]" />
            {models.map((m, i) => {
              const a = (i / models.length) * Math.PI * 2 - Math.PI / 2
              return (
                <span key={m} className="absolute" style={{ left: `${50 + Math.cos(a) * 50}%`, top: `${50 + Math.sin(a) * 50}%` }}>
                  <span title={m} className="mc-chip grid h-14 w-14 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full bg-[radial-gradient(circle_at_50%_30%,#2a1916,#0e0706)] backdrop-blur-md transition-shadow duration-500 md:h-[84px] md:w-[84px]" style={{ boxShadow: routed === m ? `0 0 0 1.5px rgba(255,120,60,0.95), 0 0 54px rgba(255,90,31,0.8), inset 0 1px 0 rgba(255,255,255,0.2)` : `0 0 0 1px rgba(255,255,255,0.10), 0 0 34px ${BRAND_GLOW[m]}, inset 0 1px 0 rgba(255,255,255,0.12)` }}>
                    <AgentLogo name={m} className="h-7 w-7 md:h-10 md:w-10" />
                  </span>
                </span>
              )
            })}
          </div>
          <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 text-center">
            <p className="text-[12px] text-paper/70">Turbo MCP</p>
          </div>
          </div>
          {/* the agent's work, docked in front */}
          <div className="relative mt-6 md:absolute md:-bottom-6 md:-left-10 md:mt-0 md:w-[78%]">
            <div className="relative">
              <Terminal onRoute={(m) => { setRouted(m); boost.current = 1 }} />
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
