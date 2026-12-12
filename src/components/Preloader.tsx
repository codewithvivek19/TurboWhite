import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import gsap from 'gsap'
import { beamState } from './webgl/HeroBeam'

/**
 * TURBO GRAND PRIX — the preloader.
 *
 * The fastest snail on the internet races the page load.
 *   drop-in   the snail lands with squash & stretch and revs its engine
 *   race      it crawls (fast) along the track as assets really load, leaving
 *             a glowing, Bayer-dithered light trail and exhaust puffs
 *   boost     at 100% it crouches, the screen shakes, it rockets off-screen
 *   handover  the trail snaps up into a vertical beam exactly where the hero's
 *             light lands — the loader literally hands its light to the site
 *
 * Tap / click the snail to make it hop. Esc or the Skip button ends it.
 */

const LINES = [
  [0, 'Rolling onto the grid'],
  [0.2, 'Tyres warming up'],
  [0.4, 'Fuel in, shell polished'],
  [0.6, 'Engines up'],
  [0.8, 'Eyes on the lights'],
  [0.97, 'Lights out. Go, go, go!'],
] as const

const ASSETS = ['/graphics/snail-3d-sm.webp', '/graphics/lid-silk-dither.png', '/turbo-logo-light.png']
const MIN_MS = 2600

// 4×4 Bayer for the canvas dither
const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map((v) => (v + 0.5) / 16)

export default function Preloader({ onDone }: { onDone: () => void }) {
  const root = useRef<HTMLDivElement>(null)
  const cvs = useRef<HTMLCanvasElement>(null)
  const snail = useRef<HTMLDivElement>(null)
  const [line, setLine] = useState<string>(LINES[0][1])
  const state = useRef({ p: 0, real: 0, x: 0, boosting: false, done: false, t0: performance.now(), shake: 0, speed: 0, ext: 0, collapse: 0, beamX: 0 })

  // real loading: fonts + key images
  useEffect(() => {
    let n = 0
    const total = ASSETS.length + 1
    const bump = () => { n++; state.current.real = n / total }
    ASSETS.forEach((src) => { const i = new Image(); i.onload = i.onerror = bump; i.src = src })
    ;(document.fonts?.ready ?? Promise.resolve()).then(bump)
  }, [])

  useLayoutEffect(() => {
    const el = root.current!
    const c = cvs.current!
    const ctx = c.getContext('2d')!
    const S = state.current
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    let W = 0, H = 0, dpr = 1
    const resize = () => {
      dpr = Math.min(window.devicePixelRatio || 1, 2)
      W = window.innerWidth; H = window.innerHeight
      c.width = W * dpr; c.height = H * dpr
      c.style.width = W + 'px'; c.style.height = H + 'px'
    }
    resize()
    window.addEventListener('resize', resize)

    const track = () => {
      const sm = W < 768
      return { y: H * (sm ? 0.6 : 0.64), x0: W * (sm ? 0.06 : 0.08), x1: W * (sm ? 0.6 : 0.68) }
    }

    // exhaust puffs + boost streaks (pooled)
    const puffs: { x: number; y: number; vx: number; vy: number; life: number; r: number }[] = []
    const streaks: { x: number; y: number; len: number; v: number; life: number }[] = []

    const gctx = gsap.context(() => {
      // drop-in with squash & stretch
      gsap.set('.pl-snail', { xPercent: -50, yPercent: -330, scaleX: 0.85, scaleY: 1.2, transformOrigin: '50% 100%' })
      gsap.timeline({ delay: 0.15 })
        .to('.pl-snail', { yPercent: -88, duration: 0.55, ease: 'power3.in' })
        .to('.pl-snail', { scaleX: 1.22, scaleY: 0.78, duration: 0.09, ease: 'power2.out' })
        .to('.pl-snail', { scaleX: 1, scaleY: 1, duration: 0.7, ease: 'elastic.out(1.1, 0.35)' })
        .from('.pl-shadow', { scale: 0.2, opacity: 0, duration: 0.6, ease: 'power3.out' }, 0.25)
        .from('.pl-ui', { y: 14, opacity: 0, duration: 0.7, stagger: 0.06, ease: 'expo.out' }, 0.45)
    }, el)

    const boost = () => {
      if (S.boosting) return
      S.boosting = true
      setLine('Lights out. Go, go, go!')
      // lights out: the red lamps drop, the gantry flashes green
      el.querySelectorAll<HTMLElement>('.pl-lamp').forEach((l) => { l.classList.remove('on'); l.classList.add('go') })
      gsap.fromTo('.pl-go', { opacity: 0, scale: 0.8 }, { opacity: 1, scale: 1, duration: 0.25, ease: 'back.out(3)' })
      gsap.to('.pl-flag', { rotate: -14, duration: 0.12, yoyo: true, repeat: 5, ease: 'sine.inOut' })
      const { y } = track()
      // where the hero's beam will land
      const lid = document.querySelector('.mb-lidfront') as HTMLElement | null
      const r = lid?.getBoundingClientRect()
      const beamX = r && r.width > 0 ? r.left + r.width * beamState.impactT : W * 0.62

      const tl = gsap.timeline({
        onComplete: () => { S.done = true; onDone() },
      })
      tl.to('.pl-snail', { scaleX: 1.12, scaleY: 0.82, x: '-=18', duration: 0.28, ease: 'power2.out' })       // crouch
        .add(() => { S.shake = 1; for (let i = 0; i < 26; i++) streaks.push({ x: Math.random() * W, y: y - 140 + Math.random() * 220, len: 60 + Math.random() * 220, v: 30 + Math.random() * 40, life: 1 }) })
        .to('.pl-snail', { x: () => W * 1.1, scaleX: 1.55, scaleY: 0.9, filter: 'blur(3px)', duration: 0.5, ease: 'expo.in' }) // launch
        .to(S, { ext: 1, duration: 0.5, ease: 'expo.in' }, '<')
        .to('.pl-shadow', { opacity: 0, duration: 0.2 }, '<')
        .to('.pl-ui', { opacity: 0, y: -10, duration: 0.25, stagger: 0.02 }, '<')
        // handover: the hero is already staged underneath. The trail retracts to the exact x where
        // the hero's beam will fall, the loader dissolves, and the hero's own beam drops down that line.
        .add(() => {
          S.beamX = beamX
          ;(window as unknown as { __turboReady: boolean }).__turboReady = true
          window.dispatchEvent(new CustomEvent('turbo:ready'))
        })
        .to(S, { collapse: 1, duration: 0.34, ease: 'power3.inOut' }, '-=0.18')
        .to(el, { backgroundColor: 'rgba(7,4,4,0)', duration: 0.5, ease: 'power2.inOut' }, '<0.04')
        .to(el, { opacity: 0, duration: 0.32, ease: 'power1.in' }, '>-0.12')
    }

    const skip = () => {
      if (S.boosting) return
      S.boosting = true
      ;(window as unknown as { __turboReady: boolean }).__turboReady = true
      window.dispatchEvent(new CustomEvent('turbo:ready'))
      gsap.to(el, { opacity: 0, duration: 0.4, onComplete: () => { S.done = true; onDone() } })
    }
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') skip() }
    window.addEventListener('keydown', onKey)
    ;(el as unknown as { __skip: () => void }).__skip = skip

    let last = performance.now()
    let raf = 0
    const loop = (now: number) => {
      const dt = Math.min((now - last) / 1000, 0.05)
      last = now
      const tl = track()
      const t = (now - S.t0) / 1000

      // progress: never faster than real loading, never shorter than MIN_MS
      if (!S.boosting) {
        const timeCap = Math.min(1, (now - S.t0) / MIN_MS)
        const target = Math.min(S.real, timeCap)
        const prev = S.p
        S.p += (target - S.p) * Math.min(1, dt * 3.2)
        if (target >= 1 && S.p > 0.995) S.p = 1
        S.speed = (S.p - prev) / Math.max(dt, 1e-3)
        const cur = LINES.filter(([at]) => S.p >= at).pop()![1]
        setLine((l) => (l === cur ? l : cur))
        const num = el.querySelector('.pl-num') as HTMLElement
        num.textContent = String(Math.round(S.p * 100)).padStart(3, '0')
        const bar = el.querySelector('.pl-fill') as HTMLElement
        bar.style.transform = `scaleX(${S.p})`
        // start lights: one more red lamp for every fifth of the lap
        const lit = Math.min(5, Math.floor(S.p * 5.05))
        el.querySelectorAll<HTMLElement>('.pl-lamp').forEach((l, i) => l.classList.toggle('on', i < lit))
        const clock = el.querySelector('.pl-clock') as HTMLElement
        const ms = now - S.t0
        clock.textContent = `${String(Math.floor(ms / 60000)).padStart(2, '0')}:${String(Math.floor(ms / 1000) % 60).padStart(2, '0')}.${String(Math.floor(ms / 10) % 100).padStart(2, '0')}`
        if (S.p >= 1 && t > 0.9) boost()
      }

      // snail position along the track (+ engine idle wobble)
      const sx = tl.x0 + (tl.x1 - tl.x0) * S.p
      S.x = sx
      if (!S.boosting && snail.current) {
        const rev = Math.sin(t * 38) * 0.9 + Math.sin(t * 7) * 1.2
        gsap.set(snail.current, { left: sx, top: tl.y, rotate: Math.sin(t * 3.2) * 1.2 - S.speed * 2.5 })
        gsap.set('.pl-rev', { y: rev * 0.6 })
      }

      // ── canvas: dithered light trail, exhaust, boost streaks ──
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      ctx.clearRect(0, 0, W, H)
      const shake = S.shake
      if (shake > 0) {
        ctx.translate((Math.random() - 0.5) * 14 * shake, (Math.random() - 0.5) * 10 * shake)
        el.style.transform = `translate(${(Math.random() - 0.5) * 10 * shake}px, ${(Math.random() - 0.5) * 8 * shake}px)`
        S.shake = Math.max(0, shake - dt * 2.2)
        if (S.shake === 0) el.style.transform = ''
      }

      const cell = W < 768 ? 3 : 4
      const sw = snail.current?.offsetWidth ?? 200
      const tail0 = sx - sw * 0.12 + (W * 1.1 - sx) * S.ext
      // on boost the trail stretches after the snail, then collapses into the beam
      const from = tl.x0 + (S.beamX - tl.x0) * S.collapse
      const tailX = tail0 + (S.beamX - tail0) * S.collapse
      const ty = tl.y - 6
      // trail: a band of dithered light, hottest just behind the snail
      for (let x = from; x < tailX; x += cell) {
        const k = Math.min(1, (x - from) / Math.max(1, tailX - from) + S.ext * 0.4) // 0 far → 1 near
        const band = 5 + 16 * k + Math.sin(x * 0.02 + t * 2) * 2.5
        for (let yy = -band; yy <= band; yy += cell) {
          const ci = Math.floor(x / cell) & 3, cj = Math.floor((ty + yy) / cell) & 3
          const fall = 1 - Math.abs(yy) / (band + 1)
          const v = Math.pow(k, 0.75) * Math.pow(fall, 0.8) * (0.88 + 0.12 * Math.sin(t * 9 + x * 0.05)) * 1.15
          if (v > B4[cj * 4 + ci]) {
            const hot = v > 0.82
            ctx.fillStyle = hot ? '#fff1e2' : v > 0.55 ? '#ffb07a' : v > 0.3 ? '#ff5a1f' : '#9c1c0f'
            ctx.fillRect(x, ty + yy, cell - (hot ? 0 : 1), cell - (hot ? 0 : 1))
          }
        }
      }
      // hot core of the trail (smooth), so the dither reads as light, not noise
      if (tailX > from + 2) {
        const g = ctx.createLinearGradient(from, 0, tailX, 0)
        g.addColorStop(0, 'rgba(255,90,31,0)')
        g.addColorStop(0.7, 'rgba(255,120,60,0.55)')
        g.addColorStop(1, 'rgba(255,244,232,0.95)')
        ctx.fillStyle = g
        ctx.fillRect(from, ty - 1, tailX - from, 2)
        ctx.shadowColor = 'rgba(255,110,50,0.9)'; ctx.shadowBlur = 18
        ctx.fillRect(Math.max(from, tailX - 160), ty - 1, Math.min(160, tailX - from), 2)
        ctx.shadowBlur = 0
      }
      // exhaust puffs from behind the shell
      if (!S.boosting && Math.random() < 0.35 + S.speed * 2) {
        puffs.push({ x: sx - sw * 0.42, y: tl.y - sw * 0.32, vx: -40 - Math.random() * 60, vy: -10 - Math.random() * 25, life: 1, r: 2 + Math.random() * 3 })
      }
      for (let i = puffs.length - 1; i >= 0; i--) {
        const p = puffs[i]
        p.x += p.vx * dt; p.y += p.vy * dt; p.life -= dt * 1.2; p.r += dt * 6
        if (p.life <= 0) { puffs.splice(i, 1); continue }
        const n = Math.ceil(p.r / cell)
        for (let a = -n; a <= n; a++) for (let b = -n; b <= n; b++) {
          const dd = Math.hypot(a, b) / n
          if (dd > 1) continue
          const px = Math.floor((p.x + a * cell) / cell) * cell, py = Math.floor((p.y + b * cell) / cell) * cell
          if (p.life * (1 - dd) > B4[((py / cell) & 3) * 4 + ((px / cell) & 3)]) {
            ctx.fillStyle = p.life > 0.6 ? '#ffb07a' : '#7d2a1c'
            ctx.fillRect(px, py, cell - 1, cell - 1)
          }
        }
      }
      // boost streaks
      for (let i = streaks.length - 1; i >= 0; i--) {
        const s = streaks[i]
        s.x -= s.v * 60 * dt; s.life -= dt * 1.6
        if (s.life <= 0) { streaks.splice(i, 1); continue }
        const g = ctx.createLinearGradient(s.x, 0, s.x + s.len, 0)
        g.addColorStop(0, 'rgba(255,240,225,0)')
        g.addColorStop(1, `rgba(255,190,140,${s.life * 0.9})`)
        ctx.fillStyle = g
        ctx.fillRect(s.x, s.y, s.len, 2)
      }

      if (!S.done) raf = requestAnimationFrame(loop)
    }
    if (reduce) {
      gsap.delayedCall(0.6, skip)
    } else {
      raf = requestAnimationFrame(loop)
    }

    return () => {
      cancelAnimationFrame(raf)
      window.removeEventListener('resize', resize)
      window.removeEventListener('keydown', onKey)
      gctx.revert()
    }
  }, [onDone])

  const hop = () => {
    if (state.current.boosting) return
    gsap.timeline()
      .to('.pl-body', { scaleX: 1.15, scaleY: 0.85, duration: 0.08, ease: 'power2.out', overwrite: 'auto' })
      .to('.pl-body', { y: -46, scaleX: 0.9, scaleY: 1.12, duration: 0.22, ease: 'power2.out' })
      .to('.pl-body', { y: 0, scaleX: 1, scaleY: 1, duration: 0.5, ease: 'bounce.out' })
    gsap.fromTo('.pl-honk', { opacity: 0, y: 6, scale: 0.6 }, { opacity: 1, y: 0, scale: 1, duration: 0.3, ease: 'back.out(3)', yoyo: true, repeat: 1, repeatDelay: 0.6 })
  }

  return (
    <div
      ref={root}
      role="progressbar"
      aria-label="Loading Turbo White Label"
      className="fixed inset-0 z-[100] overflow-hidden bg-[#070404] text-paper"
      style={{ clipPath: 'circle(150% at 50% 50%)' }}
    >
      {/* dithered dot field + warm floor glow */}
      <div aria-hidden="true" className="absolute inset-0 opacity-50 [background-image:radial-gradient(rgba(255,120,60,0.22)_1px,transparent_1.4px)] [background-size:6px_6px] [mask-image:radial-gradient(80%_60%_at_45%_65%,#000,transparent)]" />
      <div aria-hidden="true" className="absolute inset-x-0 top-[64%] h-[40%] bg-[radial-gradient(60%_50%_at_40%_0%,rgba(255,90,31,0.16),transparent_70%)] max-md:top-[60%]" />

      <canvas ref={cvs} className="pointer-events-none absolute inset-0" />

      {/* the start gantry: five lamps fill red as the page loads, then go out together */}
      <div className="pl-ui absolute left-1/2 top-[13%] -translate-x-1/2 max-md:top-[17%]">
        <div className="relative flex gap-2.5 rounded-[18px] bg-[linear-gradient(180deg,#1a1110,#0d0807)] p-2.5 shadow-[0_30px_60px_-20px_rgba(0,0,0,0.9),inset_0_1px_0_rgba(255,255,255,0.07),inset_0_0_0_1px_rgba(255,255,255,0.05)] md:gap-3 md:p-3">
          {Array.from({ length: 5 }).map((_, i) => (
            <span key={i} className="pl-lamp grid h-9 w-9 place-items-center rounded-full bg-[#1f1413] shadow-[inset_0_2px_6px_rgba(0,0,0,0.9)] md:h-12 md:w-12">
              <span className="h-[62%] w-[62%] rounded-full" />
            </span>
          ))}
          <span className="pl-go pointer-events-none absolute -bottom-10 left-1/2 -translate-x-1/2 whitespace-nowrap text-[15px] font-semibold tracking-[-0.02em] text-[#7dffa8] opacity-0 [text-shadow:0_0_20px_rgba(95,211,148,0.8)]">Lights out</span>
        </div>
      </div>

      {/* track: tarmac line with rumble-strip kerbs, start line and a chequered finish */}
      <div className="pl-ui absolute left-[6%] right-[6%] top-[64%] max-md:top-[60%] md:left-[8%] md:right-[8%]">
        <div className="absolute inset-x-0 -top-px h-[2px] bg-white/[0.08]" />
        <div className="absolute inset-x-0 top-[6px] h-[7px] rounded-[2px] opacity-70 [background:repeating-linear-gradient(90deg,#c42a12_0_22px,#efe6dc_22px_44px)] [mask-image:linear-gradient(90deg,transparent,#000_8%,#000_92%,transparent)]" />
        <span className="absolute -top-[16px] left-0 h-[30px] w-[3px] rounded-full bg-paper/70" />
        <div className="pl-flag absolute -top-[86px] left-[60%] origin-bottom-left md:left-[68%]">
          <span className="absolute left-0 top-0 h-[90px] w-[3px] rounded-full bg-paper/80" />
          <span className="absolute left-[3px] top-0 block h-[34px] w-[52px] rounded-r-[3px] [background:conic-gradient(#f5efe6_25%,#140b0a_0_50%,#f5efe6_0_75%,#140b0a_0)_0_0/13px_13px] shadow-[0_8px_20px_rgba(0,0,0,0.5)] [animation:pl-wave_1.4s_ease-in-out_infinite]" />
        </div>
      </div>

      {/* the snail */}
      <div ref={snail} className="pl-snail absolute z-10 w-[clamp(132px,22vw,300px)]" style={{ left: '8%', top: '64%' }}>
        <div className="pl-shadow absolute -bottom-[6%] left-[8%] h-[14%] w-[84%] rounded-[50%] bg-[radial-gradient(closest-side,rgba(0,0,0,0.75),transparent)]" />
        <button type="button" onClick={hop} aria-label="Make the snail hop" className="pl-body relative block w-full origin-bottom cursor-pointer select-none outline-none">
          <span className="pl-rev block"><img src="/graphics/snail-3d-sm.webp" alt="" draggable={false} className="w-full drop-shadow-[0_18px_40px_rgba(255,90,31,0.35)]" /></span>
        </button>
        <span className="pl-honk pointer-events-none absolute -top-[6%] right-[-4%] rounded-full bg-paper px-3 py-1 text-[13px] font-semibold tracking-[-0.02em] text-void opacity-0">beep beep</span>
      </div>

      {/* the beam that hands off to the hero */}
      <div className="pl-beam pointer-events-none absolute top-0 z-20 h-[64%] w-[3px] -translate-x-1/2 bg-[linear-gradient(180deg,rgba(255,240,225,0.2),#fff6ec_60%,#fff)] opacity-0 shadow-[0_0_18px_4px_rgba(255,170,110,0.75),0_0_60px_16px_rgba(255,90,31,0.45)] max-md:h-[60%]" />

      {/* type */}
      <div className="pl-ui absolute left-5 top-5 flex items-center gap-2.5 md:left-10 md:top-8">
        <img src="/turbo-logo-light.png" alt="Turbo White Label" className="h-8 w-auto md:h-9" />
        <span className="ml-1 border-l border-white/10 pl-3 text-[15px] font-medium tracking-[-0.02em] text-paper/60">Grand Prix</span>
      </div>
      <p className="pl-ui absolute right-5 top-5 hidden text-right text-[13px] leading-snug text-paper/45 md:right-10 md:top-8 md:block">
        Car 01 · The fastest snail on the internet<br />is driving your platform in.
      </p>

      <div className="absolute bottom-6 left-5 right-5 flex items-end justify-between gap-6 md:bottom-10 md:left-10 md:right-10">
        <div className="pl-ui min-w-0">
          <p className="flex items-center gap-3 text-[15px] font-medium tracking-[-0.02em] text-paper/80"><span>{line}</span><span className="pl-clock tabular-nums text-[#ffb488]">00:00.00</span></p>
          <div className="mt-3 h-[3px] w-[min(320px,46vw)] overflow-hidden rounded-full bg-white/10">
            <div className="pl-fill h-full origin-left scale-x-0 rounded-full bg-[linear-gradient(90deg,#7d140d,#ff5a1f,#ffd2b0)]" />
          </div>
        </div>
        <div className="pl-ui text-right">
          <p className="pl-num text-[clamp(72px,17vw,220px)] font-medium leading-[0.78] tracking-[-0.06em] tabular-nums">000</p>
          <p className="mt-2 text-[14px] text-paper/55">% of lap one</p>
        </div>
      </div>

      <button
        type="button"
        onClick={() => (root.current as unknown as { __skip?: () => void })?.__skip?.()}
        className="pl-ui absolute bottom-6 left-1/2 -translate-x-1/2 rounded-full border border-white/10 px-3 py-1.5 text-[12px] text-paper/50 transition hover:text-paper max-md:hidden md:bottom-10"
      >
        Skip intro
      </button>
    </div>
  )
}
