import { useLayoutEffect, useRef, useState } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import gsap from 'gsap'
import { contactHref, cta, faq, footer } from '../content'
import RefractionWave from '../components/webgl/RefractionWave'
import Btn from '../components/ui/Btn'
import { Link } from 'react-router-dom'
import { products } from '../products'
import { Logo } from './Nav'

import HouseRules from '../components/ui/HouseRules'

export function Faq({ items = faq, title = 'Questions operators ask' }: { items?: { q: string; a: string }[]; title?: string }) {
  const [open, setOpen] = useState<number | null>(0)
  return (
    <section id="faq" className="py-24 md:py-32">
      <div className="wrap grid grid-cols-1 gap-10 lg:grid-cols-[0.8fr_1.2fr] lg:gap-16">
        <div>
          <h2 className="h-section max-w-[12ch]">{title}</h2>
          <p className="body-copy mt-5 max-w-[34ch]">Still have a question? The team behind the platform answers within one working day.</p>
        </div>
        <div className="border-t border-line">
          {items.map((f, i) => {
            const isOpen = open === i
            return (
              <div key={f.q} className="border-b border-line">
                <button onClick={() => setOpen(isOpen ? null : i)} aria-expanded={isOpen} className="flex w-full items-center justify-between gap-6 py-6 text-left text-[clamp(1.1rem,1.5vw,1.3rem)] font-medium tracking-[-0.02em] text-coal">
                  {f.q}
                  <span aria-hidden="true" className={`relative grid h-9 w-9 shrink-0 place-items-center rounded-full transition-colors duration-300 ${isOpen ? 'bg-brand' : 'bg-sand'}`}>
                    <span className="absolute h-[1.5px] w-3.5 bg-coal" />
                    <span className={`absolute h-3.5 w-[1.5px] bg-coal transition-transform duration-300 ${isOpen ? 'scale-y-0' : ''}`} />
                  </span>
                </button>
                <AnimatePresence initial={false}>
                  {isOpen && (
                    <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }} className="overflow-hidden">
                      <p className="body-copy max-w-[62ch] pb-7">{f.a}</p>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            )
          })}
        </div>
      </div>
    </section>
  )
}

export function Cta({ title = cta.title, body = cta.body }: { title?: string; body?: string }) {
  return (
    <section id="cta" className="py-24 md:py-32">
      <div className="wrap">
        <div className="grid items-center gap-10 rounded-[24px] bg-sand px-6 py-12 md:px-12 md:py-16 lg:grid-cols-[1fr_1.05fr] lg:pb-20 lg:gap-12">
          <div>
            <h2 className="h-section max-w-[13ch]">{title}</h2>
            <p className="lead mt-5 max-w-[40ch]">{body}</p>
            <div className="mt-9 flex flex-wrap gap-3">
              <Btn to={contactHref} size="lg">{cta.primary}</Btn>
              <Btn to="/#platform" variant="line" size="lg" arrow={false}>{cta.secondary}</Btn>
            </div>
          </div>
          <HouseRules className="cta-stage" />
        </div>
      </div>
    </section>
  )
}

/** The wordmark at turbo speed: it rockets in, smears, brakes, and dashes again now and then. */
function SpeedLogo() {
  const root = useRef<HTMLDivElement>(null)
  const dash = useRef<() => void>(() => {})
  useLayoutEffect(() => {
    const ctx = gsap.context(() => {
      const trails = gsap.utils.toArray<HTMLElement>('.sl-trail')
      const lines = gsap.utils.toArray<HTMLElement>('.sl-line')
      gsap.set('.sl-main', { x: '-120vw', skewX: -30, scaleX: 1.5 })
      gsap.set(trails, { opacity: 0 })
      const streak = () => gsap.fromTo(lines, { xPercent: 120, opacity: 0 }, { xPercent: -160, opacity: (i: number) => 0.35 + (i % 3) * 0.2, duration: 0.7, stagger: 0.03, ease: 'power2.in', onComplete: () => { gsap.set(lines, { opacity: 0 }) } })
      const enter = gsap.timeline({ paused: true })
        .add(streak(), 0)
        .to('.sl-main', { x: 0, skewX: 0, scaleX: 1, duration: 1.05, ease: 'expo.out' }, 0.05)
        .fromTo(trails, { x: (i: number) => `${-18 - i * 14}vw`, opacity: (i: number) => 0.5 - i * 0.1 }, { x: 0, opacity: 0, duration: 1.2, stagger: 0.05, ease: 'expo.out' }, 0.05)
        .fromTo('.sl-main', { skewX: 0 }, { skewX: 6, duration: 0.12, yoyo: true, repeat: 1, ease: 'power2.out' }, 0.75) // brake wobble
      dash.current = () => {
        gsap.timeline()
          .add(streak(), 0)
          .to('.sl-main', { x: 26, skewX: -14, duration: 0.16, ease: 'power3.in' }, 0)
          .to('.sl-main', { x: 0, skewX: 0, duration: 0.7, ease: 'elastic.out(1, 0.45)' }, 0.16)
          .fromTo(trails, { x: (i: number) => `${-3 - i * 3}vw`, opacity: (i: number) => 0.4 - i * 0.08 }, { x: 0, opacity: 0, duration: 0.6, stagger: 0.03, ease: 'expo.out' }, 0.02)
      }
      let id: ReturnType<typeof setInterval> | undefined
      gsap.timeline({ scrollTrigger: { trigger: root.current, start: 'top 95%', once: true, onEnter: () => { enter.play(); id = setInterval(() => dash.current(), 6500) } } })
      return () => id && clearInterval(id)
    }, root)
    return () => ctx.revert()
  }, [])
  const maskStyle = { WebkitMaskImage: 'url(/turbo-logo-light.png)', maskImage: 'url(/turbo-logo-light.png)', WebkitMaskSize: '100% auto', maskSize: '100% auto', WebkitMaskRepeat: 'no-repeat', maskRepeat: 'no-repeat', WebkitMaskPosition: 'top', maskPosition: 'top' } as React.CSSProperties
  return (
    <div ref={root} aria-hidden="true" onMouseEnter={() => dash.current()} className="relative mx-auto mt-6 w-[min(1300px,94vw)] overflow-hidden" style={{ aspectRatio: '1207 / 300' }}>
      {/* speed lines */}
      {Array.from({ length: 9 }).map((_, i) => (
        <span key={i} className="sl-line pointer-events-none absolute left-0 h-[2px] w-[60%] rounded-full bg-[linear-gradient(90deg,transparent,rgba(255,170,110,0.9),transparent)] opacity-0" style={{ top: `${12 + i * 9}%` }} />
      ))}
      {/* ghost trails */}
      {[0, 1, 2, 3].map((i) => (
        <div key={i} className="sl-trail absolute inset-0 bg-turbo" style={{ ...maskStyle, filter: `blur(${2 + i * 2}px)` }} />
      ))}
      {/* the wordmark, lit by a sweeping light */}
      <div className="sl-main absolute inset-0 origin-left">
        <div
          className="absolute inset-0 opacity-0"
          style={{ ...maskStyle, backgroundImage: 'linear-gradient(100deg, rgba(255,90,31,0.12) 0%, rgba(255,90,31,0.12) 40%, rgba(255,214,180,0.9) 50%, rgba(255,90,31,0.12) 60%, rgba(255,90,31,0.12) 100%)', backgroundSize: '300% 100%' }}
        />
      </div>
      <div className="absolute inset-x-0 bottom-0 h-[18%] bg-gradient-to-t from-night to-transparent" />
      <style>{`@keyframes logoSweep{from{background-position:120% 0}to{background-position:-120% 0}}`}</style>
    </div>
  )
}

const FOOT: Record<string, { t: string; to: string }[]> = {
  Products: products.map((p) => ({ t: p.name, to: `/products/${p.slug}` })),
  Platform: [
    { t: 'How it works', to: '/#platform' },
    { t: 'Infrastructure', to: '/#infrastructure' },
    { t: 'Turbo MCP', to: '/mcp' },
    { t: 'FAQ', to: '/#faq' },
  ],
  Company: [
    { t: 'Book a call', to: '/#cta' },
    { t: 'Responsible gaming', to: '/#faq' },
  ],
}

export function Footer() {
  return (
    <footer className="relative overflow-hidden bg-night pt-16 text-bone md:pt-20">
      <div className="wrap">
        <div className="grid grid-cols-2 gap-x-6 gap-y-10 md:grid-cols-[1.6fr_1fr_1fr_1fr] lg:gap-12">
          <div className="col-span-2 md:col-span-1">
            <Logo dark={false} className="h-11" />
            <p className="mt-5 max-w-[30ch] text-[16px] leading-relaxed text-bone/70">The real-money platform behind your brand: products, payments, compliance and operations in one place.</p>
          </div>
          {Object.entries(FOOT).map(([h, items]) => (
            <div key={h}>
              <p className="mb-4 text-[14px] font-medium text-bone/55">{h}</p>
              <ul className="space-y-3">
                {items.map((i) => (
                  <li key={i.t}><Link to={i.to} className="text-[15.5px] text-bone/85 transition-colors hover:text-white">{i.t}</Link></li>
                ))}
              </ul>
            </div>
          ))}
        </div>
        <div className="mt-14 flex flex-col justify-between gap-3 border-t border-white/10 py-6 text-[14px] text-bone/60 md:flex-row md:items-center">
          <span>{footer.copy}. Play responsibly. 18+ / 21+ where applicable.</span>
          <span className="flex items-center gap-2"><span className="h-2 w-2 rounded-full bg-[#5fd394]" /> {footer.status}</span>
        </div>
      </div>
      {/* the light rises behind the wordmark: the letters cut shafts out of it and catch its rim */}
      <div className="relative">
        <RefractionWave className="absolute inset-x-0 bottom-0 top-[-70%] mix-blend-screen" />
        <SpeedLogo />
      </div>
    </footer>
  )
}
