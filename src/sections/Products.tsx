import { useLayoutEffect, useRef, useState } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { productTabs } from '../content'
import { getLenis } from '../lib/smooth'

/**
 * WORLDS — "One engine. Different worlds."
 * Eighteen posters in three chapters (Products · Infrastructure · Operations).
 * Desktop/tablet: the posters stand on a 3D ring — the section pins and scroll
 * turns the ring, the poster in front catches the light, the rest recede into
 * the dark. Phones: a native swipe rail with snap — no pinning, no scroll-jacking.
 * Only transforms animate; images load lazily.
 */

type Chapter = keyof typeof productTabs
const CHAPTERS = Object.keys(productTabs) as Chapter[]

const POSTER_SLUGS: Record<Chapter, readonly string[]> = {
  Products: ['casino', 'markets', 'sportsbook', 'lottery', 'poker', 'packs'],
  Infrastructure: ['payments', 'aggregation', 'wallets', 'compliance', 'multitenant', 'deploys'],
  Operations: ['mcp', 'campaigns', 'fraud', 'segments', 'reporting', 'responsible'],
}

const SHORT = ['Products', 'Infra', 'Ops']
const ALL = CHAPTERS.flatMap((c) => productTabs[c].map((p) => ({ c, t: p.t })))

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
  const [poster, setPoster] = useState(0)
  const ring = useRef(false) // true while the 3D ring drives the section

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
      setPoster(Math.round(gsap.utils.clamp(0, 1, p) * (ALL.length - 1)))
      let c = 0
      b.forEach((x, k) => { if (p >= x - 0.02) c = k })
      setChapter(c)
    }

    mm.add(PINNED_TRACK, () => {
      const el = track.current!
      const rail = el.querySelector<HTMLElement>('.pw-rail')!
      const items = Array.from(el.querySelectorAll<HTMLElement>('.pw-item'))
      const shades = items.map((it) => it.querySelector<HTMLElement>('.pw-shade'))
      const N = items.length
      const STEP = 360 / N
      const starts = Array.from(el.querySelectorAll<HTMLElement>('[data-chapter-start]'), (m) => items.indexOf(m) / (N - 1))
      ring.current = true
      const wraps = Array.from(rail.children).filter((c) => c.querySelector('.pw-item')) as HTMLElement[]
      // 3D has to pass through every wrapper, or the browser flattens the ring into a strip
      gsap.set(el, { perspective: 1500, perspectiveOrigin: '50% 30%' })
      gsap.set(rail, { width: '100%', paddingInline: 0, transformStyle: 'preserve-3d', rotateX: -4 })
      gsap.set(wraps, { transformStyle: 'preserve-3d', marginLeft: 0, position: 'absolute', inset: 0 }) // preserve-3d makes each wrapper the posters' containing block: span the track
      gsap.set(items, { position: 'absolute', left: '50%', top: 0, xPercent: -50, transformOrigin: '50% 50%', backfaceVisibility: 'hidden' })
      let R = 1200
      const measure = () => { R = (items[0].offsetWidth + 22) / (2 * Math.sin((STEP / 2) * (Math.PI / 180))) }
      const state = { p: 0 }
      const render = () => {
        const turn = state.p * (N - 1) * STEP
        items.forEach((it, i) => {
          let th = i * STEP - turn
          th = ((th + 540) % 360) - 180 // −180 … 180, 0 = facing you
          const a = Math.abs(th)
          if (a > 100) { it.style.visibility = 'hidden'; return }
          const r = (th * Math.PI) / 180
          it.style.visibility = ''
          it.style.transform = `translate3d(calc(-50% + ${(R * Math.sin(r)).toFixed(1)}px), 0, ${(R * (Math.cos(r) - 1)).toFixed(1)}px) rotateY(${th.toFixed(2)}deg)`
          it.style.zIndex = String(100 - Math.round(a))
          const sh = shades[i]
          if (sh) sh.style.opacity = String(Math.min(0.9, (a / 70) ** 1.1 * 0.95))
        })
        report(state.p, starts)
      }
      measure(); render()
      const tw = gsap.to(state, {
        p: 1,
        ease: 'none',
        onUpdate: render,
        scrollTrigger: {
          trigger: root.current!.querySelector('.pw-pin'),
          start: 'top top',
          end: () => '+=' + Math.round(window.innerHeight * 3.4),
          pin: true,
          scrub: 0.9,
          invalidateOnRefresh: true,
          onRefresh: () => { measure(); render() },
        },
      })
      return () => {
        ring.current = false
        tw.scrollTrigger?.kill(); tw.kill()
        gsap.set([el, rail, ...wraps], { clearProps: 'perspective,perspectiveOrigin,transformStyle,transform,marginLeft,width,paddingInline,position,inset' })
        items.forEach((it) => { it.style.transform = ''; it.style.visibility = ''; it.style.zIndex = '' })
        shades.forEach((sh) => sh && (sh.style.opacity = ''))
      }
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
      const items = Array.from(el.querySelectorAll<HTMLElement>('.pw-item'))
      const progress = ring.current ? items.indexOf(target) / (items.length - 1) : gsap.utils.clamp(0, 1, left / trackDistance(el))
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
            <h2 className="max-w-[12ch] text-[clamp(2.4rem,5vw,5rem)] font-medium leading-[0.95] tracking-[-0.05em]">
              One engine. <span className="accent">Different</span> worlds.
            </h2>
          </div>
          {/* the selector: a rev meter — one lit segment per world, grouped by chapter */}
          <div className="w-full md:w-[440px]">
            <div className="grid grid-cols-3 gap-2.5">
              {CHAPTERS.map((c, k) => {
                const on = chapter === k
                const base = k * 6
                return (
                  <button
                    key={c}
                    onClick={() => jump(k)}
                    aria-current={on ? 'true' : undefined}
                    className={`group relative rounded-[14px] px-3 pb-3 pt-2.5 text-left transition-[background,box-shadow] duration-500 ${on ? 'bg-white/[0.06] shadow-[inset_0_0_0_1px_rgba(255,170,120,0.28),0_20px_40px_-24px_rgba(255,90,31,0.6)]' : 'hover:bg-white/[0.03]'}`}
                  >
                    <span className="flex items-baseline justify-between gap-2">
                      <span className={`text-[15px] font-medium tracking-[-0.02em] transition-colors duration-300 ${on ? 'text-paper' : 'text-paper/40 group-hover:text-paper/70'}`}><span className="sm:hidden">{SHORT[k]}</span><span className="hidden sm:inline">{c}</span></span>
                      <span className={`hidden text-[15px] sm:inline tabular-nums tracking-[-0.02em] transition-colors duration-300 ${on ? 'text-[#ffb488]' : 'text-paper/25'}`}>0{k + 1}</span>
                    </span>
                    <span className="mt-2.5 flex gap-[3px]" aria-hidden="true">
                      {Array.from({ length: 6 }, (_, i) => {
                        const n = base + i
                        const lit = n <= poster
                        const hot = n === poster
                        return (
                          <span
                            key={i}
                            className="h-[14px] flex-1 rounded-[3px] transition-[background,box-shadow,transform] duration-300"
                            style={{
                              background: hot ? 'linear-gradient(180deg,#fff7ee,#ffc49a)' : lit ? `linear-gradient(180deg,${n > 11 ? '#ff7a3d' : n > 5 ? '#ff9a55' : '#ffb26a'},#c43a12)` : 'rgba(255,255,255,0.07)',
                              boxShadow: hot ? '0 0 14px rgba(255,170,110,0.9), 0 0 2px #fff' : lit ? '0 0 8px rgba(255,90,31,0.35)' : 'inset 0 0 0 1px rgba(255,255,255,0.03)',
                              transform: hot ? 'scaleY(1.25)' : undefined,
                            }}
                          />
                        )
                      })}
                    </span>
                  </button>
                )
              })}
            </div>
            <p className="mt-4 flex items-baseline justify-between gap-4 px-1 text-[17px] tracking-[-0.02em]" aria-live="polite">
              <span className="truncate text-paper">{ALL[poster]?.t}</span>
              <span className="tabular-nums text-paper/40">{String(poster + 1).padStart(2, '0')} / {ALL.length}</span>
            </p>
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
                      <span aria-hidden="true" className="pw-shade pointer-events-none absolute inset-0 bg-[#070404] opacity-0" />
                      <span aria-hidden="true" className="pointer-events-none absolute inset-0 rounded-[22px] shadow-[inset_0_0_0_1px_rgba(255,255,255,0.10)]" />
                    </figure>
                  )
                })}
              </div>
            ))}
            <div aria-hidden="true" className="w-1 shrink-0" />
            {/* the spot the front poster stands in (ring mode only) */}
            <span aria-hidden="true" className="pointer-events-none absolute -bottom-14 left-1/2 hidden h-28 w-[min(720px,60vw)] -translate-x-1/2 rounded-[50%] bg-[radial-gradient(closest-side,rgba(255,120,60,0.26),rgba(255,90,31,0.08)_55%,transparent)] blur-2xl motion-safe:md:block" />
            <span aria-hidden="true" className="pointer-events-none absolute -top-24 left-1/2 hidden h-40 w-[min(560px,46vw)] -translate-x-1/2 rounded-[50%] bg-[radial-gradient(closest-side,rgba(255,214,186,0.12),transparent)] blur-2xl motion-safe:md:block" />
          </div>
        </div>
      </div>
    </section>
  )
}
