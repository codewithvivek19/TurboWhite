import { useEffect, useId, useRef, useState, type ReactNode, type RefObject } from 'react'
import { useReducedMotion } from 'motion/react'
import clsx from 'clsx'
import { Volume2, VolumeX, X } from 'lucide-react'
import { Dust } from '../components/brand/Stage'
import { getLenis } from '../lib/smooth'

/* messages arrive in order, never two at once, however fast the page is scrolled */
let free = 0, due: { top: number; go: () => void }[] = []
const queue = (top: number, go: () => void) => { if (!due.length) setTimeout(() => { const all = due.sort((a, b) => a.top - b.top); due = []; all.forEach((m) => m.go()) }, 40); due.push({ top, go }) }
/** One message. Turbo's are typed first; the visitor's are simply sent. With reduced motion they are all already there. */
function Say({ me, film, children }: { me?: boolean; film?: boolean; children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null), calm = useReducedMotion(), [step, setStep] = useState<'wait' | 'type' | 'in'>('wait')
  useEffect(() => {
    if (calm) { setStep('in'); return }
    let a = 0, b = 0, gone = false
    const io = new IntersectionObserver((all) => { const e = all[all.length - 1]; 
      if (!e.isIntersecting && e.boundingClientRect.top > 0) return
      io.disconnect(); queue(e.boundingClientRect.top, () => {
        if (gone) return
        const now = performance.now(), past = e.boundingClientRect.top < 0, at = past ? now : Math.max(now, free), hold = me || past ? 0 : 420
        free = at + hold + 200; a = window.setTimeout(() => setStep('type'), at - now); b = window.setTimeout(() => setStep('in'), at - now + hold)
      })
    }, { rootMargin: '0px 0px -9% 0px' })
    io.observe(ref.current!); return () => { gone = true; io.disconnect(); clearTimeout(a); clearTimeout(b) }
  }, [calm, me])
  return (
    <div ref={ref} className={clsx('relative flex', me ? 'justify-end' : 'justify-start')} data-step={calm ? 'in' : step}>
      {!me && <span className="say-dots" aria-hidden="true"><i /><i /><i /></span>}
      <div className={clsx('say', me ? 'say-me' : 'say-us', film && 'say-film')}>{children}</div>
    </div>
  )
}

const quiet = { get: () => { try { return localStorage.getItem('film-sound') === 'off' } catch { return false } }, set: (v: boolean) => { try { localStorage.setItem('film-sound', v ? 'off' : 'on') } catch { /* a private window: it is only not remembered */ } } }
const LOUD = 0.8
/**
 * The film in its message. It plays with its music when it comes into view, once through, and stops when it leaves. A browser only allows sound
 * after the visitor has clicked, tapped or typed somewhere on the page; until then the film runs silent and the music joins at that first touch.
 * With motion reduced, or on a connection asked to save data, it waits to be opened.
 */
function Reel({ open, onOpen, reel }: { open: boolean; onOpen: (at: number) => void; reel: RefObject<HTMLButtonElement> }) {
  const ref = useRef<HTMLVideoElement>(null), calm = useReducedMotion(), [on, setOn] = useState(false), [loud, setLoud] = useState(false), kit = useRef({ seen: false, hush: quiet.get(), fade: 0 }), openNow = useRef(open)
  const level = (to: number, ms: number, then?: () => void) => {
    const v = ref.current!, k = kit.current, from = v.volume, t0 = performance.now(); cancelAnimationFrame(k.fade)
    const go = () => { const p = Math.min(1, (performance.now() - t0) / ms); v.volume = from + (to - from) * p; if (p < 1) k.fade = requestAnimationFrame(go); else then?.() }; go()
  }
  const sound = (yes: boolean) => { const v = ref.current!; if (yes) { v.muted = false; v.volume = 0.02; level(LOUD, 700) } else { cancelAnimationFrame(kit.current.fade); v.muted = true } setLoud(yes) }
  const start = () => {
    const v = ref.current!, k = kit.current; if (!k.seen || openNow.current || document.hidden || !v.paused) return
    /* never quite nothing: a browser takes zero for muted, lets the film start, and then stops it as the volume comes up */
    v.muted = k.hush; v.volume = 0.02
    v.play().then(() => { setLoud(!v.muted); if (!v.muted) level(LOUD, 900) }).catch(() => { v.muted = true; setLoud(false); v.play().catch(() => {}) })
  }
  useEffect(() => {
    const v = ref.current!, k = kit.current; if (calm || (navigator as { connection?: { saveData?: boolean } }).connection?.saveData) return
    let wait = 0
    /* not before the message itself has been sent */
    const sent = () => { clearTimeout(wait); if (!k.seen) return; if ((v.closest('[data-step]') as HTMLElement).dataset.step === 'in') start(); else wait = window.setTimeout(sent, 150) }
    const stop = () => { if (!v.paused) level(0, 260, () => v.pause()) }
    const io = new IntersectionObserver((all) => { const e = all[all.length - 1];  const now = e.isIntersecting; if (now === k.seen) return; k.seen = now; if (now) { if (v.ended) v.currentTime = 0; cancelAnimationFrame(k.fade); if (!v.paused) v.pause(); sent() } else { clearTimeout(wait); stop() } }, { threshold: 0.4 })
    io.observe(v)
    const touch = (e: Event) => { if ((e.target as Element).closest?.('.reel') || !k.seen || k.hush || openNow.current || v.paused || !v.muted || (navigator.userActivation && !navigator.userActivation.isActive)) return; sound(true) }
    const away = () => { if (document.hidden) v.pause(); else start() }
    for (const n of ['click', 'touchend', 'keydown']) document.addEventListener(n, touch, true); document.addEventListener('visibilitychange', away)
    return () => { io.disconnect(); clearTimeout(wait); cancelAnimationFrame(k.fade); v.pause(); for (const n of ['click', 'touchend', 'keydown']) document.removeEventListener(n, touch, true); document.removeEventListener('visibilitychange', away) }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [calm])
  useEffect(() => { openNow.current = open; if (open) { cancelAnimationFrame(kit.current.fade); ref.current!.pause() } else { kit.current.hush = quiet.get(); if (!calm) start() } }, [open]) // eslint-disable-line react-hooks/exhaustive-deps
  return (
    <div className="reel" data-on={on || undefined}>
      <video ref={ref} className="reel-pic" src="/film/turbo-540.mp4" poster="/film/turbo-poster.webp" playsInline preload="none" tabIndex={-1} aria-hidden="true" onPlaying={() => setOn(true)} onPause={() => setOn(false)} onEnded={() => { setOn(false); ref.current!.load() }} />
      <button ref={reel} type="button" className="reel-open" onClick={() => onOpen(on ? ref.current!.currentTime : 0)} aria-haspopup="dialog">
        <span className="reel-play" aria-hidden="true"><svg viewBox="0 0 24 24" width="30" height="30" fill="currentColor"><path d="M7 4.6c0-1 1.1-1.6 1.95-1.07l11 7.1a1.62 1.62 0 0 1 0 2.74l-11 7.1A1.27 1.27 0 0 1 7 19.4z" /></svg></span>
        <span className="reel-words"><b>Turbo in 29 seconds</b><span>Watch the film</span></span>
      </button>
      {on && <button type="button" className="reel-sound" data-loud={loud || undefined} onClick={() => { const yes = !loud; kit.current.hush = !yes; quiet.set(!yes); sound(yes) }}>
        {loud ? <Volume2 className="h-5 w-5" strokeWidth={2} aria-hidden="true" /> : <VolumeX className="h-5 w-5" strokeWidth={2} aria-hidden="true" />}<span>{loud ? 'Mute' : 'Turn sound on'}</span>
      </button>}
    </div>
  )
}

/** The film itself. It grows out of the message it was sent in, and goes back into it. */
function Player({ from, at, onClose }: { from: () => DOMRect | undefined; at: number; onClose: () => void }) {
  const ref = useRef<HTMLDialogElement>(null), calm = useReducedMotion(), small = useRef(matchMedia('(max-width: 767px), (max-height: 500px)').matches).current
  const move = (back: boolean) => {
    const d = ref.current, a = from(), f = d?.querySelector<HTMLElement>('.cinema-film'); if (!f || !a || calm) return
    const b = f.getBoundingClientRect(), small = { transform: `translate(${a.left - b.left}px, ${a.top - b.top}px) scale(${a.width / b.width}, ${a.height / b.height})` }, big = { transform: 'none' }
    return f.animate(back ? [big, small] : [small, big], { duration: back ? 320 : 560, easing: 'cubic-bezier(.22,1,.36,1)', fill: 'backwards' })
  }
  const close = () => {
    const d = ref.current; if (!d?.open || d.dataset.off) return
    d.dataset.off = '1'; d.querySelector('video')?.pause(); const m = move(true); if (m) m.onfinish = () => d.close(); else d.close()
  }
  useEffect(() => {
    const d = ref.current!; if (!d.open) d.showModal(); getLenis()?.stop(); document.documentElement.style.overflow = 'hidden'; move(false)
    const v = d.querySelector('video')!; v.currentTime = at; v.muted = quiet.get(); v.play().catch(() => {})
    return () => { getLenis()?.start(); document.documentElement.style.overflow = '' }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])
  return (
    <dialog ref={ref} className="cinema" aria-label="Turbo White Label, the film" onClose={onClose} onCancel={(e) => { e.preventDefault(); close() }} onClick={(e) => { if (e.target === e.currentTarget) close() }}>
      <div className="cinema-film">
        <video src={small ? '/film/turbo-540.mp4' : '/film/turbo-1080.mp4'} poster="/film/turbo-poster.webp" controls playsInline preload="auto" onVolumeChange={(e) => { if (!ref.current?.dataset.off) quiet.set(e.currentTarget.muted) }} />
      </div>
      <p className="cinema-note">The brands and figures on the phones are examples.</p>
      <button type="button" onClick={close} className="cinema-shut" aria-label="Close the film"><X className="h-5 w-5" strokeWidth={2} aria-hidden="true" /></button>
    </dialog>
  )
}

/** The offer as the few messages it takes to ask for it, and the answer sent back as a film. */
export default function Chat() {
  const id = useId(), [open, setOpen] = useState(false), reel = useRef<HTMLButtonElement>(null), at = useRef(0)
  return (
    <section aria-labelledby={`${id}t`} className="talk relative isolate overflow-hidden bg-[#0b0605] text-bone">
      <div className="absolute inset-0 -z-10 bg-[#0b0605]" aria-hidden="true"><div className="talk-sun" /><div className="stage-grain" /><Dust /></div>
      <div className="wrap">
        <h2 id={`${id}t`} className="t-section text-center">What do you want to open?</h2>
        <div className="chat mt-7 lg:mt-9">
          <Say me><p>I want to open a casino.</p></Say>
          <Say><p>Under your own name?</p></Say>
          <Say me><p>Yes. And a sportsbook later.</p></Say>
          <Say film>
            <p>Here’s how that looks.</p>
            <Reel open={open} reel={reel} onOpen={(t) => { at.current = t; setOpen(true) }} />
          </Say>
        </div>
      </div>
      <div className="lip" aria-hidden="true" />
      {open && <Player at={at.current} from={() => reel.current?.getBoundingClientRect()} onClose={() => { setOpen(false); reel.current?.focus({ preventScroll: true }) }} />}
    </section>
  )
}
