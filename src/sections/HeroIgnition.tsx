import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { scrollState } from '../lib/smooth'
import { AnimatePresence, motion } from 'motion/react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { hero } from '../content'
import Button from '../components/ui/Button'
import HeroBeam, { beamState } from '../components/webgl/HeroBeam'
import HeroConsole from './HeroConsole'

/**
 * TURBO IGNITION HERO
 * ───────────────────
 * Fey's MacBook screen-lift × Huly's light, staged as one causal shot.
 *
 * The MacBook is a real 3D model (CSS 3D faces in one preserve-3d world):
 * deck, keyboard well, trackpad, front lip, hinge, lid with bezel, notch and
 * a lit top edge. The console lives in the same world, so it peels off the
 * glass with rigid, physically plausible motion.
 *
 *   ignition  beam drops → strikes the lid's top edge → flash → screen boots
 *   peel      console lifts off the glass and floats back over the keys;
 *             the light follows it; the lens racks focus onto it
 *   rise      camera cranes down to eye level, console swings upright and
 *             comes to you while the MacBook falls away out of focus
 *   live      satellites dock; packets of light keep landing on its edge
 */

const LW = 680 // laptop width (model units, px)
const LD = 470 // deck depth
const LT = 15 // deck thickness
const LH = 442 // lid height
const BZ = { x: 14, t: 16, b: 18 } // bezel
const LID_TILT = 22 // degrees back from vertical (fully open)
const LID_CLOSED = -79 // a crack open: the lid rests just above the keys
const CW = 1080 // console design size
const CH = 675
const S0 = (LW - BZ.x * 2) / CW

/**
 * The rotating vertical, set like a slot reel: the word rolls up out of a
 * clipped window with a touch of motion blur, and the width eases to fit.
 */
function ReelWords({ words }: { words: string[] }) {
  const [i, setI] = useState(0)
  const sizer = useRef<HTMLSpanElement>(null)
  const [w, setW] = useState<number | undefined>(undefined)
  useEffect(() => {
    const id = setInterval(() => setI((v) => (v + 1) % words.length), 2600)
    return () => clearInterval(id)
  }, [words.length])
  useLayoutEffect(() => { if (sizer.current) setW(sizer.current.offsetWidth) }, [i])
  return (
    <span className="relative inline-block overflow-hidden align-bottom transition-[width] duration-500 [transition-timing-function:cubic-bezier(.22,1,.36,1)]" style={{ width: w, height: '1.08em' }}>
      <span ref={sizer} aria-hidden="true" className="invisible absolute whitespace-nowrap pr-[0.08em]">{words[i]}</span>
      <AnimatePresence initial={false}>
        <motion.span
          key={words[i]}
          className="accent absolute left-0 top-0 whitespace-nowrap pr-[0.08em]"
          aria-live="polite"
          initial={{ y: '100%', filter: 'blur(6px)' }}
          animate={{ y: '0%', filter: 'blur(0px)' }}
          exit={{ y: '-100%', filter: 'blur(6px)' }}
          transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
        >
          {words[i]}
        </motion.span>
      </AnimatePresence>
    </span>
  )
}

/** Rim light a surface receives from the beam: hot top edge, cooling down the sides. */
function Rim() {
  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-0 rounded-[inherit]">
      <span className="absolute -top-px left-[1%] right-[1%] h-[2px] rounded-full bg-[linear-gradient(90deg,transparent,rgba(255,150,90,0.3)_16%,rgba(255,196,150,0.85)_50%,#fff8f0_78%,rgba(255,180,130,0.8)_82%,rgba(255,110,80,0.35)_97%,transparent)]" />
      <span className="absolute -top-[10px] left-[22%] right-[6%] h-5 rounded-full bg-[radial-gradient(ellipse_at_78%_50%,rgba(255,170,110,0.5),transparent_70%)] blur-[8px]" />
      <span className="absolute -left-px top-0 h-[40%] w-[2px] bg-gradient-to-b from-[rgba(255,160,110,0.5)] to-transparent" />
      <span className="absolute -right-px top-0 h-[60%] w-[2px] bg-gradient-to-b from-[#ffe2cc] via-[rgba(255,95,120,0.45)] to-transparent" />
      <span className="absolute -right-[8px] top-0 h-[40%] w-3 bg-gradient-to-b from-[rgba(255,120,90,0.4)] to-transparent blur-[8px]" />
    </div>
  )
}

/** Approximate MacBook key layout (relative widths per row). */
const KEY_ROWS: number[][] = [
  Array(14).fill(1),
  [...Array(13).fill(1), 1.5],
  [1.5, ...Array(13).fill(1)],
  [1.8, ...Array(11).fill(1), 1.8],
  [2.35, ...Array(10).fill(1), 2.35],
  [1, 1, 1, 1.25, 5.2, 1.25, 1, 3],
]

function MacBook({ lidL, lidR }: { lidL: React.RefObject<HTMLSpanElement>; lidR: React.RefObject<HTMLSpanElement> }) {
  const alu = 'linear-gradient(180deg,#2b2423 0%,#211b1a 45%,#181312 100%)'
  return (
    <div className="mb-laptop absolute left-0 top-0 [transform-style:preserve-3d]">
      {/* floor: contact shadow + bounce light */}
      <div
        className="mb-face absolute"
        style={{ left: -LW * 0.72, top: LT, width: LW * 1.44, height: LD * 1.5, transformOrigin: '50% 0', transform: 'rotateX(90deg) translateZ(-1px)' }}
      >
        <div className="absolute inset-[8%] rounded-[50%] bg-[radial-gradient(closest-side,rgba(0,0,0,0.85),transparent)] blur-[18px]" />
        <div className="absolute left-[40%] top-[0%] h-[40%] w-[40%] rounded-[50%] bg-[radial-gradient(closest-side,rgba(255,110,50,0.14),transparent)] blur-[20px]" />
      </div>

      {/* deck (top face) */}
      <div
        className="mb-face absolute overflow-hidden rounded-b-[26px]"
        style={{ left: -LW / 2, top: 0, width: LW, height: LD, transformOrigin: '50% 0', transform: 'rotateX(90deg)', background: alu }}
      >
        <div className="absolute inset-0 opacity-60 [background:repeating-linear-gradient(90deg,rgba(255,255,255,0.018)_0_1px,transparent_1px_3px)]" />
        {/* speaker grilles */}
        {[0.035, 0.885].map((l) => (
          <div key={l} className="absolute top-[6%] h-[50%] w-[8%] opacity-70 [background-image:radial-gradient(rgba(0,0,0,0.75)_0.9px,transparent_1.2px)] [background-size:5px_5px]" style={{ left: `${l * 100}%` }} />
        ))}
        {/* keyboard well */}
        <div className="absolute left-[13%] right-[13%] top-[5%] flex h-[49%] flex-col gap-[5px] rounded-[10px] bg-[#0b0808] p-[6px] shadow-[inset_0_1px_3px_rgba(0,0,0,0.9)]">
          {KEY_ROWS.map((row, r) => (
            <div key={r} className="flex gap-[5px]" style={{ flex: r === 0 ? 0.55 : 1 }}>
              {row.map((w, i) => (
                <span key={i} className="rounded-[4px] bg-[linear-gradient(180deg,#1a1514,#121010)] shadow-[inset_0_1px_0_rgba(255,255,255,0.07),0_1px_0_rgba(0,0,0,0.8)]" style={{ flex: w }} />
              ))}
            </div>
          ))}
        </div>
        {/* trackpad */}
        <div className="absolute bottom-[7%] left-1/2 h-[33%] w-[42%] -translate-x-1/2 rounded-[12px] bg-[linear-gradient(180deg,#221c1b,#1a1514)] shadow-[inset_0_0_0_1px_rgba(255,255,255,0.06),inset_0_1px_0_rgba(255,255,255,0.05)]" />
        {/* light pool from the beam striking the lid, bouncing onto the deck */}
        <div className="mb-pool absolute inset-0 bg-[radial-gradient(ellipse_34%_30%_at_78%_0%,rgba(255,150,90,0.34),rgba(255,90,31,0.08)_55%,transparent_75%)] mix-blend-screen" />
        <div className="absolute inset-x-0 top-0 h-[10%] bg-gradient-to-b from-black/50 to-transparent" />
        <div className="mb-gap absolute inset-x-[6%] top-[70%] h-[34%] bg-[radial-gradient(ellipse_50%_55%_at_50%_30%,rgba(255,176,122,0.45),rgba(255,90,31,0.12)_55%,transparent_80%)] opacity-0 mix-blend-screen" />
      </div>

      {/* front lip */}
      <div
        className="mb-face absolute rounded-b-[14px]"
        style={{ left: -LW / 2, top: 0, width: LW, height: LT, transform: `translateZ(${LD}px)`, background: 'linear-gradient(180deg,#3a3130 0%,#1d1817 35%,#0e0b0a 100%)' }}
      >
        <span className="absolute left-1/2 top-0 h-[55%] w-[11%] -translate-x-1/2 rounded-b-[8px] bg-[#0b0908]" />
        <span className="absolute inset-x-[3%] top-0 h-px bg-[rgba(255,210,180,0.18)]" />
      </div>

      {/* hinge */}
      <div className="mb-face absolute rounded-full bg-[linear-gradient(180deg,#0d0a0a,#2a2322_55%,#0c0909)]" style={{ left: -LW * 0.42, top: -9, width: LW * 0.84, height: 11, transform: 'translateZ(-3px)' }} />

      {/* lid */}
      <div
        className="mb-lid absolute [transform-style:preserve-3d]"
        style={{ left: -LW / 2, top: -LH, width: LW, height: LH, transformOrigin: '50% 100%', transform: `rotateX(${LID_CLOSED}deg)` }}
      >
        {/* lit top edge (thickness) */}
        <div
          className="mb-face mb-lidedge absolute left-0 top-0 rounded-t-[4px]"
          style={{ width: LW, height: 6, transformOrigin: '50% 0', transform: 'rotateX(-90deg)', background: 'linear-gradient(90deg,#241e1d 0%,#5a463f 55%,#ffe4cf 78%,#6a4c40 92%,#241e1d 100%)' }}
        />
        {/* back shell (seen only at grazing angles) */}
        <div className="mb-face mb-back absolute inset-0 overflow-hidden rounded-[20px] [backface-visibility:hidden] [transform:translateZ(-6px)_rotateY(180deg)]" style={{ background: 'linear-gradient(200deg,#3a302e 0%,#231c1b 45%,#161110 100%)' }}>
          <div className="absolute inset-0 opacity-50 [background:repeating-linear-gradient(90deg,rgba(255,255,255,0.02)_0_1px,transparent_1px_3px)]" />
          {/* backlit mark: the screen's light glows through it */}
          <img src="/turbo-snail-hd.png" alt="" className="mb-mark absolute left-1/2 top-1/2 w-[17%] -translate-x-1/2 -translate-y-1/2 opacity-80 [filter:brightness(calc(0.35+var(--pw,1)*0.65))_drop-shadow(0_0_18px_rgba(255,110,50,0.55))]" />
          {/* where the beam rakes across the aluminium */}
          <div className="absolute inset-0 bg-[radial-gradient(ellipse_40%_30%_at_78%_100%,rgba(255,190,140,0.28),transparent_70%)]" />
        </div>
        {/* front: bezel + display */}
        <div className="mb-face mb-lidfront absolute inset-0 rounded-[20px] bg-[#050303] shadow-[inset_0_0_0_1.5px_#2c2523]">
          <span ref={lidL} className="absolute left-0 top-0 h-0 w-0" />
          <span ref={lidR} className="absolute right-0 top-0 h-0 w-0" />
          <div className="absolute overflow-hidden rounded-[7px] bg-black" style={{ left: BZ.x, right: BZ.x, top: BZ.t, bottom: BZ.b }}>
            <img src="/graphics/lid-silk-dither.png" alt="" className="h-wall absolute inset-0 h-full w-full object-cover [image-rendering:pixelated]" />
            {/* glass: ambient reflection + specular streak where the beam reflects */}
            <div className="absolute inset-0 bg-[linear-gradient(118deg,rgba(255,255,255,0.07)_0%,transparent_32%)]" />
            {/* the light trapped between glass and UI as it lifts away */}
            <div className="mb-seam absolute inset-0 opacity-0 mix-blend-screen" style={{ background: 'radial-gradient(70% 65% at 50% 45%, rgba(255,226,204,0.55), rgba(255,140,80,0.18) 50%, transparent 80%)' }} />
            <div className="mb-streak absolute inset-y-0 left-[78%] w-[90px] -translate-x-1/2 bg-[linear-gradient(90deg,transparent,rgba(255,215,180,0.16),transparent)] [mask-image:linear-gradient(180deg,#000,transparent_85%)]" />
            <div className="h-lidglow absolute inset-0 bg-[radial-gradient(ellipse_55%_55%_at_78%_0%,rgba(255,190,140,0.3),transparent_70%)] mix-blend-screen" />
          </div>
          {/* notch */}
          <span className="absolute left-1/2 top-0 h-[18px] w-[92px] -translate-x-1/2 rounded-b-[9px] bg-[#050303]">
            <span className="absolute left-1/2 top-[6px] h-[5px] w-[5px] -translate-x-1/2 rounded-full bg-[#14100f] ring-1 ring-[#221b1a]" />
          </span>
        </div>
      </div>
    </div>
  )
}

export default function HeroIgnition() {
  const [phone, setPhone] = useState(() => typeof window !== 'undefined' && window.innerWidth < 768)
  useEffect(() => {
    const mq = window.matchMedia('(max-width: 767px)')
    const on = () => setPhone(mq.matches)
    mq.addEventListener('change', on)
    return () => mq.removeEventListener('change', on)
  }, [])
  const root = useRef<HTMLElement>(null)
  const side = useRef<HTMLDivElement>(null)

  // keep the right-hand copy clear of the beam column at every width (the beam's x
  // depends on the lid's projected size, the copy's on the grid — they can collide)
  useEffect(() => {
    let id = 0, pad = -1
    const tick = () => {
      const el = side.current
      if (el && scrollState.y < window.innerHeight * 0.5) {
        let want = 0
        if (window.innerWidth >= 1024 && beamState.x > 0) {
          const left = el.getBoundingClientRect().left
          const clear = beamState.x + 36 // beam core + its halo
          if (clear > left - 8 && beamState.x < left + el.offsetWidth * 0.6) want = Math.min(140, Math.round(clear - left))
        }
        if (want !== pad) { pad = want; el.style.paddingLeft = want ? `${want}px` : '' }
      }
      id = requestAnimationFrame(tick)
    }
    id = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(id)
  }, [])
  const lidL = useRef<HTMLSpanElement>(null)
  const lidR = useRef<HTMLSpanElement>(null)
  const conL = useRef<HTMLSpanElement>(null)
  const conR = useRef<HTMLSpanElement>(null)

  useLayoutEffect(() => {
    const mm = gsap.matchMedia()
    const ctx = gsap.context(() => {
      const q = gsap.utils.selector(root)
      const copy = q('.h-copy')[0] as HTMLElement
      Object.assign(beamState, { drop: 0, flash: 0, power: 0.55, blend: 0, impactT: 0.78 })

      let cal = 0 // measured correction: projected lid top vs. intended lid top
      /** All staging derives from the live viewport + where the copy ends. */
      const geo = () => {
        const vw = window.innerWidth, vh = window.innerHeight
        const sm = vw < 768, md = vw >= 768 && vw < 1024
        const copyBottom = copy.offsetTop + copy.offsetHeight
        const lidTop = Math.max(copyBottom + (sm ? 26 : 46), vh * (sm ? 0.3 : 0.5))
        const maxLW = vw >= 1280 ? vw * 0.4 : vw >= 1024 ? vw * 0.44 : md ? vw * 0.62 : vw * 0.84
        const room = vh - lidTop - (sm ? 10 : 28)
        const S = Math.max(0.28, Math.min(0.76, maxLW / LW, room / (LH * 0.97 + (sm ? 0 : 80))))
        const hingeY = lidTop + LH * S * 0.97 + cal
        const _lidTop = lidTop
        const finalW = Math.min(1080, vw * (sm ? 0.94 : md ? 0.9 : 0.84), (vh - (sm ? 140 : 170)) * 1.6)
        const finalH = finalW * (CH / CW)
        const finalTop = vw < 1024 ? Math.max(96, (vh - finalH) / 2 + 20) : Math.max(112, Math.min(vh * 0.17, vh - finalH - 46))
        const sEnd = finalW / (S * CW)
        const Tl = (finalTop - hingeY) / S
        // closed, the laptop is all deck — dolly it up so it's framed, then let it settle as the lid opens
        const lift = Math.max(0, hingeY - vh * (sm ? 0.58 : 0.66))
        return { vw, vh, S, hingeY, sEnd, yEnd: Tl - CH + CH * sEnd, finalW, finalTop, lidTop: _lidTop, lift }
      }
      /** console glued to the lid's screen at lid angle `a` (degrees) */
      const onLid = (a: number) => {
        const r = (a * Math.PI) / 180
        return { transformOrigin: '50% 100%', rotateX: a, scale: S0, y: -BZ.b * Math.cos(r) - CH, z: -BZ.b * Math.sin(r) + 1.5 }
      }
      /** the console pulled straight off the open screen along its normal, by d px */
      const liftOff = (d: number) => {
        const r = (LID_TILT * Math.PI) / 180
        const b = onLid(LID_TILT)
        return { rotateX: LID_TILT, y: b.y - d * Math.sin(r), z: b.z + d * Math.cos(r) }
      }
      const lidAngle = { a: LID_CLOSED }
      const light = { lit: 0 } // 0 → 1 once the beam has struck (intro)
      /** everything that depends on how far the lid is open — including the light */
      const setLid = () => {
        const a = lidAngle.a
        const f = gsap.utils.clamp(0, 1, (a - LID_CLOSED) / (LID_TILT - LID_CLOSED))
        const L = light.lit
        gsap.set('.mb-lid', { rotateX: a })
        gsap.set('.h-console', { ...onLid(a), '--pw': 0.3 + 0.7 * f })
        gsap.set('.mb-gap', { opacity: L * (1 - f) })
        gsap.set('.mb-pool, .h-lidglow, .mb-streak', { opacity: L * f })
        gsap.set('.mb-mark', { opacity: 0.3 + 0.55 * L * (1 - f) })
        beamState.power = 0.55 + 0.45 * f // standby → full as the screen turns toward you
      }
      const place = () => {
        const g = geo()
        gsap.set('.mb-rig', { x: g.vw / 2, y: g.hingeY })
        gsap.set('.mb-world', { scale: g.S, transformOrigin: '0 0' })
        gsap.set('.h-floatwrap', { top: g.finalTop, width: g.finalW })
      }
      place()
      // perspective + camera tilt lift the lid's projected top; measure and correct once, at rest
      const calibrate = () => {
        if (window.scrollY > 4) return
        const lid = q('.mb-lidfront')[0] as HTMLElement | undefined
        if (!lid) return
        // measure with the camera at its resting pose (the intro dolly is still offset)
        const py = gsap.getProperty('.mb-par', 'y'), ps = gsap.getProperty('.mb-par', 'scale')
        const la = gsap.getProperty('.mb-lid', 'rotateX')
        const dy = gsap.getProperty('.mb-dolly', 'y')
        gsap.set('.mb-par', { y: 0, scale: 1 })
        gsap.set('.mb-dolly', { y: 0 })
        gsap.set('.mb-lid', { rotateX: LID_TILT })   // stage against the open lid, camera at rest
        cal += geo().lidTop - lid.getBoundingClientRect().top
        gsap.set('.mb-lid', { rotateX: la })
        gsap.set('.mb-dolly', { y: dy })
        gsap.set('.mb-par', { y: py, scale: ps })
        place()
      }
      calibrate()
      beamState.impactT = window.innerWidth < 768 ? 0.94 : window.innerWidth < 1024 ? 0.84 : 0.78
      // fonts change the copy height → re-stage once they're in
      document.fonts?.ready.then(() => { place(); calibrate(); ScrollTrigger.refresh() })
      gsap.set('.mb-world', { rotateX: -20 })
      setLid()
      gsap.set('.mb-dolly', { y: -geo().lift })
      gsap.set('.h-conrim', { opacity: 0 })

      // ── ignition: beam drops, strikes the lid, the screen boots ──
      const intro = gsap.timeline({ paused: true })
      intro
        // the beam falls from the nav aperture onto the closed lid (standby power)
        .to(beamState, { drop: 1, duration: 0.75, ease: 'power2.in' }, 0.05)
        .fromTo('.mb-par', { scale: 0.95, y: 26 }, { scale: 1, y: 0, duration: 2.6, ease: 'expo.out' }, 0)
        .set(beamState, { flash: 0.6 }, 0.8)
        .to(beamState, { flash: 0, duration: 1.4, ease: 'expo.out' }, 0.8)
        // the strike nudges the lid, it springs back; the screen wakes behind the gap
        .to(lidAngle, { a: LID_CLOSED + 2.2, duration: 0.08, ease: 'power2.out', onUpdate: setLid }, 0.8)
        .to(lidAngle, { a: LID_CLOSED, duration: 1.1, ease: 'elastic.out(1, 0.3)', onUpdate: setLid }, 0.88)
        .to(light, { lit: 1, duration: 1.2, ease: 'power2.out', onUpdate: setLid }, 0.85)
        // copy arrives after the light has landed
        .from('.h-line > span', { yPercent: 112, duration: 1.3, stagger: 0.08, ease: 'expo.out' }, 1.05)
        .from('.h-sub, .h-cta', { y: 18, opacity: 0, duration: 1.0, stagger: 0.08, ease: 'expo.out' }, 1.35)
      // the preloader hands its light over → ignite
      const ignite = () => intro.play()
      if ((window as unknown as { __turboReady?: boolean }).__turboReady) ignite()
      else window.addEventListener('turbo:ready', ignite, { once: true })

      window.addEventListener('resize', place)

      // ── physics: the rig has mass — scroll velocity tilts it, a spring brings it home ──
      const inX = gsap.quickTo('.mb-inert', 'rotateX', { duration: 1.1, ease: 'elastic.out(1, 0.45)' })
      const inY = gsap.quickTo('.mb-inert', 'y', { duration: 1.1, ease: 'elastic.out(1, 0.5)' })
      const tick = () => {
        const v = gsap.utils.clamp(-60, 60, scrollState.velocity)
        inX(-v * 0.09)
        inY(v * 0.35)
      }
      gsap.ticker.add(tick)

      mm.add('(pointer: fine)', () => {
        const rx = gsap.quickTo('.mb-par', 'rotateX', { duration: 1.4, ease: 'power3.out' })
        const ry = gsap.quickTo('.mb-par', 'rotateY', { duration: 1.4, ease: 'power3.out' })
        const onMove = (e: PointerEvent) => {
          rx(-((e.clientY / window.innerHeight) - 0.5) * 3)
          ry(((e.clientX / window.innerWidth) - 0.5) * 5)
        }
        window.addEventListener('pointermove', onMove)
        return () => window.removeEventListener('pointermove', onMove)
      })

      mm.add('(prefers-reduced-motion: no-preference)', () => {
        gsap.timeline({
          defaults: { ease: 'none' },
          scrollTrigger: { trigger: root.current, start: 'top top', end: 'bottom bottom', scrub: 1.1, invalidateOnRefresh: true, onRefresh: place },
        })
          // ── 1 · copy steps aside (no blur smear over the laptop) ──
          .to('.h-copy', { y: -60, opacity: 0, duration: 0.06, ease: 'power1.in' }, 0)
          // ── 2 · open: the lid swings up with mass, overshoots 4°, settles; light follows the angle ──
          .fromTo(lidAngle, { a: LID_CLOSED }, { a: LID_TILT + 4, duration: 0.15, ease: 'power2.inOut', onUpdate: setLid, immediateRender: false }, 0.03)
          .to(lidAngle, { a: LID_TILT, duration: 0.04, ease: 'power1.out', onUpdate: setLid }, 0.18)
          .fromTo('.mb-world', { rotateX: -20, z: 0 }, { rotateX: -15, z: 140, duration: 0.19, ease: 'power1.inOut' }, 0.03)   // camera pushes in
          .fromTo('.mb-dolly', { y: () => -geo().lift }, { y: 0, duration: 0.19, ease: 'power2.inOut' }, 0.03)
          // ── 3 · hold (0.22 → 0.28): the open laptop gets a beat ──
          // ── 4 · lift: the console eases straight off the glass along the screen's normal (a lit seam opens) ──
          .fromTo('.h-console', onLid(LID_TILT), { ...liftOff(70), duration: 0.1, ease: 'sine.inOut', immediateRender: false }, 0.26)
          .fromTo('.mb-seam', { opacity: 0 }, { opacity: 1, duration: 0.06 }, 0.27)
          .to('.mb-seam', { opacity: 0, duration: 0.16 }, 0.4)
          // the light hands over in the same breath: it slides from the lid's edge to the console's edge
          .to(beamState, { blend: 1, duration: 0.2, ease: 'sine.inOut' }, 0.3)
          .to('.mb-lidedge', { filter: 'brightness(0.45)', duration: 0.2, ease: 'sine.inOut' }, 0.3)
          .fromTo('.h-conrim', { opacity: 0 }, { opacity: 1, duration: 0.2, ease: 'sine.inOut' }, 0.3)
          .fromTo('.h-wall', { scale: 1.05, filter: 'brightness(0.5)' }, { scale: 1, filter: 'brightness(1.05)', duration: 0.3, ease: 'sine.inOut', immediateRender: false }, 0.3)
          // ── 5 · one continuous move: the camera cranes to eye level while the console rises to meet it.
          //       Every channel is monotonic (no flip, no overshoot) and shares one ease, so it glides. ──
          .to('.mb-world', { rotateX: 0, z: 0, duration: 0.5, ease: 'power2.inOut' }, 0.32)
          .to('.h-console', { rotateX: 0, z: 0, y: () => geo().yEnd, scale: () => geo().sEnd, duration: 0.5, ease: 'power2.inOut' }, 0.34)
          .fromTo('.h-sweep', { backgroundPosition: '140% 0' }, { backgroundPosition: '-40% 0', duration: 0.42, ease: 'sine.inOut' }, 0.4)
          // the laptop recedes below frame and out of focus while the console passes in front of it
          .to('.mb-laptop .mb-face', { filter: 'blur(1.4px)', duration: 0.12, ease: 'none' }, 0.34)
          .to('.mb-laptop', { y: () => geo().vh / geo().S * 0.55, z: -380, rotateX: 8, duration: 0.46, ease: 'power2.inOut' }, 0.38)
          .to('.mb-laptop .mb-face', { filter: 'blur(10px)', opacity: 0, duration: 0.26, ease: 'power1.in' }, 0.56)
          .to(beamState, { power: 0.9, duration: 0.3, ease: 'sine.inOut' }, 0.5)
          // ── 6 · settle: a soft pulse runs down the light as the console arrives ──
          .to(beamState, { flash: 0.32, duration: 0.03, ease: 'sine.out' }, 0.83)
          .to(beamState, { flash: 0, duration: 0.12, ease: 'sine.out' }, 0.86)
          .fromTo('.h-float-l', { opacity: 0, x: -60, y: 30 }, { opacity: 1, x: 0, y: 0, duration: 0.12, ease: 'power3.out' }, 0.84)
          .fromTo('.h-float-r', { opacity: 0, x: 60, y: -20 }, { opacity: 1, x: 0, y: 0, duration: 0.12, ease: 'power3.out' }, 0.87)
          .to({}, { duration: 0.08 })
      })

      mm.add('(prefers-reduced-motion: reduce)', () => {
        const g = geo()
        Object.assign(beamState, { drop: 1, blend: 1 })
        gsap.set('.mb-lid', { rotateX: LID_TILT })
        gsap.set('.h-console', { rotateX: 0, z: 0, y: g.yEnd, scale: g.sEnd })
        gsap.set('.mb-world', { rotateX: 0 })
        gsap.set('.mb-laptop', { autoAlpha: 0 })
        gsap.set('.h-conrim, .h-float-l, .h-float-r', { opacity: 1 })
      })

      return () => {
        window.removeEventListener('turbo:ready', ignite)
        gsap.ticker.remove(tick)
        window.removeEventListener('resize', place)
      }
    }, root)
    return () => { ctx.revert(); mm.revert() }
  }, [])

  return (
    <section ref={root} id="top" className="relative overflow-x-clip h-[360vh] md:h-[400vh] lg:h-[440vh]">
      <div className="sticky top-0 h-[100svh] overflow-hidden">
        {/* dark room */}
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 bg-[#060303]/80" />

        {/* ── 3D stage ── */}
        <div className="absolute inset-0 [perspective:2100px] [perspective-origin:50%_42%]">
          <div className="mb-rig absolute left-0 top-0 [transform-style:preserve-3d]">
            <div className="mb-par [transform-style:preserve-3d]">
              <div className="mb-inert [transform-style:preserve-3d]">
                <div className="mb-dolly [transform-style:preserve-3d]">
                <div className="mb-world [transform-style:preserve-3d]">
                  <MacBook lidL={lidL} lidR={lidR} />
                  {/* the console — same 3D world as the lid */}
                  <div className="h-console absolute rounded-[22px] bg-[#0b0605] shadow-[0_60px_140px_-30px_rgba(0,0,0,0.95),0_0_0_1px_rgba(255,255,255,0.04)] [backface-visibility:hidden] [filter:brightness(var(--pw,1))]" style={{ left: -CW / 2, top: 0, width: CW, height: CH }}>
                    <span ref={conL} className="absolute left-0 top-0 h-0 w-0" />
                    <span ref={conR} className="absolute right-0 top-0 h-0 w-0" />
                    <div className="relative h-full w-full overflow-hidden rounded-[21px]">
                      <HeroConsole compact={phone} />
                      <div aria-hidden="true" className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_44%_40%_at_78%_0%,rgba(255,170,110,0.24),rgba(255,90,31,0.07)_50%,transparent_75%)] mix-blend-screen" />
                      <div aria-hidden="true" className="h-sweep pointer-events-none absolute inset-0 bg-[linear-gradient(105deg,transparent_42%,rgba(255,235,220,0.09)_50%,transparent_58%)] [background-size:300%_100%]" />
                    </div>
                    {/* light grazing the glass edge: soft, physically-placed, no outline */}
                    <div aria-hidden="true" className="h-conrim pointer-events-none absolute inset-0 rounded-[inherit]">
                      <span className="absolute inset-x-[10%] top-0 h-px bg-[linear-gradient(90deg,transparent,rgba(255,214,186,0.35)_55%,rgba(255,240,228,0.75)_78%,rgba(255,214,186,0.3)_92%,transparent)]" />
                      <span className="absolute inset-x-0 top-0 h-[22%] rounded-t-[inherit] bg-[radial-gradient(ellipse_35%_100%_at_78%_0%,rgba(255,190,140,0.16),transparent_80%)]" />
                    </div>
                  </div>
                </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* light sits above the geometry (it lands on whatever is in front) */}
        <div className="pointer-events-none absolute inset-0 z-[5]">
          <HeroBeam from={{ left: lidL, right: lidR }} to={{ left: conL, right: conR }} />
        </div>

        {/* lens: vignette */}
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 z-[6] bg-[radial-gradient(120%_90%_at_50%_45%,transparent_55%,rgba(0,0,0,0.65)_100%)]" />

        {/* copy */}
        <div className="h-copy relative z-30 mx-auto grid max-w-[1240px] grid-cols-1 items-end gap-6 px-5 pt-28 md:gap-8 lg:grid-cols-[1.25fr_0.75fr] lg:gap-12 lg:pt-[15vh]">
          <div>
            <h1 className="text-[clamp(2.4rem,5vw,4.75rem)] font-medium leading-[0.95] tracking-[-0.05em]">
              <span className="h-line block overflow-hidden pb-[0.08em]"><span className="inline-block bg-[linear-gradient(105deg,#fff_30%,#ffe1cf_70%,#ffc6a3)] bg-clip-text text-transparent">The entire real‑money</span></span>
              <span className="h-line block overflow-hidden pb-[0.08em]"><span className="inline-block bg-[linear-gradient(105deg,#fff_30%,#ffe1cf_70%,#ffc6a3)] bg-clip-text text-transparent">stack for</span></span>
              <span className="h-line block pb-[0.1em]"><span className="inline-block"><ReelWords words={hero.words} /></span></span>
            </h1>
          </div>
          <div ref={side} className="lg:pb-2">
            {/* a hairline the light has just touched */}
            <span aria-hidden="true" className="h-sub relative mb-5 hidden h-px w-full max-w-[26rem] bg-white/[0.08] lg:block">
              <span className="absolute inset-y-0 left-0 w-1/3 bg-[linear-gradient(90deg,#ff5a1f,#ffd2b0,transparent)]" />
            </span>
            <p className="h-sub max-w-[26rem] text-[15px] leading-relaxed text-paper/70 md:text-[16px]">{hero.sub}</p>
            <div className="h-cta mt-6 flex flex-col items-start gap-3 sm:flex-row sm:flex-wrap sm:items-center md:mt-7 md:gap-4">
              <Button variant="glow">{hero.primary}</Button>
              <Button variant="ghost">{hero.secondary}</Button>
            </div>
          </div>
        </div>

        {/* satellites, docked around the console's final frame */}
        <div className="h-floatwrap pointer-events-none absolute left-1/2 z-[7] hidden -translate-x-1/2 xl:block" style={{ aspectRatio: '16 / 10' }}>
            {/* the player-facing side of the same platform: Nova Casino on a phone */}
            <div className="h-float h-float-l pointer-events-auto absolute -left-[13%] top-[30%] w-[196px] rounded-[34px] bg-[linear-gradient(160deg,#3a302e,#151110)] p-[7px] opacity-0 shadow-[0_40px_90px_-20px_rgba(0,0,0,0.9),inset_0_0_0_1px_rgba(255,255,255,0.08)]">
              <div className="relative overflow-hidden rounded-[28px] bg-[#0d0706]">
                <div className="flex items-center justify-between px-4 pb-1 pt-2.5 text-[9.5px] text-paper/70"><span>9:41</span><span className="h-[14px] w-[52px] rounded-full bg-black" /><span>5G</span></div>
                <div className="px-3.5 pb-3.5">
                  <div className="flex items-center justify-between">
                    <span className="flex items-center gap-1.5 text-[13px] font-semibold tracking-[-0.03em]"><span className="grid h-5 w-5 place-items-center rounded-[6px] bg-[#ff5a1f] text-[10px] text-[#160806]">N</span>Nova</span>
                    <span className="rounded-full bg-white/[0.07] px-2 py-0.5 text-[10.5px] tabular-nums">$248.20</span>
                  </div>
                  <div className="mt-3 overflow-hidden rounded-[14px] bg-[radial-gradient(120%_90%_at_80%_0%,#ff8a4c,#b3220f_55%,#2a0b07)] p-3">
                    <p className="text-[9.5px] text-paper/80">Weekend reload</p>
                    <p className="mt-0.5 text-[15px] font-semibold leading-tight tracking-[-0.03em]">50% up to $200</p>
                    <span className="mt-2 inline-block rounded-full bg-paper px-2.5 py-1 text-[9.5px] font-medium text-void">Claim</span>
                  </div>
                  <p className="mb-1.5 mt-3 text-[10px] text-paper/50">Popular now</p>
                  <div className="grid grid-cols-3 gap-1.5">
                    {['#ff5a1f', '#7d140d', '#f58220', '#c42a12', '#fcdf68', '#3a0a05'].map((c, i) => (
                      <span key={i} className="aspect-[3/4] rounded-[8px]" style={{ background: `linear-gradient(150deg, ${c}, #120807 85%)` }} />
                    ))}
                  </div>
                </div>
              </div>
            </div>
            {/* brand launch confirmation */}
            <div className="h-float h-float-r glass pointer-events-auto absolute -right-[9%] top-[16%] w-[236px] rounded-[18px] p-3.5 opacity-0" style={{ background: 'rgba(22,12,10,0.78)' }}>
              <div className="flex items-center gap-2.5">
                <span className="grid h-8 w-8 place-items-center rounded-[9px] bg-[#fcdf68] text-[12px] font-semibold text-[#160806]">V</span>
                <div>
                  <p className="text-[13px] font-medium leading-tight">Volt Lotto is live</p>
                  <p className="text-[11px] text-paper/50">voltlotto.com</p>
                </div>
                <span className="ml-auto h-2 w-2 rounded-full bg-[#5fd394] shadow-[0_0_10px_#5fd394]" />
              </div>
              <div className="mt-3 grid grid-cols-3 gap-2 border-t border-white/[0.07] pt-3 text-[10.5px]">
                <div><p className="text-paper/45">Brand kit</p><p className="mt-0.5">Applied</p></div>
                <div><p className="text-paper/45">Licence</p><p className="mt-0.5">Linked</p></div>
                <div><p className="text-paper/45">Launch</p><p className="mt-0.5 tabular-nums">11m 42s</p></div>
              </div>
            </div>
        </div>
        <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 bottom-0 z-[8] h-32 bg-gradient-to-t from-[#070404] to-transparent" />
      </div>
    </section>
  )
}
