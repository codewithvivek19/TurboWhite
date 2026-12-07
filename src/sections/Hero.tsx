import { useLayoutEffect, useRef } from 'react'
import gsap from 'gsap'
import { hero } from '../content'
import Button from '../components/ui/Button'

export default function Hero() {
  const root = useRef<HTMLElement>(null)

  useLayoutEffect(() => {
    const ctx = gsap.context(() => {
      gsap.timeline({ defaults: { ease: 'expo.out' }, delay: 1.6 })
        .from('.h-eyebrow', { y: 18, opacity: 0, duration: 0.9 }, 0)
        .from('.h-line > span', { yPercent: 110, duration: 1.15, stagger: 0.08 }, 0.08)
        .from('.h-sub, .h-cta, .h-meta', { y: 18, opacity: 0, duration: 0.9, stagger: 0.08 }, 0.45)
        .from('.hero-art', { y: 80, opacity: 0, rotate: 1.5, duration: 1.4 }, 0.15)

      gsap.to('.hero-art', {
        yPercent: -7,
        rotate: -1.2,
        ease: 'none',
        scrollTrigger: { trigger: root.current, start: 'top top', end: 'bottom top', scrub: true },
      })
    }, root)
    return () => ctx.revert()
  }, [])

  return (
    <section ref={root} id="top" className="relative min-h-[100dvh] overflow-hidden pb-16 pt-32 md:pb-24 md:pt-40">
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_76%_28%,rgba(255,90,31,0.18),transparent_30%),linear-gradient(120deg,#070404_0%,#120807_48%,#2a0b07_100%)]" />
      <div className="relative mx-auto grid max-w-[1360px] items-end gap-12 px-5 lg:grid-cols-[0.82fr_1.18fr] lg:px-8">
        <div className="relative z-10 pb-4 lg:pb-16">
          <p className="h-eyebrow eyebrow mb-7 flex items-center gap-2.5"><span className="live-dot" /> {hero.eyebrow}</p>
          <h1 className="max-w-[8ch] text-[clamp(3.4rem,7.4vw,8.2rem)] font-normal leading-[0.87] tracking-[-0.07em] text-paper">
            <span className="h-line block overflow-hidden pb-[0.08em]"><span className="inline-block">The house</span></span>
            <span className="h-line block overflow-hidden pb-[0.08em]"><span className="inline-block">behind</span></span>
            <span className="h-line block overflow-hidden pb-[0.12em] text-turbo"><span className="inline-block">the house.</span></span>
          </h1>
          <p className="h-sub mt-8 max-w-[32rem] text-[17px] leading-[1.55] text-paper/70">{hero.sub}</p>
          <div className="h-cta mt-8 flex flex-wrap items-center gap-3">
            <Button variant="glow">{hero.primary}</Button>
            <Button variant="ghost">{hero.secondary}</Button>
          </div>
          <div className="h-meta mt-16 flex items-center gap-5 font-mono text-[10px] uppercase tracking-[0.18em] text-paper/45">
            <span>Markets</span><i className="h-px w-7 bg-turbo/70" /><span>Games</span><i className="h-px w-7 bg-turbo/70" /><span>Collectibles</span>
          </div>
        </div>

        <div className="hero-art relative z-0 lg:pr-4">
          <div className="relative overflow-hidden rounded-[2rem] bg-crimson p-1 shadow-[0_44px_100px_-40px_rgba(255,90,31,0.75)]">
            <div className="relative overflow-hidden rounded-[calc(2rem-0.25rem)] bg-ember">
              <img src="/graphics/hero-campaign-v2.png" alt="Glossy Turbo snail mascot emerging from a crimson launch vault" width={1672} height={941} decoding="async" className="block aspect-[16/10] h-auto w-full object-cover" />
              <div aria-hidden="true" className="absolute inset-0 bg-gradient-to-t from-void/65 via-transparent to-white/5" />
              <span className="absolute left-5 top-5 rounded-full bg-void/60 px-3 py-1.5 font-mono text-[10px] uppercase tracking-[0.16em] text-paper/80 backdrop-blur-sm">Turbo / campaign 001</span>
              <span className="absolute bottom-5 right-5 font-mono text-[10px] uppercase tracking-[0.16em] text-paper/65">Identity system / in motion</span>
            </div>
          </div>
          <p className="mt-4 max-w-[34rem] text-[12px] leading-relaxed text-paper/45">The operating layer behind the experience. Designed to disappear behind your brand.</p>
        </div>
      </div>

      <div className="mx-auto mt-16 flex max-w-[1360px] items-center justify-between border-t border-white/10 px-5 pt-5 font-mono text-[10px] uppercase tracking-[0.16em] text-paper/45 md:px-8">
        <span>01 / 05</span><span>Scroll to enter the system</span><span className="hidden sm:inline">Turbo White Label / 2026</span>
      </div>
    </section>
  )
}
