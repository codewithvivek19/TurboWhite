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

const ROW = 92 // module row height (board units, px)
const BOARD_H = ROW * 4 + 3 * 14 // 4 rows + gaps

/** The generated brand icon when present; until then a quiet glyph in a dark well. */
function BrandIcon({ k, Icon, live }: { k: string; Icon: LucideIcon; live: boolean }) {
  const [ok, setOk] = useState(true)
  return (
    <span className="relative grid h-12 w-12 shrink-0 place-items-center">
      {ok ? (
        <img src={iconSrc(k)} alt="" onError={() => setOk(false)} className={`h-12 w-12 object-contain transition-[filter] duration-700 ${live ? '' : 'grayscale-[0.7] brightness-50'}`} />
      ) : (
        <span className={`grid h-11 w-11 place-items-center rounded-full bg-[#140b09] shadow-[inset_0_1px_0_rgba(255,255,255,0.06),inset_0_0_0_1px_rgba(255,255,255,0.04)] transition-colors duration-700 ${live ? 'text-[#ffcfae]' : 'text-paper/30'}`}>
          <Icon size={18} strokeWidth={1.4} />
        </span>
      )}
    </span>
  )
}

function Module({ m, live }: { m: Mod; live: boolean }) {
  const { Icon } = m
  return (
    <div className={`relative flex h-[92px] items-center gap-3.5 rounded-[18px] px-4 transition-[background,box-shadow] duration-700 ${live ? 'bg-[linear-gradient(180deg,#1a0d0a,#100907)] shadow-[0_20px_40px_-24px_rgba(255,90,31,0.45),inset_0_1px_0_rgba(255,255,255,0.07),inset_0_0_0_1px_rgba(255,140,80,0.16)]' : 'bg-[#0e0807] shadow-[inset_0_0_0_1px_rgba(255,255,255,0.05)]'}`}>
      <BrandIcon k={m.k} Icon={Icon} live={live} />
      <div className="min-w-0 flex-1">
        <p className="text-[15px] font-medium leading-tight tracking-[-0.02em]">{m.k}</p>
        <p className="mt-0.5 truncate text-[12.5px] text-paper/50">{m.spec}</p>
      </div>
      <span className={`hidden shrink-0 items-center gap-1.5 text-[11.5px] transition-colors duration-500 sm:flex ${live ? 'text-[#9ce6bb]' : 'text-paper/35'}`}>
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
    mm.add('(min-width: 1024px)', () => {
      const st = ScrollTrigger.create({
        trigger: root.current, start: 'top top', end: 'bottom bottom',
        onUpdate: (s) => {
          progress.current = s.progress
          setN(Math.max(0, Math.min(8, Math.floor((s.progress - 0.08) / 0.09) + 1)))
        },
      })
      return () => st.kill()
    })
    mm.add('(max-width: 1023px)', () => {
      const st = ScrollTrigger.create({
        trigger: root.current, start: 'top 70%', end: 'bottom 60%',
        onUpdate: (s) => { progress.current = s.progress; setN(Math.min(8, Math.floor(s.progress * 10))) },
      })
      return () => st.kill()
    })
    const ctx = gsap.context(() => {
      gsap.from('.rl-head > *', { y: 30, opacity: 0, duration: 1.2, stagger: 0.08, ease: 'expo.out', scrollTrigger: { trigger: root.current, start: 'top 70%' } })
      gsap.from('.rl-board', { y: 60, opacity: 0, duration: 1.3, ease: 'expo.out', scrollTrigger: { trigger: root.current, start: 'top 55%' } })
    }, root)
    return () => { ctx.revert(); mm.revert() }
  }, [])

  // connectors in board space: 1000 × BOARD_H. modules end at x=340 / start at x=660; core centre (500, mid)
  const rowY = (i: number) => i * (ROW + 14) + ROW / 2
  const cy = BOARD_H / 2
  const wire = (side: 'l' | 'r', i: number) => {
    const y = rowY(i)
    const x0 = side === 'l' ? 340 : 660
    const x1 = side === 'l' ? 392 : 608 // core rim
    const ey = cy + (i - 1.5) * 34
    const mx = side === 'l' ? 372 : 628
    return `M${x0},${y} C${mx},${y} ${mx},${ey} ${x1},${ey}`
  }

  return (
    <section ref={root} id="rail" className="relative py-24 lg:h-[280vh] lg:py-0">
      <div className="lg:sticky lg:top-0 lg:flex lg:h-screen lg:flex-col lg:justify-center">
        <div className="mx-auto w-full max-w-[1200px] px-5 md:px-8">
          <div className="rl-head grid items-end gap-6 lg:grid-cols-[1fr_auto]">
            <div>
              <p className="eyebrow mb-5">{rail.eyebrow}</p>
              <h2 className="max-w-[15ch] text-[clamp(2.2rem,4.4vw,4.2rem)] font-medium leading-[0.98] tracking-[-0.045em]">{rail.title}</h2>
            </div>
            <p className="max-w-[38ch] text-[15.5px] leading-relaxed text-paper/60">{rail.body}</p>
          </div>

          <div className="rl-board relative mt-12 lg:mt-14">
            {/* connectors (desktop) */}
            <svg viewBox={`0 0 1000 ${BOARD_H}`} preserveAspectRatio="none" className="pointer-events-none absolute inset-0 hidden h-full w-full lg:block" aria-hidden="true">
              <defs>
                <linearGradient id="rlwL" x1="0" x2="1"><stop offset="0" stopColor="#ff5a1f" stopOpacity="0.25" /><stop offset="1" stopColor="#ffb27a" stopOpacity="0.85" /></linearGradient>
                <linearGradient id="rlwR" x1="1" x2="0"><stop offset="0" stopColor="#ff5a1f" stopOpacity="0.25" /><stop offset="1" stopColor="#ffb27a" stopOpacity="0.85" /></linearGradient>
              </defs>
              {(['l', 'r'] as const).flatMap((side) => (side === 'l' ? left : right).map((m, i) => {
                const live = isLive(m.k)
                return (
                  <g key={side + i}>
                    <path d={wire(side, i)} fill="none" stroke={live ? `url(#rlw${side === 'l' ? 'L' : 'R'})` : 'rgba(255,255,255,0.07)'} strokeWidth={live ? 1.6 : 1} vectorEffect="non-scaling-stroke" style={{ transition: 'stroke 0.6s' }} />
                    {live && (
                      <path d={wire(side, i)} pathLength={1} fill="none" stroke="#fff4ea" strokeWidth="2.6" strokeLinecap="round" vectorEffect="non-scaling-stroke"
                        style={{ strokeDasharray: '0.06 0.94', animation: `rlFlow ${1.8 + i * 0.3}s linear ${i * 0.25}s infinite${side === 'r' ? ' reverse' : ''}`, filter: 'drop-shadow(0 0 4px #ff8a4c)' }} />
                    )}
                  </g>
                )
              }))}
            </svg>
            <style>{`@keyframes rlFlow{from{stroke-dashoffset:1}to{stroke-dashoffset:0}}`}</style>

            <div className="relative grid grid-cols-1 gap-3.5 lg:h-[410px] lg:grid-cols-[34%_32%_34%] lg:gap-0">
              <div className="flex flex-col gap-3.5">
                <p className="text-[12px] font-medium text-paper/45 lg:hidden">Payment rails</p>
                {left.map((m) => <Module key={m.k} m={m} live={isLive(m.k)} />)}
              </div>

              {/* the core */}
              <div className="relative order-first grid place-items-center py-6 lg:order-none lg:py-0">
                <div className="relative aspect-square w-[min(300px,70vw)] lg:w-[min(300px,24vw)]">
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
                  <div className="absolute inset-x-0 -bottom-9 text-center">
                    <span className="rounded-full bg-black/60 px-3 py-1.5 text-[12px] text-paper/80 shadow-[inset_0_0_0_1px_rgba(255,255,255,0.07)] backdrop-blur-md">
                      Turbo core · <span className="tabular-nums text-paper">{n}</span>/8 connected
                    </span>
                  </div>
                </div>
              </div>

              <div className="flex flex-col gap-3.5">
                <p className="mt-4 text-[12px] font-medium text-paper/45 lg:hidden">Control layer</p>
                {right.map((m) => <Module key={m.k} m={m} live={isLive(m.k)} />)}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
