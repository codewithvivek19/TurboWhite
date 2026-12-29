import { useEffect, useRef, useState } from 'react'
import clsx from 'clsx'
import { animate, useReducedMotion } from 'motion/react'
import type { Kit, Moment } from './pack3d'
import { useBrand, worn, type Brand } from '../../lib/brand'
import { RotateCcw } from 'lucide-react'

export const PACK_BRAND: Brand = { name: 'Lumo', acc: '#4340ee', mark: 'cut', dark: true }
export const usePackBrand = () => worn(useBrand()) ?? PACK_BRAND
type At = 'sealed' | 'opening' | 'open'

/** How many of each card are in the run: High roller, Lucky roll, Night match. */
export type Count = [number, number, number]
const NAME = ['High roller', 'Lucky roll', 'Night match'], FACE = [1, 2, 0]
/** Three cards off the top of a shuffled run, none put back. The rarest goes in the middle, where it turns last. */
function deal(n: Count) {
  const left = [...n], got: number[] = []
  for (let i = 0; i < 3; i++) { let k = Math.random() * left.reduce((a, b) => a + b, 0), c = 0; while (c < 2 && k >= left[c]) k -= left[c++]; left[c]--; got.push(c) }
  got.sort(); return [got[2], got[0], got[1]]
}
const HOW = ['', 'one', 'two', 'three']
const list = (hand: number[]) => { const t = [2, 1, 0].map((c) => [hand.filter((h) => h === c).length, NAME[c]] as const).filter(([k]) => k).map(([k, n]) => `${HOW[k]} ${n}${k > 1 ? ' cards' : ''}`); return t.length > 1 ? `${t.slice(0, -1).join(', ')} and ${t[t.length - 1]}` : t[0] }

/**
 * The pack itself. Drag across it either way and the foil gives way with your hand; let go early and it stays torn. A button does the same for
 * keyboards. The first pack shows one of each card. Every one after that is drawn from `count`, and `play` opens one when it changes.
 */
export default function PackOpen({ count, play, onFlat }: { count: Count; play: number; /** this browser can't draw it */ onFlat: () => void }) {
  const [hand, setHand] = useState<number[] | null>(null), btn = useRef<HTMLButtonElement>(null), timer = useRef(0)
  const ref = useRef<HTMLCanvasElement>(null), brand = usePackBrand(), calm = !!useReducedMotion(), [at, setAt] = useState<At>('sealed'), [ready, setReady] = useState<boolean | null>(false)
  const s = useRef({ tear: 0, off: 0, out: 0, turn: [0, 0, 0] as [number, number, number], ptr: [0, 0], cur: [0, 0], run: 0, busy: false, flip: false, hand: undefined as number[] | undefined }), kit = useRef<Kit | null>(null), ask = useRef(() => {})
  const wear = brand.name + brand.acc + brand.mark

  useEffect(() => {
    let raf = 0, on = false, dead = false
    const c = ref.current!
    const paint = (t: number) => {
      raf = 0; if (dead || !kit.current) return
      const v = s.current, w = c.clientWidth, h = c.clientHeight, d = Math.min(2, Math.max(1.5, devicePixelRatio || 1)), k = Math.min(d, 1700 / w)
      v.cur[0] += (v.ptr[0] - v.cur[0]) * 0.07; v.cur[1] += (v.ptr[1] - v.cur[1]) * 0.07
      const m: Moment = { tear: v.tear, off: v.off, out: v.out, turn: v.turn, flip: v.flip, hand: v.hand, rx: 0.04 + v.cur[1] * 0.16 + (calm ? 0 : Math.sin(t / 2300) * 0.03), ry: -0.16 + v.cur[0] * 0.34 + (calm ? 0 : Math.sin(t / 1900) * 0.07) }
      kit.current.draw(c, 'sun', Math.round(w * k), Math.round(h * k), m)
      if (on && !calm) raf = requestAnimationFrame(paint)
    }
    ask.current = () => { if (!raf) raf = requestAnimationFrame(paint) }
    const io = new IntersectionObserver((all) => { const e = all[all.length - 1];  on = e.isIntersecting; if (on) ask.current() }); io.observe(c)
    const ro = new ResizeObserver(() => ask.current()); ro.observe(c)
    const move = (e: PointerEvent) => { if (e.pointerType === 'mouse') { s.current.ptr = [(e.clientX / innerWidth) * 2 - 1, (e.clientY / innerHeight) * 2 - 1] } }
    if (!calm) addEventListener('pointermove', move, { passive: true })
    return () => { dead = true; on = false; cancelAnimationFrame(raf); io.disconnect(); ro.disconnect(); removeEventListener('pointermove', move) }
  }, [calm])
  useEffect(() => { const v = s.current; return () => { v.run++; clearTimeout(timer.current) } }, [])
  useEffect(() => { let dead = false; const t = setTimeout(() => import('./pack3d').then((m) => m.loadPack()).then(async (k) => { await k.dress(brand); if (dead) return; kit.current = k; setReady(true); ask.current() }).catch(() => { if (!dead) { setReady(null); onFlat() } }), kit.current ? 350 : 0); return () => { dead = true; clearTimeout(t) } }, [wear]) // eslint-disable-line react-hooks/exhaustive-deps

  /* the rest of the opening once the tear is through: the strip goes, the cards rise and turn over one by one, the best one last */
  const finish = () => {
    const v = s.current; if (v.busy || !kit.current) return; v.busy = true; setAt('opening'); const id = ++v.run
    const done = () => { setAt('open'); v.busy = false }
    if (calm) { Object.assign(v, { tear: 1, off: 1, out: 1, turn: [1, 1, 1] }); ask.current(); done(); return }
    const to = (from: number, end: number, duration: number, delay: number, f: (n: number) => void, ease: [number, number, number, number] = [0.3, 0.1, 0.2, 1]) => animate(from, end, { duration, delay, ease, onUpdate: (n) => { if (v.run === id) f(n) } })
    to(v.tear, 1, 0.75 * (1 - v.tear) + 0.05, 0, (n) => { v.tear = n }, [0.5, 0, 0.5, 1])
    const t = 0.8 * (1 - v.tear)
    to(0, 1, 0.8, t, (n) => { v.off = n }, [0.2, 0, 0.6, 1]); to(0, 1, 1.5, t + 0.15, (n) => { v.out = n }, [0.4, 0, 0.1, 1])
    ;[0, 2, 1].forEach((c, i) => to(0, 1, 0.75, t + 1.45 + i * 0.4 + (c === 1 ? 0.3 : 0), (n) => { v.turn[c] = n }))
    timer.current = window.setTimeout(() => { if (v.run === id) done() }, (t + 3.4) * 1000)
  }
  const again = () => {
    const v = s.current, h = deal(count); v.run++; clearTimeout(timer.current)
    Object.assign(v, { tear: 0, off: 0, out: 0, turn: [0, 0, 0], busy: false, flip: false, hand: h.map((c) => FACE[c]) }); setHand(h); setAt('sealed'); ask.current()
  }
  /* asked for from further down the page: a fresh pack, opened once it is in view */
  useEffect(() => { if (!play) return; again(); btn.current?.focus({ preventScroll: true }); const t = setTimeout(finish, calm ? 0 : 900); return () => clearTimeout(t) }, [play]) // eslint-disable-line react-hooks/exhaustive-deps

  /* a drag counts once it is clearly sideways, so scrolling past never tears anything */
  const drag = useRef<{ x: number; y: number; from: number; on: boolean } | null>(null)
  const pull = (e: React.PointerEvent) => {
    const d = drag.current, v = s.current
    if (!d || v.busy || at !== 'sealed' || !kit.current) return
    const dx = e.clientX - d.x, dy = e.clientY - d.y
    if (!d.on) { if (Math.abs(dx) < 8 || Math.abs(dx) < Math.abs(dy) * 1.3) return; d.on = true; if (v.tear < 0.02) v.flip = dx < 0; e.currentTarget.setPointerCapture(e.pointerId) }
    v.tear = Math.max(v.tear, Math.min(1, d.from + ((v.flip ? -dx : dx) / (ref.current!.clientHeight / 2.1)) * 1.1)); ask.current()
    if (v.tear > 0.92) { drag.current = null; finish() }
  }
  const drop = () => { const on = drag.current?.on; drag.current = null; if (on && s.current.tear > 0.55) finish() }
  const says = ready === null ? 'The 3D pack can’t run in this browser. The steps below show how it works.' : at === 'opening' ? 'Opening' : at === 'sealed' ? 'Drag across the pack to tear it.' : hand ? `You drew ${list(hand)} from the run below.` : 'This one was packed to show all three cards. The next is drawn from the run below.'
  return (
    <div className="relative">
      <canvas ref={ref} aria-hidden="true" className="block h-[500px] w-full cursor-grab touch-pan-y select-none transition-opacity duration-700 active:cursor-grabbing lg:h-[600px]" style={{ opacity: ready ? 1 : 0 }}
        onPointerDown={(e) => { drag.current = { x: e.clientX, y: e.clientY, from: s.current.tear, on: false } }} onPointerMove={pull} onPointerUp={drop} onPointerCancel={drop} />
      {ready === null && <img src="/pack/0.webp" alt="" className="absolute left-1/2 top-0 h-[500px] -translate-x-1/2 object-contain lg:h-[600px]" />}
      <div className="relative z-10 mx-auto flex max-w-[34rem] flex-col items-center px-4 text-center"><span className="absolute -bottom-24 -top-16 left-1/2 -z-10 w-screen -translate-x-1/2 bg-[linear-gradient(transparent,rgba(11,6,5,.56)_64px,rgba(11,6,5,.7))]" aria-hidden="true" />
        <p className="flex min-h-[48px] items-end text-balance text-[16px] font-medium leading-[1.45] text-bone" aria-live="polite">{says}</p>
        {ready !== null && <button ref={btn} type="button" onClick={() => { if (at === 'open') again(); else if (at === 'sealed') finish() }} aria-disabled={at === 'opening' || !ready} className="mt-2 inline-flex min-h-[44px] items-center gap-2 text-[16px] font-semibold text-bone underline decoration-bone/50 underline-offset-[6px] hover:decoration-bone aria-disabled:opacity-50">{at === 'open' ? <><RotateCcw className="h-4 w-4" aria-hidden="true" />Open another</> : 'Open it for me'}</button>}
      </div>
    </div>
  )
}
/** One still moment of the same pack, for the steps. */
export function PackStill({ moment, zoom = 1, className, light = 'day', plain }: { /** the same picture as a file, for browsers without WebGL */ plain?: string; moment: Moment; zoom?: number; className?: string; light?: 'day' | 'sun' }) {
  const ref = useRef<HTMLCanvasElement>(null), brand = usePackBrand(), wear = brand.name + brand.acc + brand.mark, m = JSON.stringify(moment), [flat, setFlat] = useState(false)
  useEffect(() => {
    let dead = false
    const c = ref.current!, go = () => import('./pack3d').then((x) => x.loadPack()).then(async (k) => { await k.dress(brand); if (!dead) k.draw(c, light, c.clientWidth * 2, c.clientHeight * 2, JSON.parse(m), zoom) }).catch(() => { if (!dead) setFlat(true) })
    const io = new IntersectionObserver((all) => { const e = all[all.length - 1];  if (e.isIntersecting) { io.disconnect(); setTimeout(go, 400) } }, { rootMargin: '400px' }); io.observe(c)
    return () => { dead = true; io.disconnect() }
  }, [wear, m, zoom, light]) // eslint-disable-line react-hooks/exhaustive-deps
  return flat && plain ? <img src={plain} alt="" className={clsx(className, 'object-contain')} /> : <canvas ref={ref} aria-hidden="true" className={className} />
}
