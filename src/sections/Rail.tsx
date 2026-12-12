import { lazy, Suspense, useEffect, useLayoutEffect, useRef, useState } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { BookOpenText, Coins, CreditCard, Landmark, Link2, ScanFace, ShieldCheck, Split, type LucideIcon } from 'lucide-react'
import { rail } from '../content'

const ShellSpiral = lazy(() => import('../components/webgl/ShellSpiral'))

/**
 * THE MACHINERY — "The hard parts, already connected."
 * A circuit board. The Turbo core is the processor in the middle (the 3D shell
 * glows through its die window); payment rails are chips on the left, the
 * control layer on the right. Copper traces route to the core at right angles.
 * As you scroll the board rises from a flat plan into a tilted 3D view, and each
 * chip connects in turn: its trace energises, current pulses run to the core,
 * the chip lifts off the board and its live readout starts.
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

/** a live uptime strip, after the API-health pattern: 24 bars, the odd amber blip */
function Uptime({ live, seed }: { live: boolean; seed: number }) {
  return (
    <span aria-hidden="true" className="flex h-3 items-end gap-[2px]">
      {Array.from({ length: 24 }, (_, k) => {
        const blip = (k * 7 + seed * 5) % 23 === 0
        return <span key={k} className="w-[3px] rounded-[1px] transition-colors duration-500" style={{ height: `${55 + ((k * 13 + seed * 3) % 45)}%`, background: !live ? 'rgba(255,255,255,0.08)' : blip ? '#f5b14a' : 'rgba(95,211,148,0.75)', transitionDelay: `${k * 18}ms` }} />
      })}
    </span>
  )
}

function Module({ m, live, side, i }: { m: Mod; live: boolean; side: 'l' | 'r'; i: number }) {
  const { Icon } = m
  const aml = m.k === 'AML'
  const caught = useCatch(aml && live)
  const ref = `U${side === 'l' ? i + 2 : i + 6}`
  return (
    <div data-mod={side + i} className="rl-chip relative [transform-style:preserve-3d]">
      {/* the chip's body: it lifts off the board when it connects (side walls + contact shadow) */}
      <span aria-hidden="true" className="absolute inset-x-[6%] -bottom-1 top-[30%] rounded-[16px] bg-black/80 blur-[10px] transition-opacity duration-700" style={{ opacity: live ? 0.9 : 0.25 }} />
      <div
        className={`relative flex h-[64px] flex-col items-center justify-center gap-1 rounded-[12px] px-1.5 text-center transition-[transform,background,box-shadow] duration-700 ease-[cubic-bezier(.22,1,.36,1)] sm:h-[78px] sm:rounded-[14px] lg:h-[92px] lg:flex-row lg:justify-start lg:gap-3.5 lg:rounded-[14px] lg:px-4 lg:text-left ${live ? 'bg-[linear-gradient(180deg,#1d0f0b,#110908)]' : 'bg-[#0d0807]'}`}
        style={{
          transform: `translateZ(${live ? 18 : 0}px)`,
          boxShadow: live
            ? '0 1px 0 #2a1610, 0 2px 0 #24130e, 0 3px 0 #1e100c, 0 4px 0 #190d0a, 0 5px 0 #140b08, 0 22px 40px -22px rgba(255,90,31,0.55), inset 0 1px 0 rgba(255,255,255,0.08), inset 0 0 0 1px rgba(255,140,80,0.22)'
            : '0 1px 0 #150c0a, inset 0 0 0 1px rgba(255,255,255,0.05)',
        }}
      >
        {/* pins along the long edges (desktop) */}
        <span aria-hidden="true" className="pointer-events-none absolute inset-x-5 -top-[3px] hidden h-[3px] lg:block" style={{ background: `repeating-linear-gradient(90deg, ${live ? '#c98a5a' : '#4a3a33'} 0 4px, transparent 4px 11px)` }} />
        <span aria-hidden="true" className="pointer-events-none absolute inset-x-5 -bottom-[3px] hidden h-[3px] lg:block" style={{ background: `repeating-linear-gradient(90deg, ${live ? '#c98a5a' : '#4a3a33'} 0 4px, transparent 4px 11px)` }} />
        {/* silkscreen designator + pin-1 dot */}
        <span aria-hidden="true" className="pointer-events-none absolute right-2.5 top-1.5 hidden text-[9.5px] font-medium tracking-[0.08em] text-paper/25 lg:block">{ref}</span>
        <span aria-hidden="true" className="pointer-events-none absolute left-2 top-2 hidden h-1 w-1 rounded-full bg-paper/20 lg:block" />
        <span className="relative">
          {aml && <Radar live={live} />}
          <BrandIcon k={m.k} Icon={Icon} live={live} />
        </span>
        <div className="min-w-0 lg:flex-1">
          <p className="truncate text-[11px] font-medium leading-tight tracking-[-0.01em] sm:text-[13px] lg:text-[15px] lg:tracking-[-0.02em]">{m.k}</p>
          <p key={aml && live ? caught : 'spec'} className={`mt-0.5 hidden truncate text-[12.5px] lg:block ${aml && live ? 'animate-[rlRead_.4s_ease] text-[#ffb48a]' : 'text-paper/50'}`}>{aml && live ? caught : m.spec}</p>
        </div>
        <span className="hidden shrink-0 flex-col items-end gap-1.5 xl:flex">
          <span className={`flex items-center gap-1.5 text-[11px] tabular-nums transition-colors duration-500 ${live ? 'text-[#9ce6bb]' : 'text-paper/35'}`}>
            <span className={`h-1.5 w-1.5 rounded-full ${live ? 'bg-[#5fd394] shadow-[0_0_8px_#5fd394]' : 'bg-white/20'}`} />{live ? '99.99%' : 'Waiting'}
          </span>
          <Uptime live={live} seed={i + (side === 'l' ? 0 : 4)} />
        </span>
      </div>
    </div>
  )
}

/** The bare board: solder-mask black, a copper pour of dead traces, vias, silkscreen. */
function PcbBase({ n }: { n: number }) {
  return (
    <div aria-hidden="true" className="pointer-events-none absolute -inset-x-3 -inset-y-5 overflow-hidden rounded-[22px] sm:-inset-x-6 sm:-inset-y-8 lg:-inset-x-8 lg:-inset-y-10 lg:rounded-[28px]" style={{ background: 'radial-gradient(120% 90% at 50% 45%, #140b09 0%, #0b0706 60%, #080505 100%)', boxShadow: 'inset 0 0 0 1px rgba(255,255,255,0.05), 0 60px 120px -50px rgba(0,0,0,0.95)' }}>
      {/* dead copper: a dense field of right-angle traces under the solder mask */}
      <svg className="absolute inset-0 h-full w-full opacity-[0.55]">
        <defs>
          <pattern id="rlCu" width="120" height="120" patternUnits="userSpaceOnUse">
            <path d="M0 18H34l10 10H86l8-8h26M0 62h18l12-12h40l10 10V96l10 10h30M14 120V92l14-14h24M64 0v16l-8 8M120 80H98l-10-10" fill="none" stroke="#3a1a10" strokeWidth="1.2" />
            <circle cx="44" cy="28" r="2.2" fill="none" stroke="#4a2414" strokeWidth="1" />
            <circle cx="94" cy="20" r="2.2" fill="none" stroke="#4a2414" strokeWidth="1" />
            <circle cx="80" cy="60" r="2.2" fill="none" stroke="#4a2414" strokeWidth="1" />
            <circle cx="28" cy="78" r="2.2" fill="none" stroke="#4a2414" strokeWidth="1" />
          </pattern>
          <radialGradient id="rlCuFade" cx="50%" cy="50%" r="60%"><stop offset="0" stopColor="#fff" stopOpacity="1" /><stop offset="1" stopColor="#fff" stopOpacity="0.25" /></radialGradient>
          <mask id="rlCuMask"><rect width="100%" height="100%" fill="url(#rlCuFade)" /></mask>
        </defs>
        <rect width="100%" height="100%" fill="url(#rlCu)" mask="url(#rlCuMask)" />
      </svg>
      {/* warm light the core throws across the board as it powers up */}
      <span className="absolute left-1/2 top-1/2 h-[90%] w-[70%] -translate-x-1/2 -translate-y-1/2 rounded-full transition-opacity duration-700" style={{ opacity: 0.15 + n * 0.08, background: 'radial-gradient(closest-side, rgba(255,110,50,0.22), rgba(255,90,31,0.05) 60%, transparent)' }} />
      {/* mounting holes */}
      {['left-3 top-3', 'right-3 top-3', 'left-3 bottom-3', 'right-3 bottom-3'].map((p) => (
        <span key={p} className={`absolute ${p} hidden h-4 w-4 rounded-full sm:block`} style={{ background: 'radial-gradient(circle, #050303 38%, #6b4a38 42%, #3a2a22 60%, transparent 64%)' }} />
      ))}
      {/* silkscreen */}
      <span className="absolute bottom-3 left-9 hidden text-[10px] font-medium tracking-[0.18em] text-paper/20 lg:block">TURBO WHITE LABEL · RAIL BOARD · REV 2.6</span>
      <span className="absolute right-9 top-3 hidden text-[10px] font-medium tracking-[0.18em] text-paper/20 lg:block">8 × I/O · 1 CORE</span>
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
      // the board rises from a flat plan into a tilted 3D view as it powers up
      const small = window.innerWidth < 768
      const tilt = gsap.fromTo(root.current!.querySelector('.rl-board'),
        { rotateX: 0, scale: 0.97 },
        { rotateX: small ? 14 : 26, scale: 1, ease: 'none', scrollTrigger: { trigger: root.current, start: 'top top', end: '45% bottom', scrub: 0.8 } })
      return () => { st.kill(); tilt.scrollTrigger?.kill(); tilt.kill() }
    })
    mm.add('(prefers-reduced-motion: reduce)', () => { setN(8) })
    const ctx = gsap.context(() => {
      gsap.from('.rl-head > *', { y: 30, opacity: 0, duration: 1.2, stagger: 0.08, ease: 'expo.out', scrollTrigger: { trigger: root.current, start: 'top 70%' } })
      gsap.from('.rl-stage', { y: 60, opacity: 0, duration: 1.3, ease: 'expo.out', scrollTrigger: { trigger: root.current, start: 'top 55%' } })
    }, root)
    return () => { ctx.revert(); mm.revert() }
  }, [])

  // connectors are measured from the real layout, so they fit every breakpoint
  useLayoutEffect(() => {
    const b = board.current!, c = core.current!
    const measure = () => {
      // layout boxes, not screen boxes: the board is tilted in 3D, getBoundingClientRect would be projected
      const box = (el: HTMLElement) => {
        let x = 0, y = 0, e: HTMLElement | null = el
        while (e && e !== b) { x += e.offsetLeft; y += e.offsetTop; e = e.offsetParent as HTMLElement | null }
        return { left: x, top: y, width: el.offsetWidth, height: el.offsetHeight, right: x + el.offsetWidth }
      }
      const br = { width: b.offsetWidth, height: b.offsetHeight }, cr = box(c)
      const cx = cr.left + cr.width / 2, cy = cr.top + cr.height / 2, r = cr.width / 2
      const paths: Record<string, string> = {}
      b.querySelectorAll<HTMLElement>('[data-mod]').forEach((el) => {
        const id = el.dataset.mod!, side = id[0], i = +id.slice(1)
        const mr = box(el)
        const x0 = side === 'l' ? mr.right : mr.left
        const y0 = mr.top + mr.height / 2
        // the core is a square package: traces land on its side pads, evenly spaced
        const ey = cy + (i - 1.5) * r * 0.42
        const x1 = side === 'l' ? cx - r : cx + r
        // route like a PCB: out horizontally, a 45° chamfer, vertical bus, 45°, in
        const s = side === 'l' ? 1 : -1
        const gap = Math.abs(x1 - x0)
        const bus = x0 + s * gap * (0.28 + (side === 'l' ? i : 3 - i) * 0.12)
        const dy = ey - y0, k = Math.min(Math.abs(dy) / 2, gap * 0.12, 14) * Math.sign(dy || 1)
        const f = (v: number) => v.toFixed(1)
        paths[id] = Math.abs(dy) < 1
          ? `M${f(x0)},${f(y0)} H${f(x1)}`
          : `M${f(x0)},${f(y0)} H${f(bus - s * Math.abs(k))} L${f(bus)},${f(y0 + k)} V${f(ey - k)} L${f(bus + s * Math.abs(k))},${f(ey)} H${f(x1)}`
      })
      setGeo({ w: br.width, h: br.height, paths })
    }
    measure()
    const ro = new ResizeObserver(measure)
    ro.observe(b)
    return () => ro.disconnect()
  }, [])

  return (
    <section ref={root} id="rail" className="relative overflow-x-clip h-[240vh] motion-reduce:h-auto motion-reduce:py-24 lg:h-[280vh]">
      <div className="sticky top-0 flex h-[100svh] flex-col justify-center pt-14 motion-reduce:static motion-reduce:h-auto lg:pt-20">
        <div className="mx-auto w-full max-w-[1200px] px-5 md:px-8">
          <div className="rl-head grid items-end gap-3 sm:gap-6 lg:grid-cols-[1fr_auto]">
            <div>
              <p className="eyebrow mb-3 lg:mb-5">{rail.eyebrow}</p>
              <h2 className="max-w-[15ch] text-[clamp(1.9rem,4.4vw,4.2rem)] font-medium leading-[0.98] tracking-[-0.045em]">{rail.title}</h2>
            </div>
            <p className="max-w-[38ch] text-[14px] leading-relaxed text-paper/60 sm:text-[15.5px]">{rail.body}</p>
          </div>

          <div className="rl-stage mt-10 [perspective:1600px] [perspective-origin:50%_20%] sm:mt-14 lg:mt-16">
          <div ref={board} className="rl-board relative [transform-style:preserve-3d]">
            <PcbBase n={n} />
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
                const start = d.match(/^M([\d.]+),([\d.]+)/)
                return (
                  <g key={side + i}>
                    {/* copper: dull until energised, then lit with a soft halo */}
                    <path d={d} fill="none" stroke={live ? '#ff7a3d' : '#3b1d12'} strokeOpacity={live ? 0.22 : 1} strokeWidth={live ? 7 : 0} strokeLinejoin="round" vectorEffect="non-scaling-stroke" style={{ transition: 'stroke 0.6s, stroke-width 0.6s', filter: 'blur(3px)' }} />
                    <path d={d} fill="none" stroke={live ? `url(#rlw${side === 'l' ? 'L' : 'R'})` : '#3b1d12'} strokeWidth={live ? 2 : 1.6} strokeLinejoin="round" vectorEffect="non-scaling-stroke" style={{ transition: 'stroke 0.6s' }} />
                    {start && <rect x={+start[1] - (side === 'l' ? 0 : 6)} y={+start[2] - 3} width="6" height="6" rx="1" fill={live ? '#ffb27a' : '#4a2a1c'} style={{ transition: 'fill 0.6s' }} />}
                    {live && [0, 1, 2].map((k) => (
                      <path key={k} d={d} pathLength={1} fill="none" stroke="#fff4ea" strokeWidth="2.6" strokeLinecap="round" vectorEffect="non-scaling-stroke"
                        style={{ strokeDasharray: '0.035 0.965', animation: `rlFlow ${2.2 + i * 0.25}s linear ${k * -0.75 - i * 0.2}s infinite`, filter: 'drop-shadow(0 0 4px #ff8a4c)' }} />
                    ))}
                  </g>
                )
              }))}
            </svg>
            <style>{`@keyframes rlFlow{from{stroke-dashoffset:1}to{stroke-dashoffset:0}}@keyframes rlSweep{to{transform:rotate(360deg)}}@keyframes rlBlip{0%{opacity:1;transform:translate(-50%,-50%) scale(1.5)}35%{opacity:.45;transform:translate(-50%,-50%) scale(1)}100%{opacity:0}}@keyframes rlRead{from{opacity:0;transform:translateY(4px)}to{opacity:1;transform:none}}`}</style>

            <div className="relative grid grid-cols-[minmax(0,1fr)_40%_minmax(0,1fr)] items-center [transform-style:preserve-3d] lg:h-[410px] lg:grid-cols-[34%_32%_34%]">
              <div className="flex flex-col gap-2 [transform-style:preserve-3d] sm:gap-3 lg:gap-3.5">
                {left.map((m, i) => <Module key={m.k} m={m} live={isLive(m.k)} side="l" i={i} />)}
              </div>

              {/* the core */}
              <div className="relative grid place-items-center">
                <div ref={core} className="relative aspect-square w-[min(260px,28vw)] lg:w-[min(280px,22vw)]" style={{ transform: `translateZ(${8 + n * 1.5}px)` }}>
                  <span aria-hidden="true" className="absolute -inset-[18%] rounded-full transition-opacity duration-700" style={{ opacity: 0.25 + n * 0.09, background: 'radial-gradient(closest-side, rgba(255,110,50,0.35), rgba(255,90,31,0.08) 60%, transparent)' }} />
                  {/* the processor package: pins on all four sides, a heat-spreader lid, the die window */}
                  {(['top', 'bottom', 'left', 'right'] as const).map((side) => (
                    <span key={side} aria-hidden="true" className="absolute" style={{
                      ...(side === 'top' ? { left: '14%', right: '14%', top: -5, height: 5 } : side === 'bottom' ? { left: '14%', right: '14%', bottom: -5, height: 5 } : side === 'left' ? { top: '14%', bottom: '14%', left: -5, width: 5 } : { top: '14%', bottom: '14%', right: -5, width: 5 }),
                      background: `repeating-linear-gradient(${side === 'top' || side === 'bottom' ? '90deg' : '0deg'}, ${n > 0 ? '#d29a6a' : '#5a463c'} 0 3px, transparent 3px 8px)`,
                    }} />
                  ))}
                  <div aria-hidden="true" className="absolute inset-0 rounded-[18px] bg-[linear-gradient(145deg,#2a1a15,#120a08_55%,#1a0f0c)] shadow-[0_2px_0_#1c110d,0_4px_0_#150c09,0_6px_0_#100907,0_30px_50px_-20px_rgba(0,0,0,0.9),inset_0_1px_0_rgba(255,255,255,0.10),inset_0_0_0_1px_rgba(255,255,255,0.06)]">
                    <span className="absolute left-3 top-2.5 hidden text-[9.5px] font-medium tracking-[0.16em] text-paper/30 sm:block">U1 · TURBO CORE</span>
                    <span className="absolute bottom-2.5 right-3 hidden h-1.5 w-1.5 rounded-full bg-paper/25 sm:block" />
                  </div>
                  <div className="absolute inset-[13%] overflow-hidden rounded-full bg-[radial-gradient(circle_at_50%_45%,#1f0b07,#090505_70%)] shadow-[inset_0_0_0_1px_rgba(255,255,255,0.08),inset_0_-30px_60px_rgba(0,0,0,0.7)]">
                    <div className="absolute inset-[-12%] transition-[filter] duration-700" style={{ filter: `brightness(${0.5 + n * 0.07})` }}>
                      {mounted && (
                        <Suspense fallback={null}>
                          <ShellSpiral progress={progress} />
                        </Suspense>
                      )}
                    </div>
                  </div>
                  {/* rim light around the core */}
                  <span aria-hidden="true" className="absolute inset-[13%] rounded-full" style={{ boxShadow: `0 0 0 1px rgba(255,170,120,${0.12 + n * 0.04}), 0 0 ${20 + n * 6}px rgba(255,90,31,${0.15 + n * 0.04})` }} />
                  <div className="absolute left-1/2 top-full mt-4 -translate-x-1/2 whitespace-nowrap text-center lg:mt-5">
                    <span className="rounded-full bg-black/60 px-3 py-1.5 text-[11px] sm:text-[12px] text-paper/80 shadow-[inset_0_0_0_1px_rgba(255,255,255,0.07)] backdrop-blur-md">
                      <span className="hidden sm:inline">Turbo core · </span><span className="tabular-nums text-paper">{n}</span>/8 connected
                    </span>
                  </div>
                </div>
              </div>

              <div className="flex flex-col gap-2 [transform-style:preserve-3d] sm:gap-3 lg:gap-3.5">
                {right.map((m, i) => <Module key={m.k} m={m} live={isLive(m.k)} side="r" i={i} />)}
              </div>
            </div>
          </div>
          </div>
        </div>
      </div>
    </section>
  )
}
