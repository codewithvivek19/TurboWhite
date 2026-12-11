import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import gsap from 'gsap'
import { solutions } from '../content'
import { SplitReveal } from '../components/ui/Reveal'
import { DitherGlow, LitCard } from '../components/ui/Lit'

/** Lacquered spiral (SVG) — echoes the snail shell; rotated by scroll. */
function Swirl() {
  const arms = 9
  const paths = Array.from({ length: arms }, (_, k) => {
    const off = (k / arms) * Math.PI * 2
    const outer: string[] = []
    const inner: string[] = []
    for (let i = 0; i <= 260; i++) {
      const th = (i / 260) * Math.PI * 4.2
      const r = 5 * Math.exp(0.34 * th)
      const w = r * 0.42
      const c = Math.cos(th + off), sn = Math.sin(th + off)
      outer.push(`${(500 + c * (r + w / 2)).toFixed(1)},${(500 + sn * (r + w / 2)).toFixed(1)}`)
      inner.push(`${(500 + c * (r - w / 2)).toFixed(1)},${(500 + sn * (r - w / 2)).toFixed(1)}`)
    }
    return 'M' + outer.join('L') + 'L' + inner.reverse().join('L') + 'Z'
  })
  return (
    <svg viewBox="0 0 1000 1000" className="sol-swirl absolute inset-0 h-full w-full" aria-hidden="true">
      <defs>
        <radialGradient id="swg" cx="50%" cy="50%" r="50%">
          <stop offset="0" stopColor="#fcdf68" />
          <stop offset=".18" stopColor="#ff5a1f" />
          <stop offset=".5" stopColor="#b3220f" />
          <stop offset="1" stopColor="#2a0705" />
        </radialGradient>
        <filter id="swb"><feGaussianBlur stdDeviation="8" /></filter>
      </defs>
      <circle cx="500" cy="500" r="500" fill="#1a0504" />
      {paths.map((d, k) => (
        <g key={k}>
          <path d={d} fill="#0e0201" opacity={0.9} transform="translate(10,14)" filter="url(#swb)" />
          <path d={d} fill="url(#swg)" />
          <path d={d} fill="none" stroke="#ffd2b0" strokeWidth={1.5} opacity={0.4} />
        </g>
      ))}
    </svg>
  )
}

/**
 * SOLUTIONS — "Flip a switch. Open a world."
 * Each vertical is a switch. Turning it on fires a packet of light down its
 * wire into the shell core; the core burns brighter with every live world.
 */


/**
 * Corona — real light leaving the core. Additive, flickering god-rays drawn on a
 * canvas: ~110 tapered rays of varied length and width, each breathing on its own
 * phase, plus a soft bloom and an anamorphic streak. Intensity follows the number
 * of live worlds (eased), so every switch visibly turns the light up.
 */
function Corona({ live }: { live: number }) {
  const cvs = useRef<HTMLCanvasElement>(null)
  const target = useRef(live)
  target.current = live
  useEffect(() => {
    const c = cvs.current!
    const ctx = c.getContext('2d')!
    const rnd = (k: number) => { const x = Math.sin(k * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x) }
    const RAYS = Array.from({ length: 110 }, (_, k) => ({
      a: (k / 110) * Math.PI * 2 + (rnd(k) - 0.5) * 0.05,
      len: 0.55 + Math.pow(rnd(k + 9), 2.2) * 0.45,          // fraction of the canvas radius
      w: 0.004 + rnd(k + 3) * 0.016,                           // half-width in radians at the root
      sp: 0.6 + rnd(k + 5) * 1.6,
      ph: rnd(k + 7) * 6.28,
      hot: rnd(k + 11) > 0.86,                                 // a few brighter, longer streamers
    }))
    let raf = 0, run = false, t = 0, last = performance.now(), cur = 0, dpr = 1
    const size = () => {
      dpr = Math.min(2, window.devicePixelRatio || 1)
      const r = c.getBoundingClientRect()
      c.width = Math.max(1, Math.round(r.width * dpr)); c.height = Math.max(1, Math.round(r.height * dpr))
    }
    size()
    const ro = new ResizeObserver(size); ro.observe(c)
    const draw = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000); last = now; t += dt
      cur += (target.current - cur) * Math.min(1, dt * 2.2)
      const I = cur / 4                                         // 0 … 1
      const W = c.width, H = c.height, cx = W / 2, cy = H / 2, R = Math.min(W, H) / 2
      ctx.clearRect(0, 0, W, H)
      if (I > 0.003) {
        ctx.globalCompositeOperation = 'lighter'
        const r0 = R * 0.17                                     // rays start just inside the core rim
        const rot = t * 0.035
        for (const ray of RAYS) {
          const flick = 0.55 + 0.45 * Math.sin(t * ray.sp + ray.ph) * Math.sin(t * ray.sp * 0.37 + ray.ph * 2)
          const len = r0 + (R - r0) * ray.len * (0.55 + 0.45 * I) * (ray.hot ? 1.12 : 1) * (0.9 + 0.1 * flick)
          const alpha = (ray.hot ? 0.5 : 0.26) * flick * Math.pow(I, 0.8)
          const a = ray.a + rot
          const w = ray.w * (0.7 + 0.6 * I)
          const g = ctx.createRadialGradient(cx, cy, r0, cx, cy, len)
          g.addColorStop(0, `rgba(255,246,236,${alpha})`)
          g.addColorStop(0.18, `rgba(255,206,160,${alpha * 0.8})`)
          g.addColorStop(0.5, `rgba(255,120,52,${alpha * 0.38})`)
          g.addColorStop(1, 'rgba(255,90,31,0)')
          ctx.fillStyle = g
          ctx.beginPath()
          ctx.moveTo(cx + Math.cos(a - w) * r0, cy + Math.sin(a - w) * r0)
          ctx.lineTo(cx + Math.cos(a) * len, cy + Math.sin(a) * len)
          ctx.lineTo(cx + Math.cos(a + w) * r0, cy + Math.sin(a + w) * r0)
          ctx.closePath(); ctx.fill()
        }
        // bloom: the air around the core lit up
        const b = ctx.createRadialGradient(cx, cy, r0 * 0.6, cx, cy, R * (0.5 + 0.35 * I))
        b.addColorStop(0, `rgba(255,232,210,${0.42 * I})`)
        b.addColorStop(0.35, `rgba(255,140,70,${0.22 * I})`)
        b.addColorStop(1, 'rgba(255,90,31,0)')
        ctx.fillStyle = b; ctx.fillRect(0, 0, W, H)
        // anamorphic streak, only when the house is full
        const s = Math.max(0, I - 0.75) * 4
        if (s > 0) {
          const breathe = 0.85 + 0.15 * Math.sin(t * 2.1)
          const h = ctx.createLinearGradient(0, cy, W, cy)
          h.addColorStop(0, 'rgba(255,120,60,0)'); h.addColorStop(0.5, `rgba(255,236,220,${0.55 * s * breathe})`); h.addColorStop(1, 'rgba(255,120,60,0)')
          ctx.fillStyle = h; ctx.fillRect(0, cy - 1.2 * dpr, W, 2.4 * dpr)
          const h2 = ctx.createRadialGradient(cx, cy, 0, cx, cy, R * 0.9)
          h2.addColorStop(0, `rgba(255,170,110,${0.18 * s})`); h2.addColorStop(1, 'rgba(255,90,31,0)')
          ctx.save(); ctx.translate(cx, cy); ctx.scale(1, 0.08); ctx.translate(-cx, -cy); ctx.fillStyle = h2; ctx.fillRect(0, 0, W, H); ctx.restore()
        }
        ctx.globalCompositeOperation = 'source-over'
      }
      if (run) raf = requestAnimationFrame(draw)
    }
    const io = new IntersectionObserver(([e]) => {
      if (e.isIntersecting && !run) { run = true; last = performance.now(); raf = requestAnimationFrame(draw) }
      else if (!e.isIntersecting) { run = false; cancelAnimationFrame(raf) }
    })
    io.observe(c)
    return () => { io.disconnect(); ro.disconnect(); cancelAnimationFrame(raf) }
  }, [])
  return <canvas ref={cvs} aria-hidden="true" className="pointer-events-none absolute left-1/2 top-1/2 h-[290%] w-[290%] -translate-x-1/2 -translate-y-1/2 mix-blend-screen" />
}


/**
 * A house chip that flips. Front: lacquered chip with its number. Back: the world's
 * art. Hover tilts it to show the edge; switching the world on throws it over.
 * Real thickness: stacked edge slices between the two faces.
 */
const CHIP_T = 6 // px thickness
function Coin({ i, on, hover, poster, focus }: { i: number; on: boolean; hover: boolean; poster: string; focus: readonly number[] }) {
  const tilt = on ? 180 + (hover ? -18 : 0) : hover ? 32 : 0
  return (
    <span aria-hidden="true" className="relative h-11 w-11 shrink-0 [perspective:420px]">
      {/* contact shadow on the card, squashes as the chip turns edge-on */}
      <span className="absolute -bottom-1.5 left-1/2 h-2 w-9 -translate-x-1/2 rounded-[50%] bg-black/70 blur-[3px] transition-transform duration-700" style={{ transform: `translateX(-50%) scaleX(${hover && !on ? 0.8 : 1})` }} />
      <span
        className="absolute inset-0 [transform-style:preserve-3d]"
        style={{ transform: `rotateY(${tilt}deg) rotateX(${hover ? -8 : 0}deg)`, transition: 'transform 0.95s cubic-bezier(.3,1.45,.45,1)' }}
      >
        {/* edge: slices of lacquer with the paper inlays running round */}
        {Array.from({ length: CHIP_T }, (_, k) => (
          <span key={k} className="absolute inset-0 rounded-full" style={{ transform: `translateZ(${k - CHIP_T / 2 + 0.5}px)`, background: 'repeating-conic-gradient(#8f180c 0 30deg, #f1e7dc 30deg 40deg, #8f180c 40deg 45deg)' }} />
        ))}
        {/* front: the house chip */}
        <span className="absolute inset-0 rounded-full [backface-visibility:hidden]" style={{ transform: `translateZ(${CHIP_T / 2}px)`, background: 'radial-gradient(circle at 34% 28%, #ff6a3d, #b3220f 46%, #5e0f08 100%)', boxShadow: 'inset 0 0 0 1px rgba(255,255,255,.18), inset 0 -3px 6px rgba(0,0,0,.45)' }}>
          <span className="absolute inset-0 rounded-full" style={{ background: 'repeating-conic-gradient(from 6deg, rgba(245,239,230,.95) 0 14deg, transparent 14deg 45deg)', WebkitMask: 'radial-gradient(closest-side, transparent 74%, #000 76%, #000 94%, transparent 96%)', mask: 'radial-gradient(closest-side, transparent 74%, #000 76%, #000 94%, transparent 96%)' }} />
          <span className="absolute inset-[24%] grid place-items-center rounded-full bg-[radial-gradient(circle_at_40%_30%,#a51d0e,#6d1209)] text-[10.5px] font-semibold tabular-nums text-paper/90 shadow-[inset_0_0_0_1px_rgba(245,239,230,.45)]">0{i + 1}</span>
          {/* specular */}
          <span className="absolute inset-0 rounded-full bg-[linear-gradient(135deg,rgba(255,255,255,.35),transparent_42%)]" />
        </span>
        {/* back: the world it opens */}
        <span className="absolute inset-0 overflow-hidden rounded-full bg-[#2a0b07] [backface-visibility:hidden]" style={{ transform: `rotateY(180deg) translateZ(${CHIP_T / 2}px)`, boxShadow: 'inset 0 0 0 2px rgba(255,90,31,.85), 0 0 18px rgba(255,90,31,.45)' }}>
          <img src={`/graphics/worlds/products-${poster}-480.webp`} alt="" width={480} height={600} loading="lazy" decoding="async" className="absolute left-1/2 top-1/2 h-auto w-[260%] max-w-none" style={{ translate: `-${focus[0]}% -${focus[1]}%` }} />
          <span className="absolute inset-0 rounded-full bg-[linear-gradient(135deg,rgba(255,255,255,.28),transparent_45%)]" />
        </span>
      </span>
    </span>
  )
}

const WORLD_COLORS = ['#ff5a1f', '#f5b14a', '#c42a12', '#fcdf68']
const ORBITS = [1.1, 1.19, 1.28, 1.37] // orbit diameter as a fraction of the core width
const ROW_H = 118 // px per switch row (desktop wiring geometry)

/** Split-flap style roll between two words. */
function Roll({ on, a, b }: { on: boolean; a: string; b: string }) {
  return (
    <span className="relative inline-block h-[1.25em] overflow-hidden align-bottom leading-[1.25em]">
      <span className="flex flex-col transition-transform duration-500 ease-[cubic-bezier(.65,0,.35,1)]" style={{ transform: `translateY(${on ? '-50%' : '0'})` }}>
        <span>{a}</span><span>{b}</span>
      </span>
    </span>
  )
}

function Clock({ since }: { since: number | null }) {
  const [, tick] = useState(0)
  useEffect(() => {
    if (since == null) return
    const id = setInterval(() => tick((v) => v + 1), 1000)
    return () => clearInterval(id)
  }, [since])
  const s = since == null ? 0 : Math.floor((Date.now() - since) / 1000)
  const f = (x: number) => String(x).padStart(2, '0')
  return <span className="tabular-nums">{f(Math.floor(s / 3600))}:{f(Math.floor(s / 60) % 60)}:{f(s % 60)}</span>
}

/** Instrument readout under the core: one channel per world. */
function Readout({ on, since }: { on: boolean[]; since: (number | null)[] }) {
  const all = on.every(Boolean)
  return (
    <div className={`relative z-10 mt-14 w-full max-w-[420px] overflow-hidden rounded-[16px] bg-[#0d0706] transition-shadow duration-700 md:ml-[12%] ${all ? 'shadow-[inset_0_0_0_1px_rgba(255,140,80,0.3),0_0_40px_-10px_rgba(255,90,31,0.45)]' : 'shadow-[inset_0_0_0_1px_rgba(255,255,255,0.06)]'}`}>
      {solutions.items.map((w, k) => (
        <div key={w.t} className="grid grid-cols-[14px_1fr_auto_74px] items-center gap-3 border-b border-white/[0.05] px-4 py-2.5 text-[12.5px] last:border-0">
          <span className="h-2 w-2 rounded-full transition-all duration-500" style={{ background: on[k] ? WORLD_COLORS[k] : 'rgba(255,255,255,0.15)', boxShadow: on[k] ? `0 0 10px ${WORLD_COLORS[k]}` : 'none' }} />
          <span className={`truncate transition-colors duration-500 ${on[k] ? 'text-paper' : 'text-paper/45'}`}>{w.t}</span>
          <span className={`w-[34px] text-right font-medium ${on[k] ? 'text-[#9ce6bb]' : 'text-paper/30'}`}><Roll on={on[k]} a="Off" b="Live" /></span>
          <span className={`text-right text-paper/45 transition-opacity duration-500 ${on[k] ? 'opacity-100' : 'opacity-30'}`}><Clock since={since[k]} /></span>
        </div>
      ))}
    </div>
  )
}

export default function Solutions() {
  const root = useRef<HTMLElement>(null)
  const [on, setOn] = useState([false, false, false, false])
  const [hover, setHover] = useState<number | null>(null)
  const live = on.filter(Boolean).length
  const [since, setSince] = useState<(number | null)[]>([null, null, null, null])

  const fire = (i: number) => {
    const next = !on[i]
    setOn((o) => o.map((v, k) => (k === i ? next : v)))
    setSince((t) => t.map((v, k) => (k === i ? (next ? Date.now() : null) : v)))
    if (!next) return
    const q = gsap.utils.selector(root)
    gsap.fromTo(q(`.sol-packet-${i}`), { strokeDashoffset: 0, opacity: 1 }, { strokeDashoffset: -1, duration: 0.9, ease: 'power2.in' })
    gsap.fromTo(q('.sol-core'), { scale: 1 }, { scale: 1.06, duration: 0.18, delay: 0.85, yoyo: true, repeat: 1, ease: 'power2.out' })
    gsap.fromTo(q('.sol-flash'), { opacity: 0.9, scale: 0.6 }, { opacity: 0, scale: 1.4, duration: 0.9, delay: 0.85, ease: 'expo.out' })
    // the world launches out of the core into its orbit
    gsap.fromTo(q(`.sol-planet-${i}`), { scale: 0, opacity: 0 }, { scale: 1, opacity: 1, duration: 0.9, delay: 0.95, ease: 'back.out(2.2)' })
    gsap.fromTo(q(`.sol-orbit-${i}`), { opacity: 0, scale: 0.6 }, { opacity: 1, scale: 1, duration: 0.8, delay: 0.9, ease: 'expo.out' })
    if (on.filter(Boolean).length === 3) {
      // full house
      gsap.fromTo(q('.sol-spark'), { opacity: 1, x: 0, y: 0, scale: 1 }, {
        opacity: 0, scale: 0.4, duration: 1.4, delay: 1.0, ease: 'expo.out', stagger: 0.01,
        x: (k: number) => Math.cos((k / 18) * Math.PI * 2) * (140 + (k % 3) * 40),
        y: (k: number) => Math.sin((k / 18) * Math.PI * 2) * (140 + (k % 3) * 40),
      })
      gsap.fromTo(q('.sol-house'), { opacity: 0, y: 10, scale: 0.9 }, { opacity: 1, y: 0, scale: 1, duration: 0.6, delay: 1.1, ease: 'back.out(2)' })
    }
  }

  useLayoutEffect(() => {
    const ctx = gsap.context(() => {
      gsap.to('.sol-swirl', { rotate: 160, ease: 'none', scrollTrigger: { trigger: root.current, start: 'top bottom', end: 'bottom top', scrub: true } })
      gsap.from('.sol-row', { x: -40, opacity: 0, stagger: 0.1, duration: 1.1, ease: 'expo.out', scrollTrigger: { trigger: '.sol-board', start: 'top 75%' } })
      gsap.from('.sol-core', { scale: 0.7, opacity: 0, duration: 1.6, ease: 'expo.out', scrollTrigger: { trigger: '.sol-board', start: 'top 75%' } })
      gsap.from('.sol-wire', { strokeDashoffset: 1, duration: 1.4, stagger: 0.1, ease: 'power2.inOut', scrollTrigger: { trigger: '.sol-board', start: 'top 70%' } })
    }, root)
    return () => ctx.revert()
  }, [])

  // wire geometry in a 1000 × (ROW_H*4) box: rows end at x=430, core centre at (760, mid)
  const HBOX = ROW_H * 4
  const wire = (i: number) => {
    const y = ROW_H * i + ROW_H / 2
    const cy = HBOX / 2 + (i - 1.5) * 26
    return `M430,${y} C560,${y} 600,${cy} 700,${cy}`
  }

  return (
    <section ref={root} id="solutions" className="relative overflow-hidden py-28 md:py-40">
      <div className="mx-auto max-w-[1300px] px-5 md:px-8">
        <div className="grid items-end gap-6 lg:grid-cols-[1fr_auto]">
          <div>
            <p className="eyebrow mb-5">The system</p>
            <SplitReveal text="Flip a switch. Open a world." className="max-w-[14ch] text-[clamp(2.4rem,5vw,4.8rem)] font-medium leading-[0.98] tracking-[-0.045em]" />
          </div>
          <p className="relative z-10 max-w-[32ch] text-[15.5px] leading-relaxed text-paper/60">Every vertical runs on the same wallet, ledger and compliance core. Turning one on is a switch, not a rebuild.</p>
        </div>

        <div className="sol-board relative mt-14">
          {/* wires (desktop) */}
          <svg viewBox={`0 0 1000 ${HBOX}`} preserveAspectRatio="none" className="pointer-events-none absolute inset-0 hidden h-full w-full md:block" aria-hidden="true">
            <defs>
              <linearGradient id="solWire" x1="0" x2="1">
                <stop offset="0" stopColor="#ff5a1f" stopOpacity="0.2" />
                <stop offset="1" stopColor="#ffd2b0" stopOpacity="0.9" />
              </linearGradient>
            </defs>
            {solutions.items.map((_, i) => (
              <g key={i}>
                <path d={wire(i)} pathLength={1} strokeDasharray="1" className="sol-wire" fill="none" stroke={on[i] ? 'url(#solWire)' : 'rgba(255,255,255,0.08)'} strokeWidth={on[i] ? 2 : 1.2} vectorEffect="non-scaling-stroke" style={{ transition: 'stroke 0.6s' }} />
                {/* packet of light that travels to the core when switched on */}
                <path d={wire(i)} pathLength={1} strokeDasharray="0.08 1" className={`sol-packet-${i}`} fill="none" stroke="#fff4ea" strokeWidth={4} strokeLinecap="round" vectorEffect="non-scaling-stroke" opacity={0} style={{ filter: 'drop-shadow(0 0 6px #ff8a4c)' }} />
              </g>
            ))}
          </svg>

          <div className="relative grid grid-cols-1 gap-4 md:grid-cols-[43%_1fr]">
            <div className="relative z-10 flex min-w-0 flex-col gap-3 md:gap-0">
              {solutions.items.map((s, i) => (
                <div key={s.t} onPointerEnter={() => setHover(i)} onPointerLeave={() => setHover(null)} className="sol-row min-w-0 md:flex md:h-[118px] md:items-center md:pr-6">
                  <LitCard as="div" className="w-full !rounded-[20px]">
                    <div className="flex items-center gap-4 p-4 md:p-5">
                      <Coin i={i} on={on[i]} hover={hover === i} poster={s.poster} focus={s.artFocus} />
                      <div className="min-w-0 flex-1">
                        <p className="text-[16px] font-medium tracking-[-0.02em]">{s.t}</p>
                        <p className="mt-0.5 truncate text-[13px] text-paper/50">{s.d}</p>
                      </div>
                      <button
                        role="switch"
                        aria-checked={on[i]}
                        aria-label={`Turn ${s.t} ${on[i] ? 'off' : 'on'}`}
                        onClick={() => fire(i)}
                        className={`group/lever relative h-12 w-12 shrink-0 rounded-full ${live === 0 && i === 0 ? 'animate-[solHint_1.6s_ease-in-out_infinite]' : ''}`}
                      >
                        {/* breaker lever: a slotted base plate and an arm that throws with weight */}
                        <span className="absolute inset-0 rounded-full bg-[radial-gradient(circle_at_50%_35%,#241614,#0e0807)] shadow-[inset_0_1px_0_rgba(255,255,255,0.08),inset_0_-4px_8px_rgba(0,0,0,0.6),0_6px_14px_-6px_rgba(0,0,0,0.8)]" />
                        <span className="absolute left-1/2 top-1/2 h-6 w-[5px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-black/70 shadow-[inset_0_1px_2px_rgba(0,0,0,0.9)]" />
                        <span className="absolute bottom-1/2 left-1/2 h-[19px] w-[3px] origin-bottom -translate-x-1/2 rounded-full bg-[linear-gradient(90deg,#9a8f88,#f5efe6,#8a7f78)] transition-transform duration-[650ms] ease-[cubic-bezier(.34,1.7,.64,1)]" style={{ transform: `translateX(-50%) rotate(${on[i] ? 38 : -38}deg)` }}>
                          <span className={`absolute -left-[5.5px] -top-[7px] h-[14px] w-[14px] rounded-full transition-[background,box-shadow] duration-500 ${on[i] ? 'bg-[radial-gradient(circle_at_35%_30%,#fff4ea,#ff5a1f_55%,#7d140d)] shadow-[0_0_14px_rgba(255,90,31,0.8)]' : 'bg-[radial-gradient(circle_at_35%_30%,#e9e1d6,#6f6560_60%,#2a2322)]'}`} />
                        </span>
                        <span className={`absolute bottom-1.5 left-1/2 h-1 w-1 -translate-x-1/2 rounded-full transition-colors duration-500 ${on[i] ? 'bg-[#5fd394] shadow-[0_0_6px_#5fd394]' : 'bg-white/15'}`} />
                      </button>
                    </div>
                  </LitCard>
                </div>
              ))}
            </div>

            {/* the core */}
            <div className="relative flex min-h-[420px] flex-col items-center justify-center md:min-h-0">
              <div className="sol-core relative aspect-square w-[min(380px,80vw)] md:ml-[12%] md:w-[min(380px,30vw)]">
                <DitherGlow className="-inset-[30%]" style={{ opacity: 0.25 + live * 0.15 }} />
                <div className="absolute inset-0 overflow-hidden rounded-full shadow-[0_0_0_1px_rgba(255,255,255,0.06),0_40px_120px_-20px_rgba(255,90,31,0.45)] transition-[filter] duration-700" style={{ filter: `brightness(${0.45 + live * 0.16}) saturate(${0.7 + live * 0.1})` }}>
                  <Swirl />
                </div>
                {/* full house: the core ignites into a small sun */}
                <span aria-hidden="true" className={`pointer-events-none absolute inset-[12%] rounded-full transition-opacity duration-[1200ms] ${live === 4 ? 'opacity-100' : 'opacity-0'}`}>
                  <span className="absolute inset-[18%] rounded-full [animation:solSun_2.8s_ease-in-out_infinite]" style={{ background: 'radial-gradient(closest-side, #ffffff, #fff1e2 22%, #ffc08f 42%, rgba(255,110,50,0.6) 66%, transparent)', mixBlendMode: 'screen' }} />
                </span>
                <Corona live={live} />
                <span className="sol-flash pointer-events-none absolute inset-[20%] rounded-full bg-[radial-gradient(closest-side,#fff4ea,rgba(255,140,80,0.6),transparent)] opacity-0" />
                {/* progress ring: one segment per world */}
                <svg viewBox="0 0 100 100" className="pointer-events-none absolute -inset-[6%] h-[112%] w-[112%] -rotate-90" aria-hidden="true">
                  {[0, 1, 2, 3].map((k) => (
                    <circle key={k} cx="50" cy="50" r="48" fill="none" pathLength={100} strokeDasharray="22 78" strokeDashoffset={-k * 25 - 1.5} strokeWidth="1.2" strokeLinecap="round" stroke={on[k] ? WORLD_COLORS[k] : 'rgba(255,255,255,0.1)'} style={{ transition: 'stroke 0.6s', filter: on[k] ? `drop-shadow(0 0 4px ${WORLD_COLORS[k]})` : 'none' }} />
                  ))}
                </svg>
                {/* orbits + worlds */}
                {solutions.items.map((w, k) => (
                  <div key={w.t} className={`sol-orbit-${k} pointer-events-none absolute left-1/2 top-1/2 rounded-full ${on[k] ? '' : 'opacity-0'}`} style={{ width: `${ORBITS[k] * 100}%`, height: `${ORBITS[k] * 100}%`, transform: 'translate(-50%,-50%)', boxShadow: 'inset 0 0 0 1px rgba(255,255,255,0.05)' }}>
                    <div className="absolute inset-0" style={{ animation: `solSpin ${16 + k * 7}s linear infinite`, animationDelay: `${-k * 3}s` }}>
                      {/* comet trail behind the world */}
                      <span aria-hidden="true" className="absolute inset-0 rounded-full" style={{ background: `conic-gradient(from 0deg, transparent 0deg 290deg, ${WORLD_COLORS[k]}00 290deg, ${WORLD_COLORS[k]}cc 360deg)`, WebkitMask: 'radial-gradient(closest-side, transparent calc(100% - 2.5px), #000 calc(100% - 2px), #000 100%, transparent 100%)', mask: 'radial-gradient(closest-side, transparent calc(100% - 2.5px), #000 calc(100% - 2px), #000 100%, transparent 100%)', filter: 'blur(0.4px)' }} />
                      <span className={`sol-planet-${k} absolute left-1/2 top-0 -translate-x-1/2 -translate-y-1/2 ${on[k] ? '' : 'opacity-0'}`}>
                        <span className="block h-3.5 w-3.5 rounded-full" style={{ background: `radial-gradient(circle at 35% 30%, #fff4ea, ${WORLD_COLORS[k]} 55%, #2a0b07)`, boxShadow: `0 0 16px ${WORLD_COLORS[k]}` }} />
                      </span>
                    </div>
                  </div>
                ))}
                {/* full-house sparks */}
                {Array.from({ length: 18 }).map((_, k) => <span key={k} className="sol-spark pointer-events-none absolute left-1/2 top-1/2 h-1.5 w-1.5 rounded-[1px] bg-[#ffd2b0] opacity-0 shadow-[0_0_8px_#ff8a4c]" />)}
                <div className="absolute inset-0 grid place-items-center">
                  <div className="rounded-full bg-black/55 px-4 py-2 text-center shadow-[inset_0_0_0_1px_rgba(255,255,255,0.08)] backdrop-blur-md">
                    <p className="text-[22px] font-medium leading-none tracking-[-0.04em] tabular-nums">{live}<span className="text-paper/40">/4</span></p>
                    <p className="mt-1 text-[11.5px] text-paper/60">worlds live</p>
                  </div>
                </div>
              </div>
              <Readout on={on} since={since} />
              <style>{`@keyframes solSpin{to{transform:rotate(360deg)}}@keyframes solSun{0%,100%{transform:scale(.94);opacity:.85}50%{transform:scale(1.06);opacity:1}}@keyframes solHint{0%,100%{box-shadow:0 0 0 0 rgba(255,90,31,0)}50%{box-shadow:0 0 0 6px rgba(255,90,31,0.25)}}`}</style>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
