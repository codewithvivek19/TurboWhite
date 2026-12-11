import { lazy, Suspense, useEffect, useLayoutEffect, useRef, useState } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { BookOpenText, Coins, CreditCard, Landmark, Link2, ScanFace, ShieldCheck, Split, type LucideIcon } from 'lucide-react'
import { rail } from '../content'

const ShellSpiral = lazy(() => import('../components/webgl/ShellSpiral'))

/**
 * THE MACHINERY — "The hard parts, already connected."
 * One contained board. The 3D shell lives inside a lit core; payment rails on
 * the left, the control layer on the right. As you scroll, each module
 * connects in turn: its wire lights, light starts flowing, the core powers up.
 */

type Mod = { k: string; group: 'Payment rail' | 'Control layer'; spec: string; Icon: LucideIcon }
/** generated brand icons (GRAPHICS_PROMPTS.md §11) */
const iconSrc = (k: string) => `/graphics/rail-${k.toLowerCase().replace(/\s+/g, '-')}.png`
const MODS: Record<string, Omit<Mod, 'k'>> = {
  Cards: { group: 'Payment rail', spec: 'Visa · Mastercard · 3DS2', Icon: CreditCard },
  ACH: { group: 'Payment rail', spec: 'Same-day, auto-retry', Icon: Landmark },
  'Open banking': { group: 'Payment rail', spec: '40+ banks, instant pay-in', Icon: Link2 },
  Stablecoins: { group: 'Payment rail', spec: 'USDC · USDT on/off-ramp', Icon: Coins },
  Ledger: { group: 'Control layer', spec: 'Double-entry, per player & currency', Icon: BookOpenText },
  KYC: { group: 'Control layer', spec: 'Verified once, every product', Icon: ScanFace },
  AML: { group: 'Control layer', spec: 'Real-time screening & cases', Icon: ShieldCheck },
  'PSP routing': { group: 'Control layer', spec: 'Smart routing & retries', Icon: Split },
}


/** The generated brand icon when present; until then a quiet glyph in a dark well. */
function BrandIcon({ k, Icon, live }: { k: string; Icon: LucideIcon; live: boolean }) {
  const [ok, setOk] = useState(true)
  return (
    <span className="relative grid h-8 w-8 shrink-0 place-items-center sm:h-10 sm:w-10 lg:h-12 lg:w-12">
      {ok ? (
        <img src={iconSrc(k)} width={144} height={144} alt="" loading="lazy" decoding="async" onError={() => setOk(false)} className={`h-full w-full object-contain transition-[filter] duration-700 ${live ? '' : 'grayscale-[0.55] brightness-[0.74]'}`} />
      ) : (
        <span className={`grid h-8 w-8 place-items-center rounded-full sm:h-10 sm:w-10 lg:h-11 lg:w-11 bg-[#140b09] shadow-[inset_0_1px_0_rgba(255,255,255,0.06),inset_0_0_0_1px_rgba(255,255,255,0.04)] transition-colors duration-700 ${live ? 'text-[#ffcfae]' : 'text-paper/30'}`}>
          <Icon size={18} strokeWidth={1.4} />
        </span>
      )}
    </span>
  )
}

/** AML at work: a radar sweeps round the module's icon, blips light where the
 *  beam passes, and the spec line reads out what the sweep just caught. */
const CATCHES = ['Sanctions list · clear', 'Velocity · 3 flagged', 'PEP match · to review', 'Source of funds · clear']
const BLIPS = [[22, 30], [74, 38], [62, 76], [30, 70]] // % positions inside the radar
function Radar({ live }: { live: boolean }) {
  return (
    <span aria-hidden="true" className={`pointer-events-none absolute left-1/2 top-1/2 h-[170%] w-[170%] -translate-x-1/2 -translate-y-1/2 rounded-full transition-opacity duration-700 ${live ? 'opacity-100' : 'opacity-0'}`}>
      <span className="absolute inset-0 rounded-full shadow-[inset_0_0_0_1px_rgba(255,140,80,0.22)]" />
      <span className="absolute inset-[22%] rounded-full shadow-[inset_0_0_0_1px_rgba(255,140,80,0.14)]" />
      <span className="absolute inset-0 animate-[rlSweep_3.2s_linear_infinite] rounded-full bg-[conic-gradient(from_0deg,transparent_270deg,rgba(255,90,31,0.18)_320deg,rgba(255,150,90,0.6)_360deg)] motion-reduce:animate-none" />
      {BLIPS.map(([x, y], k) => (
        <span key={k} className="absolute h-1.5 w-1.5 -translate-x-1/2 -translate-y-1/2 animate-[rlBlip_3.2s_linear_infinite] rounded-full bg-[#ffd2b0] opacity-0 shadow-[0_0_8px_#ff5a1f] motion-reduce:animate-none" style={{ left: `${x}%`, top: `${y}%`, animationDelay: `${(((Math.atan2(y - 50, x - 50) * 180) / Math.PI + 90 + 360) % 360) / 360 * 3.2}s` }} />
      ))}
    </span>
  )
}
function useCatch(live: boolean) {
  const [k, setK] = useState(0)
  useEffect(() => {
    if (!live) return
    const id = setInterval(() => setK((v) => (v + 1) % CATCHES.length), 1600)
    return () => clearInterval(id)
  }, [live])
  return CATCHES[k]
}

function Module({ m, live, side, i }: { m: Mod; live: boolean; side: 'l' | 'r'; i: number }) {
  const { Icon } = m
  const aml = m.k === 'AML'
  const caught = useCatch(aml && live)
  return (
    <div data-mod={side + i} className={`relative flex h-[64px] flex-col items-center justify-center gap-1 rounded-[14px] px-1.5 text-center transition-[background,box-shadow] duration-700 sm:h-[78px] sm:rounded-[16px] lg:h-[92px] lg:flex-row lg:justify-start lg:gap-3.5 lg:rounded-[18px] lg:px-4 lg:text-left ${live ? 'bg-[linear-gradient(180deg,#1a0d0a,#100907)] shadow-[0_20px_40px_-24px_rgba(255,90,31,0.45),inset_0_1px_0_rgba(255,255,255,0.07),inset_0_0_0_1px_rgba(255,140,80,0.16)]' : 'bg-[#0e0807] shadow-[inset_0_0_0_1px_rgba(255,255,255,0.05)]'}`}>
      <span className="relative">
        {aml && <Radar live={live} />}
        <BrandIcon k={m.k} Icon={Icon} live={live} />
      </span>
      <div className="min-w-0 lg:flex-1">
        <p className="truncate text-[11px] font-medium leading-tight tracking-[-0.01em] sm:text-[13px] lg:text-[15px] lg:tracking-[-0.02em]">{m.k}</p>
        <p key={aml && live ? caught : 'spec'} className={`mt-0.5 hidden truncate text-[12.5px] lg:block ${aml && live ? 'animate-[rlRead_.4s_ease] text-[#ffb48a]' : 'text-paper/50'}`}>{aml && live ? caught : m.spec}</p>
      </div>
      <span className={`hidden shrink-0 items-center gap-1.5 text-[11.5px] transition-colors duration-500 xl:flex ${live ? 'text-[#9ce6bb]' : 'text-paper/35'}`}>
        <span className={`h-1.5 w-1.5 rounded-full ${live ? 'bg-[#5fd394] shadow-[0_0_8px_#5fd394]' : 'bg-white/20'}`} />{live ? 'Connected' : 'Waiting'}
      </span>
    </div>
  )
}

export default function Rail() {
  const root = useRef<HTMLElement>(null)
  const progress = useRef(0)
  const [mounted, setMounted] = useState(false)
  const [n, setN] = useState(0) // modules connected
  const board = useRef<HTMLDivElement>(null)
  const core = useRef<HTMLDivElement>(null)
  const [geo, setGeo] = useState<{ w: number; h: number; paths: Record<string, string> }>({ w: 1, h: 1, paths: {} })
  const mods: Mod[] = rail.nodes.map((k) => ({ k, ...(MODS[k] ?? { group: 'Control layer', spec: 'Connected', Icon: Link2 }) }))
  const left = mods.filter((m) => m.group === 'Payment rail').slice(0, 4)
  const right = mods.filter((m) => m.group === 'Control layer').slice(0, 4)
  // connection order alternates sides: L0 R0 L1 R1 …
  const order = left.flatMap((m, i) => [m.k, right[i]?.k]).filter(Boolean) as string[]
  const isLive = (k: string) => order.indexOf(k) < n

  useEffect(() => {
    const io = new IntersectionObserver(([e]) => e.isIntersecting && setMounted(true), { rootMargin: '600px' })
    io.observe(root.current!)
    return () => io.disconnect()
  }, [])

  useLayoutEffect(() => {
    const mm = gsap.matchMedia()
    mm.add('(prefers-reduced-motion: no-preference)', () => {
      const st = ScrollTrigger.create({
        trigger: root.current, start: 'top top', end: 'bottom bottom',
        onUpdate: (s) => {
          progress.current = s.progress
          setN(Math.max(0, Math.min(8, Math.floor((s.progress - 0.08) / 0.09) + 1)))
        },
      })
      return () => st.kill()
    })
    mm.add('(prefers-reduced-motion: reduce)', () => { setN(8) })
    const ctx = gsap.context(() => {
      gsap.from('.rl-head > *', { y: 30, opacity: 0, duration: 1.2, stagger: 0.08, ease: 'expo.out', scrollTrigger: { trigger: root.current, start: 'top 70%' } })
      gsap.from('.rl-board', { y: 60, opacity: 0, duration: 1.3, ease: 'expo.out', scrollTrigger: { trigger: root.current, start: 'top 55%' } })
    }, root)
    return () => { ctx.revert(); mm.revert() }
  }, [])

  // connectors are measured from the real layout, so they fit every breakpoint
  useLayoutEffect(() => {
    const b = board.current!, c = core.current!
    const measure = () => {
      const br = b.getBoundingClientRect(), cr = c.getBoundingClientRect()
      const cx = cr.left - br.left + cr.width / 2, cy = cr.top - br.top + cr.height / 2, r = cr.width / 2
      const paths: Record<string, string> = {}
      b.querySelectorAll<HTMLElement>('[data-mod]').forEach((el) => {
        const id = el.dataset.mod!, side = id[0], i = +id.slice(1)
        const mr = el.getBoundingClientRect()
        const x0 = side === 'l' ? mr.right - br.left : mr.left - br.left
        const y0 = mr.top - br.top + mr.height / 2
        const ey = cy + (i - 1.5) * r * 0.24
        const dx = Math.sqrt(Math.max(0, r * r - (ey - cy) ** 2))
        const x1 = side === 'l' ? cx - dx : cx + dx
        const mx = (x0 + x1) / 2
        paths[id] = `M${x0.toFixed(1)},${y0.toFixed(1)} C${mx.toFixed(1)},${y0.toFixed(1)} ${mx.toFixed(1)},${ey.toFixed(1)} ${x1.toFixed(1)},${ey.toFixed(1)}`
      })
      setGeo({ w: br.width, h: br.height, paths })
    }
    measure()
    const ro = new ResizeObserver(measure)
    ro.observe(b)
    return () => ro.disconnect()
  }, [])

  return (
    <section ref={root} id="rail" className="relative h-[240vh] motion-reduce:h-auto motion-reduce:py-24 lg:h-[280vh]">
      <div className="sticky top-0 flex h-[100svh] flex-col justify-center pt-14 motion-reduce:static motion-reduce:h-auto lg:pt-20">
        <div className="mx-auto w-full max-w-[1200px] px-5 md:px-8">
          <div className="rl-head grid items-end gap-3 sm:gap-6 lg:grid-cols-[1fr_auto]">
            <div>
              <p className="eyebrow mb-3 lg:mb-5">{rail.eyebrow}</p>
              <h2 className="max-w-[15ch] text-[clamp(1.9rem,4.4vw,4.2rem)] font-medium leading-[0.98] tracking-[-0.045em]">{rail.title}</h2>
            </div>
            <p className="max-w-[38ch] text-[14px] leading-relaxed text-paper/60 sm:text-[15.5px]">{rail.body}</p>
          </div>

          <div ref={board} className="rl-board relative mt-8 sm:mt-12 lg:mt-14">
            {/* connectors (desktop) */}
            <svg viewBox={`0 0 ${geo.w} ${geo.h}`} className="pointer-events-none absolute inset-0 h-full w-full" aria-hidden="true">
              <defs>
                <linearGradient id="rlwL" x1="0" x2="1"><stop offset="0" stopColor="#ff5a1f" stopOpacity="0.25" /><stop offset="1" stopColor="#ffb27a" stopOpacity="0.85" /></linearGradient>
                <linearGradient id="rlwR" x1="1" x2="0"><stop offset="0" stopColor="#ff5a1f" stopOpacity="0.25" /><stop offset="1" stopColor="#ffb27a" stopOpacity="0.85" /></linearGradient>
              </defs>
              {(['l', 'r'] as const).flatMap((side) => (side === 'l' ? left : right).map((m, i) => {
                const live = isLive(m.k)
                const d = geo.paths[side + i]
                if (!d) return null
                return (
                  <g key={side + i}>
                    <path d={d} fill="none" stroke={live ? `url(#rlw${side === 'l' ? 'L' : 'R'})` : 'rgba(255,255,255,0.07)'} strokeWidth={live ? 1.6 : 1} vectorEffect="non-scaling-stroke" style={{ transition: 'stroke 0.6s' }} />
                    {live && (
                      <path d={d} pathLength={1} fill="none" stroke="#fff4ea" strokeWidth="2.6" strokeLinecap="round" vectorEffect="non-scaling-stroke"
                        style={{ strokeDasharray: '0.06 0.94', animation: `rlFlow ${1.8 + i * 0.3}s linear ${i * 0.25}s infinite${side === 'r' ? ' reverse' : ''}`, filter: 'drop-shadow(0 0 4px #ff8a4c)' }} />
                    )}
                  </g>
                )
              }))}
            </svg>
            <style>{`@keyframes rlFlow{from{stroke-dashoffset:1}to{stroke-dashoffset:0}}@keyframes rlSweep{to{transform:rotate(360deg)}}@keyframes rlBlip{0%{opacity:1;transform:translate(-50%,-50%) scale(1.5)}35%{opacity:.45;transform:translate(-50%,-50%) scale(1)}100%{opacity:0}}@keyframes rlRead{from{opacity:0;transform:translateY(4px)}to{opacity:1;transform:none}}`}</style>

            <div className="relative grid grid-cols-[minmax(0,1fr)_40%_minmax(0,1fr)] items-center lg:h-[410px] lg:grid-cols-[34%_32%_34%]">
              <div className="flex flex-col gap-2 sm:gap-3 lg:gap-3.5">
                {left.map((m, i) => <Module key={m.k} m={m} live={isLive(m.k)} side="l" i={i} />)}
              </div>

              {/* the core */}
              <div className="relative grid place-items-center">
                <div ref={core} className="relative aspect-square w-[min(300px,30vw)] lg:w-[min(300px,24vw)]">
                  <span aria-hidden="true" className="absolute -inset-[14%] rounded-full transition-opacity duration-700" style={{ opacity: 0.25 + n * 0.09, background: 'radial-gradient(closest-side, rgba(255,110,50,0.35), rgba(255,90,31,0.08) 60%, transparent)' }} />
                  <div className="absolute inset-0 overflow-hidden rounded-full bg-[radial-gradient(circle_at_50%_45%,#1f0b07,#090505_70%)] shadow-[inset_0_0_0_1px_rgba(255,255,255,0.06),inset_0_-30px_60px_rgba(0,0,0,0.7)]">
                    <div className="absolute inset-[-12%] transition-[filter] duration-700" style={{ filter: `brightness(${0.5 + n * 0.07})` }}>
                      {mounted && (
                        <Suspense fallback={null}>
                          <ShellSpiral progress={progress} />
                        </Suspense>
                      )}
                    </div>
                  </div>
                  {/* rim light around the core */}
                  <span aria-hidden="true" className="absolute inset-0 rounded-full" style={{ boxShadow: `0 0 0 1px rgba(255,170,120,${0.12 + n * 0.04}), 0 0 ${20 + n * 6}px rgba(255,90,31,${0.15 + n * 0.04})` }} />
                  <div className="absolute left-1/2 top-full mt-4 -translate-x-1/2 whitespace-nowrap text-center lg:mt-5">
                    <span className="rounded-full bg-black/60 px-3 py-1.5 text-[11px] sm:text-[12px] text-paper/80 shadow-[inset_0_0_0_1px_rgba(255,255,255,0.07)] backdrop-blur-md">
                      <span className="hidden sm:inline">Turbo core · </span><span className="tabular-nums text-paper">{n}</span>/8 connected
                    </span>
                  </div>
                </div>
              </div>

              <div className="flex flex-col gap-2 sm:gap-3 lg:gap-3.5">
                {right.map((m, i) => <Module key={m.k} m={m} live={isLive(m.k)} side="r" i={i} />)}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
