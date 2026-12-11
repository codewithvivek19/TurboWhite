import { useLayoutEffect, useRef } from 'react'
import gsap from 'gsap'

/**
 * Control-room simulations — looping motion graphics that play at constant
 * speed, like a product film. Each sim owns one GSAP timeline (repeat: -1) and
 * reports progress to the player bar via `onProgress(p, seconds, duration)`.
 */

export type SimProps = { onProgress?: (p: number, t: number, d: number) => void }

function useSim(build: (tl: gsap.core.Timeline, q: (s: string) => Element[]) => void, onProgress?: SimProps['onProgress']) {
  const root = useRef<HTMLDivElement>(null)
  useLayoutEffect(() => {
    const ctx = gsap.context(() => {
      const tl = gsap.timeline({
        repeat: -1,
        repeatDelay: 0.4,
        defaults: { ease: 'power3.out' },
        onUpdate() { onProgress?.(tl.progress(), tl.time(), tl.duration()) },
      })
      build(tl, gsap.utils.selector(root))
    }, root)
    return () => ctx.revert()
  }, [])
  return root
}

const typeText = (tl: gsap.core.Timeline, el: Element | undefined, text: string, at: number | string, cps = 26) => {
  if (!el) return
  const o = { n: 0 }
  tl.set(el, { textContent: '' }, at)
  tl.to(o, { n: text.length, duration: text.length / cps, ease: 'none', onUpdate: () => { el.textContent = text.slice(0, Math.round(o.n)) } }, at)
}

/** A cursor that glides to targets and clicks. */
function Cursor() {
  return (
    <svg className="sim-cursor pointer-events-none absolute left-0 top-0 z-30 h-5 w-5 drop-shadow-[0_2px_6px_rgba(0,0,0,0.6)]" viewBox="0 0 20 20" aria-hidden="true">
      <path d="M3 2l13 7.5-6 1.4-2.6 5.8z" fill="#fff4ea" stroke="#120807" strokeWidth="1" />
    </svg>
  )
}

/* ───────────────────────── MARKETS ───────────────────────── */
export function MarketsSim({ onProgress }: SimProps) {
  const pts = [70, 66, 69, 60, 62, 52, 55, 44, 47, 38, 34, 36, 28]
  const line = pts.map((y, i) => `${i ? 'L' : 'M'}${i * 25},${y}`).join(' ')
  const root = useSim((tl, q) => {
    tl.set(q('.m-market'), { opacity: 0, y: 14 })
      .set(q('.m-pub'), { opacity: 1 })
      .set(q('.m-line'), { strokeDashoffset: 1 })
      .set(q('.m-bar'), { scaleX: 0 })
      .set(q('.m-trade'), { opacity: 0, x: 12 })
      .set(q('.sim-cursor'), { x: 300, y: 220, opacity: 0 })
      .set(q('.m-chip'), { opacity: 0, y: 6 })
    typeText(tl, q('.m-q')[0], 'Will the Fed cut rates in March?', 0.2)
    tl.to(q('.m-chip'), { opacity: 1, y: 0, stagger: 0.15, duration: 0.4 }, 1.6)
      .to(q('.sim-cursor'), { opacity: 1, duration: 0.2 }, 1.9)
      .to(q('.sim-cursor'), { x: 214, y: 118, duration: 0.8, ease: 'power2.inOut' }, 2.0)
      .to(q('.m-btn'), { scale: 0.94, duration: 0.08, yoyo: true, repeat: 1 }, 2.85)
      .to(q('.m-pub'), { opacity: 0, y: -10, duration: 0.4 }, 3.0)
      .to(q('.sim-cursor'), { opacity: 0, duration: 0.3 }, 3.0)
      .to(q('.m-market'), { opacity: 1, y: 0, duration: 0.6 }, 3.15)
      .to(q('.m-line'), { strokeDashoffset: 0, duration: 3.2, ease: 'none' }, 3.5)
      .to(q('.m-bar'), { scaleX: 1, duration: 0.5, stagger: 0.12 }, 3.6)
      .to(q('.m-trade'), { opacity: 1, x: 0, duration: 0.35, stagger: 0.55 }, 4.2)
      .to(q('.m-price'), { textContent: 64, snap: { textContent: 1 }, duration: 3.2, ease: 'none' }, 3.5)
      .to({}, { duration: 1.4 })
  }, onProgress)
  return (
    <div ref={root} className="relative h-full overflow-hidden text-[12.5px]">
      <Cursor />
      {/* composer */}
      <div className="m-pub absolute inset-x-3 top-3 rounded-[14px] border border-white/[0.08] bg-[#130a08] p-4">
        <p className="text-[11.5px] text-paper/45">New market</p>
        <p className="mt-2 min-h-[24px] text-[18px] font-medium tracking-[-0.02em]"><span className="m-q" /><span className="ml-0.5 inline-block h-5 w-[2px] animate-pulse bg-turbo align-middle" /></p>
        <div className="mt-3 flex flex-wrap gap-1.5">
          {['Resolves: federalreserve.gov', 'Closes: Mar 19, 18:00', 'Yes / No'].map((c) => <span key={c} className="m-chip rounded-full border border-white/10 px-2.5 py-1 text-[11.5px] text-paper/70">{c}</span>)}
        </div>
        <div className="mt-4 flex justify-end"><span className="m-btn rounded-[9px] bg-turbo px-4 py-2 text-[12.5px] font-medium text-void">Publish market</span></div>
      </div>
      {/* live market */}
      <div className="m-market absolute inset-3 grid grid-cols-[1.25fr_1fr] gap-3">
        <div className="flex flex-col rounded-[14px] border border-white/[0.07] bg-[#130a08] p-4">
          <div className="flex items-center justify-between">
            <p className="text-[14px] font-medium">Will the Fed cut rates in March?</p>
            <span className="flex items-center gap-1.5 text-[11px] text-[#9ce6bb]"><span className="h-1.5 w-1.5 rounded-full bg-[#5fd394]" />Live</span>
          </div>
          <p className="mt-3 text-[34px] font-medium leading-none tracking-[-0.04em]"><span className="m-price">50</span><span className="text-[18px] text-paper/45">¢ Yes</span></p>
          <svg viewBox="0 0 300 80" className="mt-auto h-[110px] w-full">
            <path d={line} pathLength={1} strokeDasharray="1" className="m-line" fill="none" stroke="#ff7a40" strokeWidth="2.2" vectorEffect="non-scaling-stroke" />
          </svg>
        </div>
        <div className="flex flex-col gap-1.5 rounded-[14px] border border-white/[0.07] bg-[#130a08] p-3 text-[11.5px] tabular-nums">
          <p className="flex justify-between text-paper/40"><span>Price</span><span>Size</span></p>
          {[[0.67, 0.4], [0.66, 0.8], [0.65, 0.3]].map(([p, w], i) => (
            <p key={i} className="relative flex justify-between py-0.5 text-[#ffab85]"><span className="m-bar absolute inset-y-0 right-0 origin-right bg-turbo/15" style={{ width: `${w * 100}%` }} /><span className="relative">{p}</span><span className="relative">{Math.round(w * 3000)}</span></p>
          ))}
          <p className="my-0.5 border-y border-white/10 py-1 text-center text-paper/80">0.645</p>
          {[[0.64, 0.6], [0.63, 1], [0.62, 0.45]].map(([p, w], i) => (
            <p key={i} className="relative flex justify-between py-0.5 text-[#9ce6bb]"><span className="m-bar absolute inset-y-0 right-0 origin-right bg-emerald-400/15" style={{ width: `${w * 100}%` }} /><span className="relative">{p}</span><span className="relative">{Math.round(w * 3000)}</span></p>
          ))}
          <div className="mt-auto space-y-1 border-t border-white/[0.06] pt-2">
            {['Yes · 120 @ 0.64', 'No · 80 @ 0.36', 'Yes · 300 @ 0.65'].map((t) => <p key={t} className="m-trade flex items-center gap-1.5 text-paper/70"><span className="h-1 w-1 rounded-full bg-turbo" />{t}</p>)}
          </div>
        </div>
      </div>
    </div>
  )
}

/* ───────────────────────── PACKS ───────────────────────── */
export function PacksSim({ onProgress }: SimProps) {
  const root = useSim((tl, q) => {
    tl.set(q('.p-pack'), { opacity: 1, scale: 1, rotate: 0, y: 0 })
      .set(q('.p-tear'), { scaleX: 0 })
      .set(q('.p-card'), { opacity: 0, y: 40, rotateY: 180, x: 0 })
      .set(q('.p-vault'), { opacity: 0.4 })
      .set(q('.p-count'), { textContent: 0 })
      .set(q('.p-hash'), { opacity: 0 })
      .to(q('.p-pack'), { rotate: 3, duration: 0.07, yoyo: true, repeat: 9, ease: 'none' }, 0.3)
      .to(q('.p-tear'), { scaleX: 1, duration: 0.7, ease: 'power2.in' }, 1.0)
      .to(q('.p-pack'), { y: 60, opacity: 0, scale: 0.9, duration: 0.5, ease: 'power2.in' }, 1.75)
      .to(q('.p-card'), { opacity: 1, y: 0, duration: 0.6, stagger: 0.18 }, 1.9)
      .to(q('.p-card'), { rotateY: 0, duration: 0.7, stagger: 0.25, ease: 'back.out(1.4)' }, 2.5)
      .to(q('.p-grail'), { boxShadow: '0 0 60px rgba(252,223,104,0.55)', duration: 0.6 }, 3.4)
      .to(q('.p-grail'), { x: 150, y: -6, scale: 0.55, duration: 0.9, ease: 'power3.inOut' }, 4.6)
      .to(q('.p-vault'), { opacity: 1, duration: 0.3 }, 5.3)
      .to(q('.p-count'), { textContent: 1, snap: { textContent: 1 }, duration: 0.2 }, 5.4)
      .to(q('.p-hash'), { opacity: 1, duration: 0.4 }, 5.7)
      .to({}, { duration: 1.6 })
  }, onProgress)
  const cards = [
    { t: 'Base', o: '78%', c: 'from-white/[0.08] to-white/[0.02] border-white/10' },
    { t: 'Grail', o: '0.4%', c: 'p-grail from-[#fcdf68]/50 via-[#ff5a1f]/35 to-[#7d140d]/60 border-[#fcdf68]/70' },
    { t: 'Rare', o: '6%', c: 'from-[#ff5a1f]/30 to-[#7d140d]/40 border-[#ff5a1f]/40' },
  ]
  return (
    <div ref={root} className="relative grid h-full place-items-center overflow-hidden rounded-[14px] bg-[radial-gradient(circle_at_50%_45%,rgba(252,223,104,0.12),transparent_60%)] [perspective:900px]">
      <div className="p-pack absolute h-[170px] w-[120px] overflow-hidden rounded-[12px] border border-[#ffb27a]/40 bg-[linear-gradient(140deg,#ff8a4c,#b3220f_55%,#2a0b07)] shadow-[0_20px_50px_rgba(0,0,0,0.6)]">
        <p className="absolute left-3 top-3 text-[12px] font-semibold">Nova · Series 1</p>
        <span className="p-tear absolute left-0 right-0 top-[22%] h-[3px] origin-left bg-[#fff4ea] shadow-[0_0_14px_#ffb27a]" />
      </div>
      <div className="flex gap-3 [transform-style:preserve-3d]">
        {cards.map((c) => (
          <div key={c.t} className={`p-card flex h-[150px] w-[100px] flex-col justify-between rounded-[11px] border bg-gradient-to-b p-2.5 [backface-visibility:hidden] ${c.c}`}>
            <span className="text-[12px] font-medium">{c.t}</span>
            <span className="text-[11px] text-paper/60">pull odds {c.o}</span>
          </div>
        ))}
      </div>
      <div className="p-vault absolute right-3 top-3 rounded-[10px] border border-white/10 bg-black/40 px-3 py-2 text-[11.5px]">Vault · <span className="p-count tabular-nums">0</span> item</div>
      <p className="p-hash absolute bottom-3 left-3 text-[11.5px] text-paper/55">seed 0x9f3c…a1 · server hash <span className="text-[#9ce6bb]">verified ✓</span></p>
    </div>
  )
}

/* ───────────────────────── LAUNCH ───────────────────────── */
export function LaunchSim({ onProgress }: SimProps) {
  const steps = ['Theme lobby', 'Cashier & receipts', 'Emails', 'Licence linked', 'Deploy · 4 regions']
  const root = useSim((tl, q) => {
    tl.set(q('.l-logo'), { scale: 0, rotate: -20 })
      .set(q('.l-sw'), { scale: 0 })
      .set(q('.l-step'), { opacity: 0.25 })
      .set(q('.l-tick'), { scale: 0 })
      .set(q('.l-bar'), { scaleX: 0 })
      .set(q('.l-live'), { opacity: 0, scale: 0.8 })
      .set(q('.l-prev'), { opacity: 0.25, filter: 'grayscale(1)' })
      .to(q('.l-logo'), { scale: 1, rotate: 0, duration: 0.6, ease: 'back.out(2)' }, 0.2)
      .to(q('.l-sw'), { scale: 1, duration: 0.35, stagger: 0.1, ease: 'back.out(2.5)' }, 0.6)
    typeText(tl, q('.l-dom')[0], 'play.novacasino.com', 1.0, 22)
    steps.forEach((_, i) => {
      tl.to(q('.l-step')[i], { opacity: 1, duration: 0.2 }, 2.0 + i * 0.55)
        .to(q('.l-tick')[i], { scale: 1, duration: 0.3, ease: 'back.out(3)' }, 2.3 + i * 0.55)
    })
    tl.to(q('.l-bar'), { scaleX: 1, duration: 2.7, ease: 'power1.inOut' }, 2.0)
      .to(q('.l-prev'), { opacity: 1, filter: 'grayscale(0)', duration: 0.8 }, 4.3)
      .to(q('.l-live'), { opacity: 1, scale: 1, duration: 0.45, ease: 'back.out(2)' }, 4.9)
      .to(q('.l-timer'), { textContent: 702, snap: { textContent: 1 }, duration: 2.9, ease: 'none', onUpdate() { const el = q('.l-timer')[0] as HTMLElement; const v = +(el.textContent || 0); el.dataset.v = String(v) } }, 2.0)
      .to({}, { duration: 1.6 })
  }, onProgress)
  return (
    <div ref={root} className="grid h-full grid-cols-[0.95fr_1.05fr] gap-3 text-[12.5px]">
      <div className="flex flex-col rounded-[14px] border border-white/[0.07] bg-[#130a08] p-4">
        <div className="flex items-center gap-3">
          <span className="l-logo grid h-10 w-10 place-items-center rounded-[10px] bg-turbo text-[16px] font-semibold text-void">N</span>
          <div className="flex gap-1.5">{['#ff5a1f', '#fcdf68', '#120807', '#f5efe6'].map((c) => <span key={c} className="l-sw h-5 w-5 rounded-full ring-1 ring-white/15" style={{ background: c }} />)}</div>
        </div>
        <p className="mt-3 rounded-[8px] border border-white/10 px-2.5 py-1.5 text-paper/75"><span className="l-dom" /></p>
        <div className="mt-3 space-y-1.5">
          {steps.map((s) => (
            <p key={s} className="l-step flex items-center gap-2">
              <span className="l-tick grid h-4 w-4 place-items-center rounded-full bg-[#5fd394] text-[9px] text-void">✓</span>{s}
            </p>
          ))}
        </div>
        <div className="mt-auto">
          <div className="h-1 overflow-hidden rounded-full bg-white/10"><div className="l-bar h-full origin-left bg-[linear-gradient(90deg,#ff5a1f,#ffd2b0)]" /></div>
          <p className="mt-1.5 flex justify-between text-[11px] text-paper/45"><span>Building production stack</span><span><span className="l-timer tabular-nums">0</span>s</span></p>
        </div>
      </div>
      <div className="l-prev relative overflow-hidden rounded-[14px] border border-white/10 bg-[#0d0807]">
        <div className="flex items-center gap-1.5 border-b border-white/10 px-3 py-2">{[0, 1, 2].map((k) => <span key={k} className="h-2 w-2 rounded-full bg-white/20" />)}<span className="ml-2 text-[11px] text-paper/50">play.novacasino.com</span></div>
        <div className="p-3">
          <div className="h-20 rounded-[10px] bg-[linear-gradient(120deg,#ff5a1f,#2a0b07)] p-3"><p className="text-[10px] text-paper/80">Weekend reload</p><p className="text-[15px] font-semibold">50% up to $200</p></div>
          <div className="mt-2 grid grid-cols-4 gap-1.5">{Array.from({ length: 8 }).map((_, k) => <div key={k} className="aspect-square rounded-[7px]" style={{ background: k % 3 ? 'rgba(255,255,255,0.05)' : '#ff5a1f55' }} />)}</div>
        </div>
        <span className="l-live absolute right-3 top-10 flex items-center gap-1.5 rounded-full bg-[#5fd394] px-2.5 py-1 text-[11.5px] font-medium text-void shadow-[0_0_24px_rgba(95,211,148,0.5)]">Live</span>
      </div>
    </div>
  )
}

/* ───────────────────────── PLAYERS ───────────────────────── */
const fmt = (v: number) => v.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })

/** Split-flap readout: each changed character drops its top leaf, like a departures board. */
function flap(root: Element | undefined, text: string, now = false) {
  if (!root) return
  const tiles = Array.from(root.querySelectorAll<HTMLElement>('.fl-t'))
  text.split('').forEach((ch, i) => {
    const t = tiles[i]
    if (!t) return
    const face = t.querySelector<HTMLElement>('.fl-c')!
    if (face.textContent === ch) return
    if (now) { face.textContent = ch; return }
    const leaf = t.querySelector<HTMLElement>('.fl-leaf')!
    const delay = (tiles.length - i) * 35
    window.setTimeout(() => {
      leaf.textContent = face.textContent
      face.textContent = ch
      leaf.animate([{ transform: 'rotateX(0deg)', opacity: 1 }, { transform: 'rotateX(-90deg)', opacity: 1 }], { duration: 220, easing: 'cubic-bezier(.55,0,1,.45)' })
      face.animate([{ filter: 'brightness(1.8)' }, { filter: 'brightness(1)' }], { duration: 420, delay: 200 })
    }, delay)
  })
}

function Flap({ text, className = '' }: { text: string; className?: string }) {
  return (
    <span className={`pl-flap inline-flex gap-[2px] [perspective:300px] ${className}`}>
      {text.split('').map((ch, i) => (ch === ',' || ch === '.')
        ? <span key={i} className="fl-t self-end px-[1px]"><span className="fl-c">{ch}</span><span className="fl-leaf hidden" /></span>
        : (
          <span key={i} className="fl-t relative inline-grid w-[0.72em] place-items-center overflow-hidden rounded-[4px] bg-[linear-gradient(180deg,#24130f_0%,#1a0d0a_49%,#0e0605_51%,#170b09_100%)] py-[1px] shadow-[inset_0_1px_0_rgba(255,255,255,0.08),0_2px_4px_rgba(0,0,0,0.5)]">
            <span className="fl-c">{ch}</span>
            <span aria-hidden="true" className="fl-leaf absolute inset-0 grid origin-center place-items-center bg-[#24130f] py-[1px] opacity-0 [backface-visibility:hidden] [clip-path:inset(0_0_50%_0)]" />
            <span aria-hidden="true" className="pointer-events-none absolute inset-x-0 top-1/2 h-px bg-black/70" />
          </span>
        ))}
    </span>
  )
}

const PODIUM = [
  { n: 'MK', h: 46, v: '$1,920', rank: 2 },
  { n: 'JD', h: 66, v: '$2,481', rank: 1 },
  { n: 'AR', h: 32, v: '$1,604', rank: 3 },
]

export function PlayersSim({ onProgress }: SimProps) {
  const nodes = [
    { k: 'Casino', x: 12, y: 30, d: '−$40.00' },
    { k: 'Markets', x: 46, y: 16, d: '+$128.50' },
    { k: 'Poker', x: 80, y: 32, d: '+$62.00' },
    { k: 'Packs', x: 58, y: 70, d: '−$25.00' },
  ]
  const START = 2355.7
  const root = useSim((tl, q) => {
    let bal = START
    tl.call(() => flap(q('.pl-flap')[0], fmt(START), true), [], 0)
    tl.set(q('.pl-dot'), { left: `${nodes[0].x}%`, top: `${nodes[0].y}%`, opacity: 1, scale: 1 })
      .set(q('.pl-row'), { opacity: 0, x: 10 })
      .set(q('.pl-tag'), { opacity: 0, scale: 0.8 })
      .set(q('.pl-node'), { borderColor: 'rgba(255,255,255,0.1)', opacity: 1 })
      .set(q('.pl-map'), { opacity: 1 })
      .set(q('.pd-step'), { scaleY: 0 })
      .set(q('.pd-av'), { opacity: 0, y: 10 })
      .set(q('.pd-spot'), { opacity: 0 })
    nodes.forEach((n, i) => {
      const at = 0.4 + i * 1.3
      const delta = parseFloat(n.d.replace(/[^0-9.]/g, '')) * (n.d.startsWith('−') ? -1 : 1)
      bal += delta
      const target = bal
      tl.to(q('.pl-dot'), { left: `${n.x}%`, top: `${n.y}%`, duration: 0.8, ease: 'power2.inOut' }, at)
        .to(q('.pl-node')[i], { borderColor: 'rgba(255,90,31,0.7)', boxShadow: '0 0 24px rgba(255,90,31,0.35)', duration: 0.25 }, at + 0.8)
        .to(q('.pl-node')[i], { borderColor: 'rgba(255,255,255,0.1)', boxShadow: '0 0 0 rgba(0,0,0,0)', duration: 0.5 }, at + 1.25)
        .to(q('.pl-row')[i], { opacity: 1, x: 0, duration: 0.35 }, at + 0.85)
        .call(() => flap(q('.pl-flap')[0], fmt(target)), [], at + 0.85)
    })
    // the leaderboard: the map dims, a lit podium rises, JD takes the top step
    tl.to(q('.pl-map'), { opacity: 0.12, duration: 0.5 }, 5.5)
      .to(q('.pl-dot'), { opacity: 0, scale: 0.6, duration: 0.3 }, 5.5)
      .to(q('.pd-step'), { scaleY: 1, duration: 0.7, stagger: { each: 0.12, from: 'edges' }, ease: 'expo.out' }, 5.65)
      .to(q('.pd-av'), { opacity: 1, y: 0, duration: 0.45, stagger: { each: 0.12, from: 'edges' }, ease: 'back.out(2)' }, 5.95)
      .to(q('.pd-spot'), { opacity: 1, duration: 0.5 }, 6.25)
      .to(q('.pl-tag'), { opacity: 1, scale: 1, stagger: 0.12, duration: 0.4, ease: 'back.out(2)' }, 6.3)
      .to({}, { duration: 1.6 })
  }, onProgress)
  return (
    <div ref={root} className="grid h-full grid-cols-[1.3fr_0.9fr] gap-3 text-[12.5px]">
      <div className="relative overflow-hidden rounded-[14px] border border-white/[0.07] bg-[#130a08]">
        <div className="pl-map absolute inset-0">
          <svg className="absolute inset-0 h-full w-full" preserveAspectRatio="none" viewBox="0 0 100 100" aria-hidden="true">
            <path d={`M${nodes.map((n) => `${n.x},${n.y}`).join(' L')}`} fill="none" stroke="rgba(255,255,255,0.1)" strokeDasharray="1.5 1.5" vectorEffect="non-scaling-stroke" />
          </svg>
          {nodes.map((n) => (
            <span key={n.k} className="pl-node absolute -translate-x-1/2 -translate-y-1/2 rounded-[10px] border bg-[#1a0d0a] px-3 py-1.5 text-[12px]" style={{ left: `${n.x}%`, top: `${n.y}%` }}>{n.k}</span>
          ))}
        </div>
        <span className="pl-dot absolute z-10 grid h-8 w-8 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full bg-[conic-gradient(from_200deg,#ff5a1f,#fcdf68,#7d140d,#ff5a1f)] p-[2px] shadow-[0_0_22px_rgba(255,90,31,0.6)]"><span className="grid h-full w-full place-items-center rounded-full bg-[#2a0b07] text-[10px] font-medium">JD</span></span>

        {/* podium: three lit steps, a cone of light on first place */}
        <span aria-hidden="true" className="pd-spot pointer-events-none absolute left-1/2 top-0 h-full w-[46%] -translate-x-1/2 bg-[linear-gradient(180deg,rgba(255,214,186,0.20),rgba(255,140,80,0.06)_60%,transparent)] [clip-path:polygon(42%_0,58%_0,100%_100%,0_100%)]" />
        <div className="absolute inset-x-[8%] bottom-0 flex h-[78%] items-end justify-center gap-[3%]">
          {PODIUM.map((p) => (
            <div key={p.n} className="flex h-full w-[30%] flex-col items-center justify-end">
              <div className="pd-av mb-1.5 flex flex-col items-center">
                <span className={`grid h-7 w-7 place-items-center rounded-full p-[2px] ${p.rank === 1 ? 'bg-[conic-gradient(from_200deg,#ff5a1f,#fcdf68,#7d140d,#ff5a1f)] shadow-[0_0_20px_rgba(255,90,31,0.7)]' : 'bg-white/20'}`}>
                  <span className="grid h-full w-full place-items-center rounded-full bg-[#2a0b07] text-[9.5px] font-medium">{p.n}</span>
                </span>
                <span className="mt-1 text-[10.5px] tabular-nums text-paper/70">{p.v}</span>
              </div>
              <div
                className="pd-step relative w-full origin-bottom rounded-t-[8px] border border-b-0 border-white/10"
                style={{
                  height: `${p.h}%`,
                  background: p.rank === 1
                    ? 'linear-gradient(180deg,#ff7a3d 0%,#b3300f 18%,#3a120b 70%,#1a0b08)'
                    : 'linear-gradient(180deg,#5a2a1c 0%,#2a120c 22%,#170a08)',
                  boxShadow: p.rank === 1 ? '0 -10px 30px -8px rgba(255,90,31,0.55), inset 0 1px 0 rgba(255,230,210,0.6)' : 'inset 0 1px 0 rgba(255,230,210,0.18)',
                }}
              >
                <span className={`absolute inset-x-0 top-2 text-center text-[15px] font-semibold ${p.rank === 1 ? 'text-paper' : 'text-paper/45'}`}>{p.rank}</span>
              </div>
            </div>
          ))}
        </div>
        <div className="absolute left-3 top-3 flex flex-wrap gap-1.5">
          {['High value', 'Multi-product', 'EU'].map((t) => <span key={t} className="pl-tag rounded-full border border-turbo/40 bg-turbo/10 px-2.5 py-1 text-[11px] text-[#ffab85]">{t}</span>)}
        </div>
      </div>
      <div className="flex min-w-0 flex-col rounded-[14px] border border-white/[0.07] bg-[#130a08] p-3.5">
        <p className="truncate text-[11.5px] text-paper/45">player_48213 · one wallet</p>
        <p className="mt-1.5 flex items-baseline text-[clamp(15px,2.2vw,24px)] font-medium tracking-[-0.02em] tabular-nums"><span className="mr-0.5 text-paper/60">$</span><Flap text={fmt(START)} /></p>
        <div className="mt-3 space-y-2">
          {nodes.map((n) => (
            <p key={n.k} className="pl-row flex justify-between border-t border-white/[0.06] pt-2"><span className="text-paper/70">{n.k}</span><span className={`tabular-nums ${n.d.startsWith('+') ? 'text-[#9ce6bb]' : 'text-paper/60'}`}>{n.d}</span></p>
          ))}
        </div>
      </div>
    </div>
  )
}

export const sims = [MarketsSim, PacksSim, LaunchSim, PlayersSim]
