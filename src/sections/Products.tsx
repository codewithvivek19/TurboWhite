import { useLayoutEffect, useRef, useState } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { productTabs } from '../content'

/**
 * WORLDS — "One engine. Different worlds."
 * Everything on one horizontal track, in three chapters (Products · Infrastructure ·
 * Operations). Desktop/tablet: the section pins and vertical scroll drives the
 * track. Phones: a native swipe rail with snap — no pinning, no scroll-jacking.
 * Only transforms animate; images load lazily.
 */

type Chapter = keyof typeof productTabs
const CHAPTERS = Object.keys(productTabs) as Chapter[]

const POSTERS: Record<Chapter, string[]> = {
  Products: ['casino', 'markets', 'sportsbook', 'lottery', 'poker', 'packs'].map((slug) => `/graphics/world-products-${slug}.webp`),
  Infrastructure: ['payments', 'aggregation', 'wallets', 'compliance', 'multitenant', 'deploys'].map((slug) => `/graphics/world-infrastructure-${slug}.webp`),
  Operations: ['mcp', 'campaigns', 'fraud', 'segments', 'reporting', 'responsible'].map((slug) => `/graphics/world-operations-${slug}.webp`),
}

export default function Products() {
  const root = useRef<HTMLElement>(null)
  const track = useRef<HTMLDivElement>(null)
  const [chapter, setChapter] = useState(0)
  const bar = useRef<HTMLSpanElement>(null)

  useLayoutEffect(() => {
    const mm = gsap.matchMedia()
    const ctx = gsap.context(() => {
      gsap.from('.pw-head > *', { y: 36, opacity: 0, duration: 1.1, stagger: 0.07, ease: 'expo.out', scrollTrigger: { trigger: root.current, start: 'top 75%' } })
    }, root)

    // chapter boundaries as fractions of the track, from the DOM
    const bounds = () => {
      const el = track.current!
      const marks = Array.from(el.querySelectorAll<HTMLElement>('[data-chapter-start]')).map((m) => m.offsetLeft)
      const max = Math.max(1, el.scrollWidth - el.clientWidth)
      return marks.map((x) => Math.min(1, x / max))
    }
    const report = (p: number, b: number[]) => {
      if (bar.current) bar.current.style.transform = `scaleX(${p})`
      let c = 0
      b.forEach((x, k) => { if (p >= x - 0.02) c = k })
      setChapter(c)
    }

    mm.add('(min-width: 768px) and (prefers-reduced-motion: no-preference)', () => {
      const el = track.current!
      let b = bounds()
      const dist = () => el.scrollWidth - el.clientWidth
      const tw = gsap.to(el.querySelector('.pw-rail'), {
        x: () => -dist(),
        ease: 'none',
        scrollTrigger: {
          trigger: root.current!.querySelector('.pw-pin'),
          start: 'top top',
          end: () => '+=' + dist(),
          pin: true,
          scrub: 0.8,
          invalidateOnRefresh: true,
          onRefresh: () => { b = bounds() },
          onUpdate: (s) => report(s.progress, b),
        },
      })
      return () => tw.scrollTrigger?.kill()
    })

    // phones (and reduced motion): native horizontal swipe; progress follows the scroller
    mm.add('(max-width: 767px), (prefers-reduced-motion: reduce)', () => {
      const el = track.current!
      const b = bounds()
      const onScroll = () => report(el.scrollLeft / Math.max(1, el.scrollWidth - el.clientWidth), b)
      el.addEventListener('scroll', onScroll, { passive: true })
      return () => el.removeEventListener('scroll', onScroll)
    })
    return () => { ctx.revert(); mm.revert() }
  }, [])

  const jump = (k: number) => {
    const el = track.current!
    const target = el.querySelectorAll<HTMLElement>('[data-chapter-start]')[k]
    if (!target) return
    if (window.innerWidth < 768) { el.scrollTo({ left: target.offsetLeft - 16, behavior: 'smooth' }); return }
    const st = ScrollTrigger.getAll().find((t) => t.trigger === root.current!.querySelector('.pw-pin'))
    if (st) window.scrollTo({ top: st.start + (target.offsetLeft / Math.max(1, el.scrollWidth - el.clientWidth)) * (st.end - st.start) })
  }

  return (
    <section ref={root} id="products" className="relative">
      <div className="pw-pin relative flex min-h-[100svh] flex-col justify-center overflow-hidden py-24 md:pb-6 md:pt-24">
        <div className="pw-head mx-auto flex w-full max-w-[1300px] flex-col gap-6 px-5 md:flex-row md:items-end md:justify-between md:px-8">
          <div>
            <p className="eyebrow mb-5">The worlds</p>
            <h2 className="max-w-[12ch] text-[clamp(2.4rem,5vw,5rem)] font-medium leading-[0.95] tracking-[-0.05em]">
              One engine. <span className="serif-i font-normal text-[#ff9b6a]">Different</span> worlds.
            </h2>
          </div>
          <div className="w-full md:w-[360px]">
            <div className="flex gap-5 text-[13.5px]">
              {CHAPTERS.map((c, k) => (
                <button key={c} onClick={() => jump(k)} className={`transition-colors duration-300 ${chapter === k ? 'text-paper' : 'text-paper/40 hover:text-paper/70'}`}>{c}</button>
              ))}
            </div>
            <div className="mt-3 h-[2px] overflow-hidden rounded-full bg-white/10">
              <span ref={bar} className="block h-full origin-left scale-x-0 bg-[linear-gradient(90deg,#ff5a1f,#ffd2b0)]" />
            </div>
          </div>
        </div>

        {/* the track — the posters carry their own type; no text is laid over them */}
        <div ref={track} className="pw-track mt-10 overflow-x-auto overscroll-x-contain [scrollbar-width:none] md:mt-14 md:overflow-visible [&::-webkit-scrollbar]:hidden snap-x snap-mandatory md:snap-none">
          <div className="pw-rail relative flex h-[min(92vw,60svh)] w-max gap-3 will-change-transform sm:gap-4 md:h-[min(560px,58vh)]" style={{ paddingInline: 'max(1.25rem, calc((100vw - 1300px) / 2 + 2rem))' }}>
            {CHAPTERS.map((c, ci) => (
              <div key={c} className={`flex h-full shrink-0 gap-3 sm:gap-4 ${ci ? 'ml-5 md:ml-10' : ''}`}>
                {productTabs[c].map((p, i) => (
                  <figure
                    key={c + p.t}
                    {...(i === 0 ? { 'data-chapter-start': '' } : {})}
                    className="pw-item group relative aspect-[4/5] h-full shrink-0 snap-center overflow-hidden rounded-[22px] bg-[#0c0706] shadow-[0_40px_80px_-40px_rgba(0,0,0,0.95),inset_0_0_0_1px_rgba(255,255,255,0.06)] md:snap-start"
                  >
                    <img src={POSTERS[c][i]} alt={`${p.t} — ${p.d}`} loading="lazy" decoding="async" draggable={false} className="pw-art absolute inset-0 h-full w-full select-none object-cover transition-transform duration-[1.2s] ease-[cubic-bezier(.22,1,.36,1)] group-hover:scale-[1.035]" />
                    {/* glass edge + a breath of top light */}
                    <span aria-hidden="true" className="pointer-events-none absolute inset-0 rounded-[22px] shadow-[inset_0_1px_0_rgba(255,255,255,0.10),inset_0_0_0_1px_rgba(255,255,255,0.05)]" />
                  </figure>
                ))}
              </div>
            ))}
            <div aria-hidden="true" className="w-1 shrink-0" />
          </div>
        </div>
      </div>
    </section>
  )
}
