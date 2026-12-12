import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { platform } from '../content'
import { getLenis } from '../lib/smooth'

function OrderBook() {
  const asks = [[0.68, 1200], [0.67, 860], [0.66, 2400], [0.65, 640]]
  const bids = [[0.64, 1800], [0.63, 980], [0.62, 3100], [0.61, 720]]
  return (
    <div className="grid h-full grid-cols-[1.2fr_1fr] gap-3">
      <div className="flex flex-col rounded-2xl bg-black/30 p-4">
        <p className="text-sm">Will the Fed cut rates in March?</p>
        <p className="mt-1 text-[11px] text-mute">Resolves via federalreserve.gov · closes Mar 19</p>
        <svg viewBox="0 0 300 120" className="mt-auto w-full">
          <path d="M0,90 C30,85 50,70 80,74 S130,40 160,48 S220,20 250,30 S290,18 300,16" fill="none" stroke="#ff5a1f" strokeWidth="2" />
          <path d="M0,90 C30,85 50,70 80,74 S130,40 160,48 S220,20 250,30 S290,18 300,16 L300,120 L0,120Z" fill="url(#obg)" opacity=".5" />
          <defs><linearGradient id="obg" x1="0" x2="0" y1="0" y2="1"><stop stopColor="#ff5a1f" /><stop offset="1" stopColor="#ff5a1f" stopOpacity="0" /></linearGradient></defs>
        </svg>
        <div className="mt-3 grid grid-cols-2 gap-2 text-sm">
          <span className="rounded-xl bg-emerald-500/15 py-2 text-center text-emerald-300">Yes 64¢</span>
          <span className="rounded-xl bg-turbo/15 py-2 text-center text-[#ff9a70]">No 36¢</span>
        </div>
      </div>
      <div className="rounded-2xl bg-black/30 p-3 text-[11px]">
        <p className="mb-2 flex justify-between text-mute"><span>PRICE</span><span>SIZE</span></p>
        {asks.map(([p, s]) => (
          <p key={p} className="relative flex justify-between py-1 text-[#ff9a70]">
            <span className="absolute inset-y-0 right-0 bg-turbo/10" style={{ width: `${(s / 3100) * 100}%` }} />
            <span className="relative">{p.toFixed(2)}</span><span className="relative">{s}</span>
          </p>
        ))}
        <p className="my-1.5 border-y border-white/10 py-1.5 text-center text-paper">0.645 · spread 1¢</p>
        {bids.map(([p, s]) => (
          <p key={p} className="relative flex justify-between py-1 text-emerald-300">
            <span className="absolute inset-y-0 right-0 bg-emerald-400/10" style={{ width: `${(s / 3100) * 100}%` }} />
            <span className="relative">{p.toFixed(2)}</span><span className="relative">{s}</span>
          </p>
        ))}
      </div>
    </div>
  )
}

function Packs() {
  return (
    <div className="flex h-full flex-col items-center justify-center gap-6 rounded-2xl bg-[radial-gradient(circle_at_50%_40%,rgba(252,223,104,0.18),transparent_60%)]">
      <div className="flex items-end gap-3">
        {['BASE', 'HOLO', 'GRAIL', 'RARE', 'BASE'].map((t, i) => (
          <motion.div
            key={i}
            initial={{ rotateY: 180, y: 30, opacity: 0 }}
            animate={{ rotateY: 0, y: i === 2 ? -18 : 0, opacity: 1 }}
            transition={{ delay: 0.1 + i * 0.12, duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
            className={`relative h-36 w-24 rounded-xl border p-2 ${i === 2 ? 'border-amber bg-gradient-to-br from-amber/50 via-turbo/40 to-crimson/60 shadow-[0_0_60px_rgba(252,223,104,0.45)]' : 'border-white/10 bg-gradient-to-b from-white/10 to-white/[0.02]'}`}
          >
            <span className="text-[9px] text-paper/80">{t}</span>
            <span className="absolute bottom-2 left-2 text-[9px] text-paper/50">#{(4821 + i * 37).toString()}</span>
          </motion.div>
        ))}
      </div>
      <p className="text-[11px] text-mute">seed 0x9f3c…a1 · server hash verified ✓</p>
    </div>
  )
}

function Launch() {
  const swatches = ['#ff5a1f', '#6d28d9', '#10b981', '#0ea5e9']
  const [c, setC] = useState(0)
  return (
    <div className="grid h-full grid-cols-[0.8fr_1.2fr] gap-3">
      <div className="space-y-3 rounded-2xl bg-black/30 p-4 text-[12px]">
        <p className="eyebrow">Brand kit</p>
        <div className="flex gap-2">
          {swatches.map((s, i) => (
            <button key={s} onClick={() => setC(i)} aria-label={`Theme ${i + 1}`} className={`h-8 w-8 rounded-full ring-2 transition ${c === i ? 'ring-paper' : 'ring-transparent'}`} style={{ background: s }} />
          ))}
        </div>
        <div className="rounded-xl border border-white/10 px-3 py-2 text-paper/70">play.yourbrand.com</div>
        <div className="flex items-center justify-between rounded-xl border border-white/10 px-3 py-2"><span>Licence</span><span className="text-emerald-300">Connected</span></div>
        <div className="flex items-center justify-between rounded-xl border border-white/10 px-3 py-2"><span>Deploy</span><span className="tabular-nums">00:11:42</span></div>
      </div>
      <div className="overflow-hidden rounded-2xl border border-white/10 bg-[#0d0807]">
        <div className="flex items-center gap-1.5 border-b border-white/10 px-3 py-2">
          {[0, 1, 2].map((k) => <span key={k} className="h-2 w-2 rounded-full bg-white/20" />)}
          <span className="ml-2 text-[10px] text-mute">play.yourbrand.com</span>
        </div>
        <div className="p-3">
          <div className="h-16 rounded-xl transition-colors duration-700" style={{ background: `linear-gradient(120deg, ${swatches[c]}, #120807)` }} />
          <div className="mt-2 grid grid-cols-4 gap-1.5">
            {Array.from({ length: 8 }).map((_, k) => <div key={k} className="aspect-square rounded-lg transition-colors duration-700" style={{ background: k % 3 ? 'rgba(255,255,255,0.05)' : swatches[c] + '55' }} />)}
          </div>
        </div>
      </div>
    </div>
  )
}

function Players() {
  return (
    <div className="grid h-full grid-cols-2 gap-3 text-[12px]">
      <div className="rounded-2xl bg-black/30 p-4">
        <div className="flex items-center gap-3">
          <span className="grid h-10 w-10 place-items-center rounded-full bg-gradient-to-br from-turbo to-crimson">JD</span>
          <div><p className="text-sm">player_48213</p><p className="text-emerald-300">KYC verified · Tier 3</p></div>
        </div>
        <div className="mt-4 rounded-xl bg-white/5 p-3">
          <p className="text-mute">Unified balance</p>
          <p className="mt-1 text-2xl tracking-tight">$2,481.20</p>
        </div>
        <div className="mt-3 flex flex-wrap gap-1.5">
          {['High value', 'Poker reg', 'Markets', 'EU'].map((t) => <span key={t} className="rounded-full border border-white/10 px-2 py-0.5 text-[10.5px]">{t}</span>)}
        </div>
      </div>
      <div className="space-y-2 rounded-2xl bg-black/30 p-4 text-[11px]">
        {[['Casino', '-$40.00', 'Slot · Fire Reels'], ['Markets', '+$128.50', 'Fed cut · YES'], ['Poker', '+$62.00', 'NLH 1/2'], ['Packs', '-$25.00', 'Grail pack'], ['Bonus', '+$20.00', 'Weekly reload']].map(([a, b, c]) => (
          <div key={c} className="flex items-center justify-between border-b border-white/5 pb-2">
            <span><span className="text-paper">{a}</span><br /><span className="text-mute">{c}</span></span>
            <span className={b.startsWith('+') ? 'text-emerald-300' : 'text-paper/70'}>{b}</span>
          </div>
        ))}
      </div>
    </div>
  )
}

const panels = [OrderBook, Packs, Launch, Players]
const CHAPTER = 8 // seconds per tab in /video/control-room.mp4

export default function Platform() {
  const root = useRef<HTMLElement>(null)
  const [active, setActive] = useState(0)
  const [prog, setProg] = useState(0)
  const [locked, setLocked] = useState(false)
  const n = platform.tabs.length
  const film = useRef<HTMLVideoElement>(null)
  const bar = useRef<HTMLSpanElement>(null)
  const tc = useRef<HTMLSpanElement>(null)
  const activeRef = useRef(0)
  activeRef.current = active
  /**
   * wait → the section hasn't been reached yet
   * film → it has: the page is held at this section while the film plays all four chapters once
   * free → the film has played (or was skipped): scroll is back, each tab loops its own chapter
   */
  const mode = useRef<'wait' | 'film' | 'free'>('wait')
  const release = useRef<() => void>(() => {})
  const fmt = (x: number) => `00:${String(Math.floor(x)).padStart(2, '0')}`

  useLayoutEffect(() => {
    const mm = gsap.matchMedia()
    mm.add('(prefers-reduced-motion: no-preference)', () => {
      const unlock = () => {
        if (mode.current !== 'film') return
        mode.current = 'free'
        setLocked(false)
        getLenis()?.start()
        document.documentElement.classList.remove('pf-hold')
        detach()
      }
      release.current = unlock
      // escape hatches while held: scroll / swipe back up, or the keyboard
      let ty = 0
      let holdY = 0
      // belt and braces: whatever moves the page while held, put it back
      const onScroll = () => { if (mode.current === 'film' && Math.abs(window.scrollY - holdY) > 1) window.scrollTo(0, holdY) }
      // while held, forward scrolling is swallowed; backward scrolling lets go
      const onWheel = (e: WheelEvent) => {
        if (e.deltaY < -8) { unlock(); getLenis()?.scrollTo(window.scrollY - window.innerHeight * 0.4) }
        else e.preventDefault()
      }
      const onTouchStart = (e: TouchEvent) => { ty = e.touches[0].clientY }
      const onTouchMove = (e: TouchEvent) => { if (e.touches[0].clientY - ty > 40) unlock(); else e.preventDefault() }
      const onKey = (e: KeyboardEvent) => {
        if (['Escape', 'ArrowUp', 'PageUp', 'Home'].includes(e.key)) unlock()
        else if ([' ', 'ArrowDown', 'PageDown', 'End'].includes(e.key)) e.preventDefault()
      }
      const attach = () => {
        window.addEventListener('wheel', onWheel, { passive: false })
        window.addEventListener('touchstart', onTouchStart, { passive: true })
        window.addEventListener('touchmove', onTouchMove, { passive: false })
        window.addEventListener('keydown', onKey)
        window.addEventListener('scroll', onScroll)
      }
      const detach = () => {
        window.removeEventListener('wheel', onWheel)
        window.removeEventListener('touchstart', onTouchStart)
        window.removeEventListener('touchmove', onTouchMove)
        window.removeEventListener('keydown', onKey)
        window.removeEventListener('scroll', onScroll)
      }
      const st = ScrollTrigger.create({
        trigger: root.current,
        start: 'top top',
        onEnter: (self) => {
          const v = film.current
          if (mode.current !== 'wait' || !v) return
          mode.current = 'film'
          getLenis()?.stop()
          // settle exactly on the section (after this scroll tick has finished)
          const snap = () => { getLenis()?.scrollTo(self.start, { immediate: true, force: true }); if (!getLenis()) window.scrollTo(0, self.start) }
          holdY = self.start
          snap(); requestAnimationFrame(snap)
          document.documentElement.classList.add('pf-hold')
          setLocked(true)
          setActive(0)
          v.currentTime = 0
          // never trap anyone: if the film can't play, hand the scroll straight back
          v.play().catch(unlock)
          attach()
        },
      })
      return () => { st.kill(); unlock(); detach() }
    })
    const ctx = gsap.context(() => {
      gsap.fromTo('.pf-frame', { rotateX: 9, y: 70, scale: 0.96, opacity: 0 }, {
        rotateX: 0, y: 0, scale: 1, opacity: 1, ease: 'none',
        scrollTrigger: { trigger: root.current, start: 'top 85%', end: 'top 10%', scrub: 1 },
      })
      gsap.from('.pf-head > *', { y: 30, opacity: 0, stagger: 0.08, duration: 1.1, ease: 'expo.out', scrollTrigger: { trigger: root.current, start: 'top 70%' } })
    }, root)
    return () => { ctx.revert(); mm.revert() }
  }, [n])

  // one clock for the film: while held it plays straight through and drives the tabs;
  // afterwards the active tab's chapter loops
  useEffect(() => {
    const v = film.current
    if (!v) return
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) { v.pause(); v.currentTime = active * CHAPTER + 5.5; return }
    let id = 0
    const tick = () => {
      const t = v.currentTime
      let i = activeRef.current
      if (mode.current === 'film') {
        i = Math.min(n - 1, Math.floor(t / CHAPTER))
        if (i !== activeRef.current) { activeRef.current = i; setActive(i) }
        if (v.ended || t >= n * CHAPTER - 0.1) release.current()
      } else {
        const a = i * CHAPTER, z = a + CHAPTER - 0.06
        if (t >= z || t < a - 0.2) v.currentTime = a
      }
      const local = Math.max(0, Math.min(CHAPTER, v.currentTime - i * CHAPTER))
      if (bar.current) bar.current.style.transform = `scaleX(${local / CHAPTER})`
      if (tc.current) tc.current.textContent = `${fmt(local)} / ${fmt(CHAPTER)}`
      setProg((p) => (Math.abs(p - local / CHAPTER) > 0.02 ? local / CHAPTER : p))
      id = requestAnimationFrame(tick)
    }
    id = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(id)
  }, [n, active])

  // only spend decode time while the section is on screen
  useEffect(() => {
    const v = film.current
    if (!v) return
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) v.play().catch(() => {}); else if (mode.current !== 'film') v.pause() })
    io.observe(v)
    return () => io.disconnect()
  }, [])

  const jump = (i: number) => {
    setActive(i)
    activeRef.current = i
    const v = film.current
    if (v) { v.currentTime = i * CHAPTER + 0.01; v.play().catch(() => {}) }
  }

  const tab = platform.tabs[active]
  const Panel = panels[active]
  void Panel

  return (
    <section ref={root} id="platform" className="relative min-h-[100svh] motion-reduce:py-24">
      <div className="flex min-h-[100svh] flex-col justify-center pt-16 pb-6 motion-reduce:h-auto lg:pt-20">
        <div className="mx-auto w-full max-w-[1180px] px-5">
          <div className="pf-head flex flex-col items-start justify-between gap-5 lg:flex-row lg:items-end lg:gap-6">
            <div>
              
              <h2 className="max-w-[16ch] text-[clamp(1.9rem,4.4vw,4.2rem)] font-medium leading-[0.98] tracking-[-0.045em]">{platform.title}</h2>
            </div>
            <div className="flex w-full gap-2 lg:w-auto">
              {platform.tabs.map((t, i) => (
                <button key={t.k} onClick={() => jump(i)} className="group flex-1 text-left lg:w-[120px] lg:flex-none">
                  <span className="relative block h-[2px] overflow-hidden rounded-full bg-white/10">
                    <span className="absolute inset-y-0 left-0 bg-[linear-gradient(90deg,#ff5a1f,#ffd2b0)] transition-[width] duration-150" style={{ width: i < active ? '100%' : i === active ? `${Math.max(prog, 0.02) * 100}%` : '0%' }} />
                  </span>
                  <span className={`mt-2.5 block text-[15px] transition-colors ${i === active ? 'text-paper' : 'text-paper/40 group-hover:text-paper/70'}`}>{t.k}</span>
                </button>
              ))}
            </div>
          </div>

          {/* the lit frame */}
          <div className="relative mt-5 [perspective:1600px] sm:mt-8 lg:mt-14">
            {/* soft overhead light falling on the panel (no beam, no outline) */}
            <span aria-hidden="true" className="pointer-events-none absolute -top-40 left-1/2 h-72 w-[80%] -translate-x-1/2 rounded-[50%] bg-[radial-gradient(closest-side,rgba(255,200,160,0.10),transparent)] blur-2xl" />
            <div className="pf-frame relative rounded-[22px] bg-[linear-gradient(180deg,#191110,#0c0706_40%)] p-1.5 shadow-[0_70px_120px_-50px_rgba(0,0,0,0.95),inset_0_1px_0_rgba(255,255,255,0.07),inset_0_0_0_1px_rgba(255,255,255,0.035)]">

              <div className="flex items-center justify-between rounded-t-[16px] border-b border-white/[0.06] px-4 py-2.5 text-[12.5px] text-paper/55">
                <span className="flex items-center gap-2"><span className="h-1.5 w-1.5 rounded-full bg-[#5fd394] shadow-[0_0_8px_#5fd394]" /> Turbo console · {tab.k}</span>
                {locked ? (
                  <button type="button" onClick={() => release.current()} className="rounded-full bg-white/[0.06] px-3 py-1 text-[13px] text-paper/80 transition hover:bg-white/[0.12] hover:text-paper">Skip film ↓</button>
                ) : (
                  <span className="tabular-nums">0{active + 1} / 0{n}</span>
                )}
              </div>
              <div className="grid gap-2 p-2 sm:gap-4 sm:p-3 md:grid-cols-[0.82fr_1.18fr] md:p-4">
                <AnimatePresence mode="wait">
                  <motion.div key={'t' + tab.k} initial={{ opacity: 0, x: -16 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: 10 }} transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }} className="flex flex-col justify-between rounded-[14px] px-2 pt-1 md:p-4">
                    <div>
                      <h3 className="text-[clamp(1.5rem,2.2vw,2rem)] font-medium leading-tight tracking-[-0.035em]">{tab.h}</h3>
                      <p className="mt-3 hidden text-[15px] leading-relaxed text-paper/62 md:block">{tab.d}</p>
                    </div>
                    <div className="mt-6 hidden flex-wrap gap-1.5 md:flex">
                      {tab.chips.map((c, k) => (
                        <motion.span key={c} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 + k * 0.05 }} className="rounded-full border border-white/[0.08] bg-white/[0.03] px-3 py-1.5 text-[12.5px] text-paper/75">{c}</motion.span>
                      ))}
                    </div>
                  </motion.div>
                </AnimatePresence>
                <div className="relative flex flex-col overflow-hidden rounded-[14px] bg-[#0d0706] lg:h-[420px]">
                  <div className="relative aspect-[16/10] w-full lg:aspect-auto lg:min-h-0 lg:flex-1">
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
                    {/* a soft vignette so the film sits inside the console glass */}
                    <span aria-hidden="true" className="pointer-events-none absolute inset-0 shadow-[inset_0_0_60px_rgba(0,0,0,0.55)]" />
                  </div>
                  {/* film-style player bar: the simulation plays at constant speed, on loop */}
                  <div className="flex items-center gap-3 border-t border-white/[0.06] px-4 py-2.5 text-[11.5px] text-paper/55">
                    <span className="grid h-6 w-6 place-items-center rounded-full bg-white/[0.06]"><span className="ml-0.5 h-0 w-0 border-y-[4px] border-l-[7px] border-y-transparent border-l-paper/80" /></span>
                    <span className="hidden sm:inline">{tab.k} · control room film</span>
                    <span className="relative h-[3px] flex-1 overflow-hidden rounded-full bg-white/10">
                      <span ref={bar} className="absolute inset-0 origin-left scale-x-0 bg-[linear-gradient(90deg,#ff5a1f,#ffd2b0)]" />
                    </span>
                    <span ref={tc} className="tabular-nums">00:00 / 00:08</span>
                  </div>
                </div>
              </div>
            </div>
            {/* the screen's own light, falling softly onto the floor */}
            <span aria-hidden="true" className="pointer-events-none absolute -bottom-16 left-[10%] right-[10%] h-24 rounded-[50%] bg-[radial-gradient(closest-side,rgba(255,120,60,0.14),transparent)] blur-xl" />
          </div>
        </div>
      </div>
    </section>
  )
}
