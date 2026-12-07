import { useLayoutEffect, useRef, useState } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { productTabs } from '../content'
import { DitherGlow, LitCard } from '../components/ui/Lit'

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

function ChapterCard({ i, name, n }: { i: number; name: string; n: number }) {
  return (
    <div data-chapter-start className="pw-item relative flex h-full w-[54vw] shrink-0 snap-start flex-col justify-between rounded-[28px] p-7 sm:w-[300px] md:w-[320px]">
      <span className="text-[13px] font-medium text-turbo">0{i + 1} / 0{CHAPTERS.length}</span>
      <div>
        <p className="text-[clamp(2.4rem,4vw,3.4rem)] font-medium leading-[0.95] tracking-[-0.045em]">{name}</p>
        <p className="mt-3 text-[14px] text-paper/50">{n} pieces, one wallet</p>
      </div>
      <span aria-hidden="true" className="absolute right-0 top-[12%] h-[76%] w-px bg-gradient-to-b from-transparent via-white/10 to-transparent" />
    </div>
  )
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

  let idx = 0
  return (
    <section ref={root} id="products" className="relative">
      <div className="pw-pin relative flex min-h-[100svh] flex-col justify-center overflow-hidden py-24 md:py-0">
        <div className="pw-head mx-auto flex w-full max-w-[1300px] flex-col gap-6 px-5 md:flex-row md:items-end md:justify-between md:px-8">
          <div>
            <p className="eyebrow mb-5">The worlds / 003</p>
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

        {/* the track */}
        <div ref={track} className="pw-track mt-10 overflow-x-auto overscroll-x-contain [scrollbar-width:none] md:mt-14 md:overflow-visible [&::-webkit-scrollbar]:hidden snap-x snap-mandatory md:snap-none">
          <div className="pw-rail relative flex h-[460px] w-max gap-4 will-change-transform md:h-[min(560px,58vh)]" style={{ paddingInline: 'max(1.25rem, calc((100vw - 1300px) / 2 + 2rem))' }}>
            {CHAPTERS.map((c, ci) => (
              <div key={c} className="contents">
                <ChapterCard i={ci} name={c} n={productTabs[c].length} />
                {productTabs[c].map((p, i) => {
                  const wide = c === 'Products'
                  idx++
                  return (
                    <LitCard key={c + p.t} className={`pw-item h-full shrink-0 snap-start ${wide ? 'w-[82vw] sm:w-[420px] md:w-[min(440px,34vw)]' : 'w-[78vw] sm:w-[340px] md:w-[min(360px,28vw)]'}`}>
                      <img src={POSTERS[c][i]} alt="" loading="lazy" decoding="async" className="pw-art absolute inset-0 h-full w-full object-cover object-top" />
                      <DitherGlow className="-bottom-24 left-1/2 h-56 w-[120%] -translate-x-1/2 opacity-35 transition-opacity duration-700 group-hover:opacity-75" />
                      <div className="absolute inset-0 bg-[linear-gradient(180deg,rgba(7,4,4,0)_35%,rgba(7,4,4,0.6)_65%,#070404)]" />
                      <div className="relative flex h-full flex-col justify-between p-6 md:p-7">
                        <div className="flex items-center justify-between text-[12.5px] text-paper/55">
                          <span className="rounded-full bg-black/40 px-2.5 py-1 backdrop-blur-md">{String(idx).padStart(2, '0')}</span>
                          <span className="grid h-9 w-9 place-items-center rounded-full bg-black/40 backdrop-blur-md transition-all duration-500 group-hover:rotate-45 group-hover:bg-turbo group-hover:text-void">↗</span>
                        </div>
                        <div>
                          <h3 className="text-[clamp(1.6rem,2.2vw,2.2rem)] font-medium leading-[0.98] tracking-[-0.04em]">{p.t}</h3>
                          <p className="mt-2.5 max-w-[32ch] text-[14.5px] leading-relaxed text-paper/65">{p.d}</p>
                        </div>
                      </div>
                    </LitCard>
                  )
                })}
              </div>
            ))}
            <div aria-hidden="true" className="w-1 shrink-0" />
          </div>
        </div>
      </div>
    </section>
  )
}
