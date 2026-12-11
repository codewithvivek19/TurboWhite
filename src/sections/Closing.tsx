import { lazy, Suspense, useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import gsap from 'gsap'
import { cta, faq, footer } from '../content'
import RefractionWave from '../components/webgl/RefractionWave'
import Button from '../components/ui/Button'
import { SplitReveal } from '../components/ui/Reveal'
import { Logo } from './Nav'

const ChipScene = lazy(() => import('../components/webgl/ChipScene'))
import { EdgeLight } from '../components/ui/Lit'

export function Faq() {
  const [open, setOpen] = useState<number | null>(0)
  return (
    <section id="faq" className="relative py-28 md:py-36">
      <div className="mx-auto grid max-w-[1300px] grid-cols-1 gap-12 px-5 md:px-8 lg:grid-cols-[0.8fr_1.2fr]">
        <div className="lg:sticky lg:top-28 lg:self-start">
          <p className="eyebrow mb-5">FAQ</p>
          <SplitReveal text="Questions operators ask" className="max-w-[12ch] text-[clamp(2.2rem,4.4vw,4rem)] font-medium leading-[0.98] tracking-[-0.045em]" />
          <p className="mt-6 max-w-[34ch] text-[15px] leading-relaxed text-paper/55">Still curious? The team behind the platform answers within a working day.</p>
        </div>
        <div className="flex flex-col gap-2">
          {faq.map((f, i) => {
            const isOpen = open === i
            return (
              <div key={f.q} className={`relative overflow-hidden rounded-[20px] border transition-colors duration-500 ${isOpen ? 'border-white/[0.1] bg-[linear-gradient(180deg,#160b09,#0d0706)]' : 'border-white/[0.05] bg-transparent hover:border-white/[0.09]'}`}>
                {isOpen && <EdgeLight at={18} />}
                <span className={`absolute left-0 top-5 h-8 w-[2px] rounded-full bg-[linear-gradient(180deg,#fff1e2,#ff5a1f)] shadow-[0_0_14px_#ff5a1f] transition-opacity duration-500 ${isOpen ? 'opacity-100' : 'opacity-0'}`} />
                <button onClick={() => setOpen(isOpen ? null : i)} aria-expanded={isOpen} className="flex w-full items-center justify-between gap-6 px-6 py-5 text-left text-[17.5px] font-medium tracking-[-0.02em]">
                  {f.q}
                  <span className={`grid h-9 w-9 shrink-0 place-items-center rounded-full border transition duration-500 ${isOpen ? 'rotate-45 border-turbo bg-turbo text-void shadow-[0_0_20px_rgba(255,90,31,0.5)]' : 'border-white/15'}`}>+</span>
                </button>
                <AnimatePresence initial={false}>
                  {isOpen && (
                    <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }} className="overflow-hidden">
                      <p className="max-w-[60ch] px-6 pb-6 text-[15.5px] leading-relaxed text-paper/60">{f.a}</p>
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

export function Cta() {
  const root = useRef<HTMLElement>(null)
  const spin = useRef(1)
  const [mounted, setMounted] = useState(false)
  const [showMotion, setShowMotion] = useState(false)
  const [sceneReady, setSceneReady] = useState(false)
  const onSceneReady = useCallback(() => setSceneReady(true), [])
  useEffect(() => {
    const io = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) return
      setMounted(true)
      io.disconnect()
    }, { rootMargin: '500px' })
    io.observe(root.current!)
    return () => io.disconnect()
  }, [])
  useEffect(() => {
    const query = window.matchMedia('(min-width: 1024px) and (pointer: fine) and (prefers-reduced-motion: no-preference)')
    const sync = () => {
      setShowMotion(query.matches)
      if (!query.matches) setSceneReady(false)
    }
    sync()
    query.addEventListener('change', sync)
    return () => query.removeEventListener('change', sync)
  }, [])
  useLayoutEffect(() => {
    const mm = gsap.matchMedia(root)
    mm.add('(prefers-reduced-motion: no-preference)', () => {
      gsap.fromTo('.cta-stage', { y: 100, opacity: 0, scale: 0.92 }, { y: 0, opacity: 1, scale: 1, ease: 'none', scrollTrigger: { trigger: root.current, start: 'top bottom', end: 'center 60%', scrub: 1 } })
    })
    return () => mm.revert()
  }, [])
  const rev = (fast: boolean) => gsap.to(spin, { current: fast ? 5 : 1, duration: 0.7, ease: 'power2.out' })

  return (
    <section ref={root} id="cta" className="relative overflow-hidden py-28 md:py-40">
      <div className="relative mx-auto grid max-w-[1300px] items-center gap-6 px-5 md:px-8 lg:grid-cols-[1fr_1.05fr] lg:gap-10">
        <div className="relative z-10">
          <p className="eyebrow mb-6">Start here</p>
          <SplitReveal text={cta.title} className="max-w-[12ch] text-[clamp(2.8rem,6vw,6rem)] font-medium leading-[0.95] tracking-[-0.05em]" />
          <p className="mt-6 max-w-[40ch] text-[17px] leading-relaxed text-paper/65">{cta.body}</p>
          <div className="mt-10 flex flex-wrap gap-3" onMouseEnter={() => rev(true)} onMouseLeave={() => rev(false)}>
            <Button variant="glow">{cta.primary}</Button>
            <Button variant="ghost">{cta.secondary}</Button>
          </div>
        </div>

        <div aria-hidden="true" className="cta-stage relative mx-auto aspect-square w-full max-w-[640px]" onMouseEnter={() => rev(true)} onMouseLeave={() => rev(false)}>
          <div className="absolute inset-0 overflow-hidden [mask-image:radial-gradient(closest-side,#000_78%,transparent_100%)]">
            <img src="/graphics/cta-house-still.webp" alt="" width={1680} height={1680} loading="lazy" decoding="async" className="absolute inset-0 h-full w-full object-contain" />
            {mounted && showMotion && (
              <div className={`absolute inset-0 transition-opacity duration-500 ${sceneReady ? 'opacity-100' : 'opacity-0'}`}>
                <Suspense fallback={null}>
                  <ChipScene spin={spin} onReady={onSceneReady} />
                </Suspense>
              </div>
            )}
          </div>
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
          className="absolute inset-0 animate-[logoSweep_7s_linear_infinite] opacity-90"
          style={{ ...maskStyle, backgroundImage: 'linear-gradient(100deg, rgba(255,90,31,0.12) 0%, rgba(255,90,31,0.12) 40%, rgba(255,214,180,0.9) 50%, rgba(255,90,31,0.12) 60%, rgba(255,90,31,0.12) 100%)', backgroundSize: '300% 100%' }}
        />
      </div>
      <div className="absolute inset-x-0 bottom-0 h-1/2 bg-gradient-to-t from-[#070404] to-transparent" />
      <style>{`@keyframes logoSweep{from{background-position:120% 0}to{background-position:-120% 0}}`}</style>
    </div>
  )
}

export function Footer() {
  return (
    <footer className="relative overflow-hidden border-t border-white/[0.06] bg-void/70 pt-16 backdrop-blur-xl md:pt-20">
      <div className="mx-auto max-w-[1300px] px-5 md:px-8">
        <div className="grid grid-cols-2 gap-x-6 gap-y-10 sm:grid-cols-3 lg:grid-cols-[1.4fr_repeat(5,1fr)] lg:gap-10">
          <div className="col-span-2 flex flex-wrap items-center justify-between gap-4 sm:col-span-3 lg:col-span-1 lg:block">
            <Logo className="h-12" />
            <a href="#top" className="mt-6 inline-flex items-center gap-2 rounded-full border border-white/10 px-3 py-1.5 text-[12px] text-paper/70">
              <span className="live-dot" /> {footer.status}
            </a>
          </div>
          {Object.entries(footer.cols).map(([h, items]) => (
            <div key={h}>
              <p className="eyebrow mb-4">{h}</p>
              <ul className="space-y-2.5">
                {items.map((i) => (
                  <li key={i}><a href="#top" className="text-[13.5px] text-paper/65 transition hover:text-paper">{i}{i === 'Pack ripping' && <span className="ml-1.5 rounded bg-turbo/20 px-1.5 py-0.5 text-[9px] text-turbo">NEW</span>}</a></li>
                ))}
              </ul>
            </div>
          ))}
        </div>
        <div className="mt-12 flex flex-col justify-between gap-4 border-t md:mt-16 md:flex-row md:items-center border-white/[0.06] py-6 text-[12.5px] text-paper/50 md:flex-row">
          <span>{footer.copy} · Play responsibly. 18+ / 21+ where applicable.</span>
          <div className="flex gap-5">{footer.socials.map((s) => <a key={s} href="#top" className="hover:text-paper">{s}</a>)}</div>
        </div>
      </div>
      {/* a refracted light wave rolls under the wordmark */}
      <RefractionWave className="absolute inset-x-0 bottom-0 h-[min(420px,60vw)] w-full mix-blend-screen" />
      <div className="relative"><SpeedLogo /></div>
    </footer>
  )
}
