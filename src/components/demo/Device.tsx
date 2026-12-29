import { useEffect, useLayoutEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react'
import { useReducedMotion, useScroll, useSpring, type MotionValue } from 'motion/react'
import clsx from 'clsx'
import { ladder, skin, type Brand } from '../../lib/brand'
import Blend from '../brand/Blend'
import { BRANDS, BrandMark, BrandScope, themeVars, Wordmark } from './kit'
import { STILL, useMedia } from '../../lib/media'
import { placeScreen } from './place'
import type { Layers } from './phone3d'

export type Pose = { x: number; y: number; z: number }
const soft = { stiffness: 55, damping: 15, mass: 0.9 }

/**
 * A graphite iPhone holding a live app. Only the app wears the operator's brand. It is simply there: the app is in
 * place before the phone's own model has loaded. With a mouse it leans a little toward the pointer; with `turn` it can
 * be dragged round to the operator's logo. On touch screens it holds still. `splash` opens the next app.
 * `level` goes from 0 (as posed) to 1 (upright, facing you), so a page can direct its entrance; `onReady` says when it can begin.
 * `day` lights it from a window, for a phone lying on a table instead of standing on the dark stage.
 * Without WebGL it falls back to a plain framed screen, so the app is never lost.
 */
export default function Device({ pose, brand = BRANDS[0], children, nav, className, size = 648, lean = 8, sway = 10, turn: turns, splash, level, onReady, day, glow }: {
  pose: Pose; brand?: Brand; children: ReactNode; nav?: ReactNode; className?: string; size?: number; lean?: number; sway?: number; turn?: boolean; splash?: { n: number; brand: Brand }; level?: MotionValue<number>; onReady?: () => void; day?: boolean; glow?: string
}) {
  const ref = useRef<HTMLDivElement>(null), canvas = useRef<HTMLCanvasElement>(null), screen = useRef<HTMLDivElement>(null), back = useRef<HTMLDivElement>(null), shadow = useRef<HTMLDivElement>(null)
  const still = useMedia(STILL), less = useReducedMotion(), calm = less || (still && !level), turn = turns && !still
  const rx = useSpring(pose.x, soft), ry = useSpring(pose.y, soft), rz = useSpring(pose.z, soft)
  const rest = useRef(pose.y), ptr = useRef({ x: 0, y: 0 }), drag = useRef<{ x: number; at: number; on: boolean } | null>(null), seen = useRef(false)
  const [state, setState] = useState<'wait' | 'solid' | 'flat'>('wait')
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start end', 'end start'] })
  const aim = useRef(() => {}), light = useRef(glow), again = useRef(() => {}), ready = useRef(onReady)
  ready.current = onReady; light.current = glow
  useEffect(() => again.current(), [glow])
  aim.current = () => {
    if (!seen.current || drag.current?.on) return
    const s = calm ? 0 : (scrollYProgress.get() - 0.5) * sway
    const k = calm || !level ? 0 : level.get()
    ry.set(rest.current - pose.y * k + ptr.current.x * lean + s); rx.set(pose.x * (1 - k) - ptr.current.y * lean * 0.7); rz.set(pose.z * (1 - k))
  }

  useEffect(() => { rest.current = pose.y; if (calm) { rx.jump(pose.x); ry.jump(pose.y) } else aim.current() }, [pose.x, pose.y, calm, rx, ry])
  useEffect(() => scrollYProgress.on('change', () => aim.current()), [scrollYProgress])

  useEffect(() => level?.on('change', () => aim.current()), [level])

  /* before the first paint, so the app is never seen anywhere but in the phone */
  useLayoutEffect(() => {
    if (state === 'solid') return
    const put = () => placeScreen(screen.current!, ref.current!.firstElementChild as HTMLElement, { size, ...(state === 'flat' && level ? { rx: 0, ry: 0, rz: 0 } : { rx: pose.x, ry: pose.y, rz: pose.z }) })
    put(); addEventListener('resize', put)
    return () => removeEventListener('resize', put)
  }, [state, size, level, pose.x, pose.y, pose.z])

  useEffect(() => {
    const el = ref.current!
    let dead = false, raf = 0, shown = false, dirty = true, near: IntersectionObserver | null = null
    let draw: (() => void) | null = null
    const frame = () => { raf = 0; if (!dirty || !shown || !draw) return; dirty = false; draw() }
    const ask = () => { dirty = true; if (!raf && shown && draw) raf = requestAnimationFrame(frame) }
    again.current = ask
    const off = [rx.on('change', ask), ry.on('change', ask), rz.on('change', ask)]
    const io = new IntersectionObserver((all) => { const e = all[all.length - 1];  shown = e.isIntersecting; if (shown) ask() }, { rootMargin: '80px' })
    io.observe(el)
    const enter = new IntersectionObserver((all) => { const e = all[all.length - 1];  if ((e.isIntersecting || level) && draw && !seen.current) { seen.current = true; aim.current() } }, { threshold: 0.15 })
    /* the model is fetched a screen ahead of where it is needed */
    near = new IntersectionObserver(async ([e]) => {
      if (!e.isIntersecting) return
      near?.disconnect()
      try {
        const m = await import('./phone3d'), kit = await m.loadPhone()
        if (dead) return
        const layers: Layers = { canvas: canvas.current!, screen: screen.current!, back: back.current!, shadow: shadow.current! }
        draw = () => m.drawPhone(kit, layers, { w: canvas.current!.clientWidth, h: canvas.current!.clientHeight, size, rx: rx.get(), ry: ry.get(), rz: rz.get(), day, glow: light.current, dpr: innerWidth < 768 ? Math.min(devicePixelRatio || 1, 2.5) : 2 /* drawn at 2x even on a 1x screen: the browser scales it down and the metal edges stay smooth */ })
        draw(); setState('solid'); enter.observe(el); ready.current?.()
      } catch { if (!dead) { setState('flat'); ready.current?.() } }
    }, { rootMargin: '900px' })
    near.observe(el)
    const move = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse' || !shown) return
      const r = el.getBoundingClientRect(), k = (v: number) => Math.max(-1, Math.min(1, v))
      ptr.current = { x: k((e.clientX - r.left - r.width / 2) / (innerWidth / 2)), y: k((e.clientY - r.top - r.height / 2) / (innerHeight / 2)) }
      aim.current()
    }
    if (!calm) window.addEventListener('pointermove', move, { passive: true })
    window.addEventListener('resize', ask)
    return () => { dead = true; cancelAnimationFrame(raf); off.forEach((f) => f()); io.disconnect(); enter.disconnect(); near?.disconnect(); window.removeEventListener('pointermove', move); window.removeEventListener('resize', ask) }
  }, [calm, pose.x, pose.z, size, rx, ry, rz, day])

  const hand = turn ? {
    onPointerDown: (e: React.PointerEvent) => { if (!(e.target as HTMLElement).closest('input')) drag.current = { x: e.clientX, at: ry.get(), on: false } },
    onPointerMove: (e: React.PointerEvent) => {
      const d = drag.current
      if (!d) return
      const dx = e.clientX - d.x
      if (!d.on && Math.abs(dx) > 8) { d.on = true; e.currentTarget.setPointerCapture(e.pointerId) }
      if (d.on) ry.set(d.at + dx * 0.6)
    },
    onPointerUp: () => {
      const d = drag.current; drag.current = null
      if (!d?.on) return
      /* settle on whichever side is facing you */
      rest.current = pose.y + Math.round((ry.get() - pose.y) / 180) * 180; aim.current()
    },
    onPointerCancel: () => { drag.current = null; aim.current() },
    onDragStart: (e: React.DragEvent) => e.preventDefault(),
  } : {}

  const vars = { ...skin(brand.acc, !!brand.dark), ...themeVars(brand) } as CSSProperties
  return (
    <BrandScope.Provider value={brand}>
      <div ref={ref} className={clsx('device', still && 'device-still', turn && 'cursor-grab touch-pan-y select-none active:cursor-grabbing', className)} data-state={state} style={{ ...vars, width: size * 0.49, height: size }} {...hand}>
        <div className="device-stage" style={{ width: size * 1.14, height: size * 1.26 }}>
          <div ref={shadow} className="device-shadow" aria-hidden="true" />
          <div ref={screen} className="device-screen">
            <div className="device-status absolute inset-x-0 top-0 z-30 flex h-[50px] items-center justify-between px-[30px] pt-1.5 text-[14.500px] font-semibold" aria-hidden="true">
              <span>9:41</span>
              <span className="flex items-center gap-[5px]">
                <svg viewBox="0 0 18 12" className="h-[10px]" fill="currentColor"><rect y="8" width="3" height="4" rx=".8" /><rect x="5" y="5.500" width="3" height="6.500" rx=".8" /><rect x="10" y="3" width="3" height="9" rx=".8" /><rect x="15" width="3" height="12" rx=".8" /></svg>
                <svg viewBox="0 0 27 12" className="h-[11px]"><rect x=".5" y=".5" width="22" height="11" rx="3.500" fill="none" stroke="currentColor" opacity=".45" /><rect x="2" y="2" width="17" height="8" rx="2.200" fill="currentColor" /><path d="M24 4v4c.9-.3 1.500-1.100 1.500-2S24.900 4.300 24 4Z" fill="currentColor" opacity=".5" /></svg>
              </span>
            </div>
            <div className="relative min-h-0 flex-1 overflow-clip pt-[50px]">{children}</div>
            {nav}
            {!!splash?.n && <span key={splash.n} className="device-splash" style={{ background: ladder(splash.brand.acc)[2] }} aria-hidden="true"><Blend acc={splash.brand.acc} deep /><span className="relative flex flex-col items-center gap-5" style={{ color: '#fff' }}><BrandMark brand={splash.brand} ink="#fff" className="h-[84px] w-[84px]" /><Wordmark brand={splash.brand} px={30} className="max-w-[270px]" /></span></span>}
            <span className="pointer-events-none absolute bottom-[7px] left-1/2 z-30 h-[4.500px] w-[112px] -translate-x-1/2 rounded-full bg-[var(--tx)] opacity-80" />
          </div>
          <canvas ref={canvas} className="device-canvas" aria-hidden="true" />
          <div ref={back} className="device-back" aria-hidden="true"><BrandMark brand={brand} ink="#d9d6d2" className="h-[92px] w-[92px]" /><Wordmark brand={brand} px={26} className="mt-5 max-w-[240px]" /></div>
        </div>
      </div>
    </BrandScope.Provider>
  )
}
