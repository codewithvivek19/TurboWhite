import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react'
import gsap from 'gsap'
import { LitCard } from '../components/ui/Lit'
import DitherSnail from '../components/ui/DitherSnail'

/**
 * STATEMENT — "Built for the moment a product becomes a habit."
 * The headline ignites word by word on scroll while a light trail draws under it.
 * Then the light hops card to card: each principle card is struck by a beam and
 * its micro-demo comes alive.
 */

const WORDS: { w: string; accent?: boolean }[] = [
  { w: 'Built' }, { w: 'for' }, { w: 'the' }, { w: 'moment' },
  { w: 'a', accent: true }, { w: 'product', accent: true },
  { w: 'becomes' }, { w: 'a' }, { w: 'habit.' },
]

function Wallet({ on }: { on: boolean }) {
  const chips = [['Casino', '#ff5a1f'], ['Markets', '#f5b14a'], ['Poker', '#c42a12']]
  return (
    <div className="relative h-[150px]">
      {chips.map(([t, c], i) => (
        <span
          key={t}
          className="absolute left-1/2 flex items-center gap-2 rounded-full border border-white/10 bg-[#170c0a] px-3 py-1.5 text-[12.5px] transition-all duration-[900ms] ease-[cubic-bezier(.22,1,.36,1)]"
          style={{
            top: on ? 54 : 6 + i * 44,
            transform: `translateX(${on ? -50 : -50 + (i - 1) * 70}%) scale(${on ? 0.6 : 1})`,
            opacity: on ? 0 : 1,
            transitionDelay: `${i * 70}ms`,
          }}
        >
          <span className="h-2 w-2 rounded-full" style={{ background: c }} />{t}
        </span>
      ))}
      <div
        className="absolute left-1/2 top-[38px] rounded-[16px] border border-[#ff5a1f]/30 bg-[linear-gradient(160deg,rgba(255,90,31,0.18),rgba(20,10,8,0.9))] px-5 py-3 text-center transition-all duration-[900ms] ease-[cubic-bezier(.22,1,.36,1)]"
        style={{ opacity: on ? 1 : 0, transform: `translateX(-50%) scale(${on ? 1 : 0.85})`, transitionDelay: on ? '260ms' : '0ms' }}
      >
        <p className="text-[11px] text-paper/50">One balance</p>
        <p className="text-[26px] font-medium tracking-[-0.04em] tabular-nums">$2,481.20</p>
      </div>
    </div>
  )
}

const BRANDS = [
  { n: 'Nova Casino', d: 'play.novacasino.com', c: '#ff5a1f' },
  { n: 'Pulse Markets', d: 'pulse.markets', c: '#f5b14a' },
  { n: 'Kite Sports', d: 'kitesports.io', c: '#c42a12' },
]
function Surface({ on }: { on: boolean }) {
  const [i, setI] = useState(0)
  useEffect(() => {
    if (!on) return
    const id = setInterval(() => setI((v) => (v + 1) % BRANDS.length), 1500)
    return () => clearInterval(id)
  }, [on])
  const b = BRANDS[i]
  return (
    <div className="flex h-[150px] items-center justify-center">
      <div className="w-[210px] overflow-hidden rounded-[14px] border border-white/10 bg-[#120908]">
        <div className="flex items-center gap-1.5 border-b border-white/[0.06] px-3 py-2">
          {[0, 1, 2].map((k) => <span key={k} className="h-1.5 w-1.5 rounded-full bg-white/15" />)}
          <span className="ml-2 truncate text-[10.5px] text-paper/45">{b.d}</span>
        </div>
        <div className="p-3">
          <div className="flex items-center gap-2">
            <span className="grid h-6 w-6 place-items-center rounded-[6px] text-[11px] font-semibold text-[#160806] transition-colors duration-700" style={{ background: b.c }}>{b.n[0]}</span>
            <span className="text-[13px] font-medium tracking-[-0.02em]">{b.n}</span>
          </div>
          <div className="mt-2.5 h-10 rounded-[8px] transition-all duration-700" style={{ background: `linear-gradient(120deg, ${b.c}, #160806 90%)` }} />
          <div className="mt-2 grid grid-cols-3 gap-1">
            {[0, 1, 2].map((k) => <span key={k} className="h-5 rounded-[5px] transition-colors duration-700" style={{ background: k === 1 ? `${b.c}55` : 'rgba(255,255,255,0.05)' }} />)}
          </div>
        </div>
      </div>
    </div>
  )
}

function Control({ on }: { on: boolean }) {
  return (
    <div className="flex h-[150px] items-center justify-center">
      <div className="w-[236px] rounded-[14px] border border-white/10 bg-[#120908] p-3.5">
        <p className="text-[11px] text-[#ffab85]">Turbo MCP · drafted</p>
        <p className="mt-1 text-[12.5px] leading-snug text-paper/85">Reload for 1,284 EU poker regulars</p>
        <div className="mt-3 flex items-center justify-between">
          <span className="text-[11.5px] text-paper/50">{on ? 'Approved by you' : 'Waiting for you'}</span>
          <span className={`relative h-6 w-11 rounded-full transition-colors duration-500 ${on ? 'bg-turbo' : 'bg-white/15'}`}>
            <span className={`absolute top-0.5 h-5 w-5 rounded-full bg-paper shadow transition-all duration-500 ease-[cubic-bezier(.22,1,.36,1)] ${on ? 'left-[22px]' : 'left-0.5'}`} />
          </span>
        </div>
      </div>
    </div>
  )
}

/**
 * Real-world card lighting (no light strips):
 *  key     a soft key light from upper-left, always present, warmer when live
 *  display the demo glows like a backlit screen when the card goes live
 *  glass   a reflection glides across the glass as you scroll (driven by --sheen)
 *  bounce  warm light pools on the floor under the card
 */
function CardLight({ on, delay = 0 }: { on: boolean; delay?: number }) {
  const t = (ms: number) => ({ transition: `opacity ${ms}ms ease ${on ? delay : 0}s` })
  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-0 z-0 rounded-[inherit]">
      <span className="absolute inset-0 rounded-[inherit]" style={{ background: 'radial-gradient(120% 75% at 12% -18%, rgba(255,214,186,0.11), transparent 62%)' }} />
      <span className="absolute inset-0 rounded-[inherit]" style={{ ...t(1200), opacity: on ? 1 : 0, background: 'radial-gradient(120% 75% at 12% -18%, rgba(255,170,120,0.12), transparent 62%)' }} />
      <span className="absolute inset-x-[10%] top-[14%] h-[46%] rounded-[50%] blur-[30px]" style={{ ...t(1400), opacity: on ? 1 : 0, background: 'radial-gradient(closest-side, rgba(255,110,50,0.30), rgba(255,90,31,0.08) 60%, transparent)' }} />
      <span className="absolute inset-0 rounded-[inherit] [background-size:260%_100%]" style={{ backgroundImage: 'linear-gradient(112deg, transparent 42%, rgba(255,240,228,0.055) 49%, rgba(255,240,228,0.02) 53%, transparent 60%)', backgroundPosition: 'var(--sheen, 120%) 0' }} />
      <span className="absolute inset-0 rounded-[inherit] shadow-[inset_0_1px_0_rgba(255,255,255,0.07),inset_0_-30px_40px_-30px_rgba(0,0,0,0.6)]" />
    </div>
  )
}

const PRINCIPLES = [
  { n: '01', t: 'One wallet', d: 'Every vertical shares the same verified player identity and balance.', V: Wallet },
  { n: '02', t: 'Your surface', d: 'Lobby, cashier, receipts, domain. Turbo stays behind the brand.', V: Surface },
  { n: '03', t: 'Human control', d: 'Agents can prepare the move. Your team decides when it happens.', V: Control },
]

export default function Statement() {
  const root = useRef<HTMLElement>(null)
  const [lit, setLit] = useState(-1)
  const snailTrigger = useCallback(() => root.current, [])

  useLayoutEffect(() => {
    const ctx = gsap.context(() => {
      gsap.timeline({ scrollTrigger: { trigger: '.st-head', start: 'top 80%', end: 'bottom 40%', scrub: 0.8 } })
        .fromTo('.st-w', { opacity: 0.14, filter: 'blur(3px)' }, { opacity: 1, filter: 'blur(0px)', stagger: 0.08, ease: 'none' }, 0)
        .fromTo('.st-trail', { scaleX: 0 }, { scaleX: 1, ease: 'none' }, 0)
      gsap.from('.st-sub', { y: 24, opacity: 0, duration: 1.1, ease: 'expo.out', scrollTrigger: { trigger: '.st-sub', start: 'top 88%' } })
      PRINCIPLES.forEach((_, i) => {
        gsap.timeline({
          scrollTrigger: { trigger: '.st-cards', start: `top ${76 - i * 12}%`, onEnter: () => setLit((v) => Math.max(v, i)), onLeaveBack: () => setLit(i - 1) },
        })
      })
      gsap.fromTo('.st-cards', { '--sheen': '130%' }, { '--sheen': '-30%', ease: 'none', scrollTrigger: { trigger: '.st-cards', start: 'top bottom', end: 'bottom top', scrub: true } })
      gsap.from('.st-card', { y: 60, opacity: 0, duration: 1.2, stagger: 0.12, ease: 'expo.out', scrollTrigger: { trigger: '.st-cards', start: 'top 92%' } })
    }, root)
    return () => ctx.revert()
  }, [])

  return (
    <section ref={root} className="relative overflow-hidden py-32 md:py-44">
      <div className="mx-auto max-w-[1300px] px-5 md:px-8">
        <div className="grid gap-10 lg:grid-cols-[0.7fr_1.3fr]">
          <div>
            <p className="eyebrow">The statement</p>
            {/* the mascot assembles from light as you read, then pours down into the cards */}
            <DitherSnail trigger={snailTrigger} className="mt-8 h-[200px] w-full max-w-[340px] sm:h-[240px] lg:mt-16 lg:h-[300px]" />
          </div>
          <div className="st-head">
            <h2 className="max-w-[15ch] text-[clamp(2.6rem,5.8vw,6rem)] font-medium leading-[0.95] tracking-[-0.05em]">
              {WORDS.map(({ w, accent }, i) => (
                <span key={i} className={`st-w inline-block ${accent ? 'serif-i font-normal text-[#ff9b6a] [text-shadow:0_0_40px_rgba(255,90,31,0.4)]' : ''}`}>
                  {w}&nbsp;
                </span>
              ))}
            </h2>
            <div className="relative mt-10 h-px w-full max-w-[760px] bg-white/[0.06]">
              <div className="st-trail absolute inset-0 origin-left bg-[linear-gradient(90deg,transparent,rgba(255,90,31,0.6)_60%,#fff1e2)]">
                <span className="absolute -right-1 -top-[5px] h-[11px] w-[11px] rounded-full bg-[#fff6ec] shadow-[0_0_16px_4px_rgba(255,140,80,0.9)]" />
              </div>
            </div>
            <p className="st-sub mt-8 max-w-[40rem] text-[17px] leading-[1.6] text-paper/62">
              Turbo is the machinery behind the experience: the rails, the rules and the operator tools that let a real-money product feel unmistakably like its own world.
            </p>
          </div>
        </div>

        <div className="st-cards mt-24 grid gap-4 md:mt-32 md:grid-cols-3">
          {PRINCIPLES.map(({ n, t, d, V }, i) => {
            const on = lit >= i
            return (
              <div key={n} className="st-card relative">
                {/* warm bounce on the floor beneath the card */}
                <span aria-hidden="true" className="pointer-events-none absolute -bottom-10 left-[12%] h-20 w-[76%] rounded-[50%] blur-[26px] transition-opacity duration-[1400ms]" style={{ opacity: on ? 1 : 0, background: 'radial-gradient(closest-side, rgba(255,110,50,0.22), transparent)' }} />
                <LitCard className="h-full">
                  <CardLight on={on} delay={i * 0.12} />
                  <div className="relative z-10 p-6 md:p-7">
                    <div className="flex items-center justify-between text-[12px]">
                      <span className="font-medium text-turbo">{n}</span>
                      <span className={`flex items-center gap-1.5 transition-colors duration-500 ${on ? 'text-[#9ce6bb]' : 'text-paper/30'}`}>
                        <span className={`h-1.5 w-1.5 rounded-full ${on ? 'bg-[#5fd394] shadow-[0_0_8px_#5fd394]' : 'bg-white/20'}`} />{on ? 'Live' : 'Idle'}
                      </span>
                    </div>
                    <div className="my-6"><V on={on} /></div>
                    <h3 className="text-[26px] font-medium tracking-[-0.035em]">{t}</h3>
                    <p className="mt-2 max-w-[30ch] text-[14.5px] leading-relaxed text-paper/55">{d}</p>
                  </div>
                </LitCard>
              </div>
            )
          })}
        </div>
      </div>
    </section>
  )
}
