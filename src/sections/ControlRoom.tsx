import { useEffect, useRef, useState } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import { platform } from '../content'

const CHAPTER = 8 // seconds per chapter in /video/control-room.mp4

/**
 * The control-room film, without holding the scroll: four chapters play in
 * turn while the section is on screen, and any chapter is one click away.
 */
export default function ControlRoom() {
  const n = platform.tabs.length
  const [active, setActive] = useState(0)
  const activeRef = useRef(0)
  const film = useRef<HTMLVideoElement>(null)
  const bars = useRef<(HTMLSpanElement | null)[]>([])

  const jump = (i: number) => {
    activeRef.current = i
    setActive(i)
    const v = film.current
    if (v) { v.currentTime = i * CHAPTER + 0.01; v.play().catch(() => {}) }
  }

  // one clock: the active chapter plays, then hands over to the next
  useEffect(() => {
    const v = film.current
    if (!v) return
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) { v.pause(); v.currentTime = active * CHAPTER + 5.5; return }
    let id = 0
    const tick = () => {
      const i = activeRef.current
      const a = i * CHAPTER
      if (v.currentTime < a - 0.2 || v.currentTime > a + CHAPTER) v.currentTime = a
      if (v.currentTime >= a + CHAPTER - 0.12) {
        const next = (i + 1) % n
        activeRef.current = next
        setActive(next)
        v.currentTime = next * CHAPTER + 0.01
      }
      const local = Math.max(0, Math.min(1, (v.currentTime - activeRef.current * CHAPTER) / CHAPTER))
      bars.current.forEach((b, k) => { if (b) b.style.transform = `scaleX(${k === activeRef.current ? local : 0})` })
      id = requestAnimationFrame(tick)
    }
    id = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(id)
  }, [n, active])

  // decode only while on screen
  useEffect(() => {
    const v = film.current
    if (!v) return
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) v.play().catch(() => {}); else v.pause() }, { threshold: 0.25 })
    io.observe(v)
    return () => io.disconnect()
  }, [])

  const tab = platform.tabs[active]

  return (
    <section id="platform" className="bg-sand py-24 md:py-32">
      <div className="wrap">
        <div className="grid gap-6 lg:grid-cols-[1fr_0.8fr] lg:items-end lg:gap-16">
          <h2 className="h-section max-w-[15ch]">{platform.title}</h2>
          <p className="lead max-w-[34rem]">One back office runs every product. Watch four everyday jobs, from publishing a market to launching a new brand.</p>
        </div>

        <div className="mt-12 grid gap-8 lg:mt-16 lg:grid-cols-[0.75fr_1.25fr] lg:gap-12">
          {/* chapters */}
          <ol className="order-2 border-t border-line lg:order-1" aria-label="Chapters">
            {platform.tabs.map((t, i) => {
              const on = i === active
              return (
                <li key={t.k} className="border-b border-line">
                  <button type="button" onClick={() => jump(i)} aria-current={on} className="group block w-full py-5 text-left">
                    <span className="flex items-baseline justify-between gap-4">
                      <span className={`text-[clamp(1.15rem,1.6vw,1.4rem)] font-medium tracking-[-0.02em] transition-colors ${on ? 'text-coal' : 'text-faint group-hover:text-coal'}`}>{t.h}</span>
                      <span className={`text-[14px] font-medium ${on ? 'text-brand-deep' : 'text-faint'}`}>{t.k}</span>
                    </span>
                    <AnimatePresence initial={false}>
                      {on && (
                        <motion.span initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }} className="block overflow-hidden">
                          <span className="body-copy block pt-3">{t.d}</span>
                        </motion.span>
                      )}
                    </AnimatePresence>
                    <span className="mt-4 block h-[2px] overflow-hidden rounded-full bg-line">
                      <span ref={(el) => { bars.current[i] = el }} className="block h-full origin-left scale-x-0 bg-brand" />
                    </span>
                  </button>
                </li>
              )
            })}
          </ol>

          {/* the film */}
          <div className="order-1 lg:order-2">
            <div className="frame-night">
              <div className="flex items-center justify-between border-b border-white/10 px-4 py-3 text-[14px] text-bone/75">
                <span className="flex items-center gap-2"><span className="h-2 w-2 rounded-full bg-[#5fd394]" /> Turbo console · {tab.k}</span>
                <span className="tabular-nums">{active + 1} of {n}</span>
              </div>
              <div className="relative aspect-[16/10] w-full">
                <video
                  ref={film}
                  className="absolute inset-0 h-full w-full object-cover"
                  muted
                  playsInline
                  preload="metadata"
                  poster="/video/control-room-poster.jpg"
                  aria-label={`${tab.k}: ${tab.h}`}
                >
                  <source src="/video/control-room-960.mp4" type="video/mp4" media="(max-width: 767px)" />
                  <source src="/video/control-room.mp4" type="video/mp4" />
                </video>
              </div>
            </div>
            <div className="mt-4 flex flex-wrap gap-2">
              {tab.chips.map((c) => (
                <span key={c} className="rounded-full bg-bone px-3.5 py-1.5 text-[14px] text-soft">{c}</span>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
