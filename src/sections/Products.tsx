import { useLayoutEffect, useRef, useState } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { productTabs } from '../content'
import { getLenis } from '../lib/smooth'

/**
 * WORLDS — "One engine. Different worlds."
 * Everything on one horizontal track, in three chapters (Products · Infrastructure ·
 * Operations). Desktop/tablet: the section pins and vertical scroll drives the
 * track. Phones: a native swipe rail with snap — no pinning, no scroll-jacking.
 * Only transforms animate; images load lazily.
 */

type Chapter = keyof typeof productTabs
const CHAPTERS = Object.keys(productTabs) as Chapter[]

const POSTER_SLUGS: Record<Chapter, readonly string[]> = {
  Products: ['casino', 'markets', 'sportsbook', 'lottery', 'poker', 'packs'],
  Infrastructure: ['payments', 'aggregation', 'wallets', 'compliance', 'multitenant', 'deploys'],
  Operations: ['mcp', 'campaigns', 'fraud', 'segments', 'reporting', 'responsible'],
}

const TRACK_GUTTER = 'max(1.25rem, calc((100vw - 1300px) / 2 + 2rem))'
const PINNED_TRACK = '(min-width: 768px) and (prefers-reduced-motion: no-preference)'

function chapterOffset(target: HTMLElement) {
  const rail = target.closest<HTMLElement>('.pw-rail')!
  return target.offsetLeft - parseFloat(getComputedStyle(rail).paddingLeft)
}

function trackDistance(viewport: HTMLElement) {
  const rail = viewport.querySelector<HTMLElement>('.pw-rail')!
  return Math.max(1, rail.offsetWidth - viewport.clientWidth)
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
      const marks = Array.from(el.querySelectorAll<HTMLElement>('[data-chapter-start]'), chapterOffset)
      const max = trackDistance(el)
      return marks.map((x) => Math.min(1, x / max))
    }
    const report = (p: number, b: number[]) => {
      if (bar.current) bar.current.style.transform = `scaleX(${p})`
      let c = 0
      b.forEach((x, k) => { if (p >= x - 0.02) c = k })
      setChapter(c)
    }

    mm.add(PINNED_TRACK, () => {
      const el = track.current!
      let b = bounds()
      const dist = () => trackDistance(el)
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
      const onScroll = () => report(el.scrollLeft / trackDistance(el), bounds())
      el.addEventListener('scroll', onScroll, { passive: true })
      return () => el.removeEventListener('scroll', onScroll)
    })
    return () => { ctx.revert(); mm.revert() }
  }, [])

  const jump = (k: number) => {
    const el = track.current!
    const target = el.querySelectorAll<HTMLElement>('[data-chapter-start]')[k]
    if (!target) return
    const left = chapterOffset(target)
    const pin = root.current?.querySelector('.pw-pin')
    const st = ScrollTrigger.getAll().find((trigger) => trigger.trigger === pin)
    if (st) {
      const progress = gsap.utils.clamp(0, 1, left / trackDistance(el))
      const top = st.start + progress * (st.end - st.start)
      const lenis = getLenis()
      if (lenis) lenis.scrollTo(top, { immediate: true })
      else window.scrollTo({ top })
    } else {
      el.scrollTo({ left, behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth' })
    }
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
                <button key={c} onClick={() => jump(k)} aria-current={chapter === k ? 'true' : undefined} className={`transition-colors duration-300 ${chapter === k ? 'text-paper' : 'text-paper/40 hover:text-paper/70'}`}>{c}</button>
              ))}
            </div>
            <div className="mt-3 h-[2px] overflow-hidden rounded-full bg-white/10">
              <span ref={bar} className="block h-full origin-left scale-x-0 bg-[linear-gradient(90deg,#ff5a1f,#ffd2b0)]" />
            </div>
          </div>
        </div>

        {/* the track — the posters carry their own type; no text is laid over them */}
        <div ref={track} className="pw-track mt-10 snap-x snap-mandatory overflow-x-auto overscroll-x-contain [scrollbar-width:none] md:mt-[clamp(24px,5.5vh,56px)] motion-safe:md:snap-none motion-safe:md:overflow-visible [&::-webkit-scrollbar]:hidden" style={{ scrollPaddingInline: TRACK_GUTTER }}>
          <div className="pw-rail relative flex h-[min(92vw,60svh)] w-max gap-3 will-change-transform sm:gap-4 md:h-[max(240px,min(560px,58vh,calc(100svh-370px)))]" style={{ paddingInline: TRACK_GUTTER }}>
            {CHAPTERS.map((c, ci) => (
              <div key={c} className={`flex h-full shrink-0 gap-3 sm:gap-4 ${ci ? 'ml-5 md:ml-10' : ''}`}>
                {productTabs[c].map((p, i) => {
                  const poster = `/graphics/worlds/${c.toLowerCase()}-${POSTER_SLUGS[c][i]}`
                  return (
                    <figure
                      key={p.t}
                      data-chapter-start={i === 0 ? '' : undefined}
                      className="pw-item relative aspect-[4/5] h-full shrink-0 snap-start overflow-hidden rounded-[22px] bg-[#0c0706] shadow-[0_40px_80px_-40px_rgba(0,0,0,0.95)]"
                    >
                      <img
                        src={`${poster}.webp`}
                        srcSet={`${poster}-480.webp 480w, ${poster}.webp 960w`}
                        sizes="(min-width: 768px) max(192px, min(448px, 46.4vh, calc(80svh - 296px))), min(73.6vw, 48svh)"
                        width={960}
                        height={1200}
                        alt={`${p.t} — ${p.d}`}
                        loading="lazy"
                        decoding="async"
                        draggable={false}
                        className="pw-art block h-full w-full select-none object-contain"
                      />
                      <span aria-hidden="true" className="pointer-events-none absolute inset-0 rounded-[22px] shadow-[inset_0_0_0_1px_rgba(255,255,255,0.10)]" />
                    </figure>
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
