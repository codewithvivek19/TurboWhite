import { useEffect, useRef, useState } from 'react'
import { fitCells } from './brand/dither'
import { createRacer, type Racer } from './brand/racer'
import { shells } from './brand/ShellCanvas'
import { createShell, SHELL, type ShellParams } from './brand/shellShader'
import { ladder } from '../lib/brand'

const root = document.documentElement
/** Runs `f` once the preloader has let go of the page (straight away when there is none). */
export const ready = (f: () => void) => { if (root.classList.contains('loading')) window.addEventListener('turbo:ready', f, { once: true }); else f() }

/* every load and reload plays it; moving between pages does not. Decided once, as the page opens */
const PLAY = !window.matchMedia('(prefers-reduced-motion: reduce)').matches
if (PLAY) root.classList.add('loading')

const WIND = 0.85, MAX = 6
/* the moments after the shell is wound, in seconds */
const AT = { out: 0, crouch: 0.4, dash: 0.68, lap: 0.98, stop: 1.62, leave: 2.02, push: 2.2, fly: 1.12, focus: 1.4 }
/* one shell, anyone's colours: the looks it tries on while it winds, before it comes home to Turbo */
const WORN = ['#4340ee', '#0f9a62', '#d92672'].map(ladder), TURBO = SHELL.tones

const clamp = (v: number) => Math.min(1, Math.max(0, v))
const span = (t: number, a: number, b: number) => clamp((t - a) / (b - a))
const smooth = (t: number) => t * t * (3 - 2 * t)
const back = (t: number) => 1 + 2.4 * (t - 1) ** 3 + 1.4 * (t - 1) ** 2
const mix = (a: number, b: number, t: number) => a + (b - a) * t

/* the hollow of the O on the logo, as a share of its width, and how deep the letters are cut */
const HOLE = [979 / 1207, 138 / 1207], DEEP = 0.7

/**
 * The opening. The shell winds up as the page really loads, trying on other brands' colours; the Turbo snail comes out
 * of it, races a lap of the screen and lays the wordmark in its slipstream. Then it is off again, and the camera goes
 * after it, straight through the hollow of the O: the letters turn out to be solid, lit from the far side by the page,
 * which comes into focus as we arrive. A tap, key or scroll goes straight to the way out.
 */
export default function Preloader() {
  const [on, setOn] = useState(PLAY)
  const box = useRef<HTMLDivElement>(null), coil = useRef<HTMLCanvasElement>(null), logo = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    if (!on) return
    root.classList.add('loading')
    const el = box.current!, c = coil.current!, l = logo.current!
    let raf = 0, freed = false, loaded = 0, hurry = false
    const free = () => { if (freed) return; freed = true; root.classList.remove('loading'); window.dispatchEvent(new Event('turbo:ready')) }
    const shell = createShell(c, { fade: [0, 0, -1], light: [-0.45, 0.75], disc: [0, 8], turn: 0.4, tones: WORN[0] })
    let racer: Awaited<ReturnType<typeof createRacer>> = null, broken = !shell
    const part = (n: number) => () => { loaded += n }
    document.fonts.ready.then(part(0.25))
    import('./demo/phone3d').then((m) => m.loadPhone()).then(part(0.45), part(0.45))
    createRacer(l).then((r) => { racer = r; if (!r) broken = true }, () => { broken = true }).then(part(0.3))

    let last = performance.now(), age = 0, wound = 0, t = -1, spin = 0.3
    /* the page's own shell and what stands on it, both flown in by the same camera and then left exactly as found */
    let land: { q: ShellParams; cv: HTMLCanvasElement; center: [number, number]; scale: number; kin: HTMLElement[] } | null = null, sought = false
    const find = (W: number, H: number) => {
      for (const [cv, q] of shells) {
        const b = cv.getBoundingClientRect()
        if (b.top > H * 0.4 || b.bottom < H * 0.3 || b.width < W * 0.6) continue
        const kin = [...(cv.parentElement!.parentElement?.children ?? [])].filter((n): n is HTMLElement => n instanceof HTMLElement && !n.contains(cv))
        land = { q, cv, center: [...q.center], scale: q.scale, kin }
        const x = W / 2, y = H / 2
        kin.forEach((n) => { const a = n.getBoundingClientRect(); n.style.transformOrigin = `${x - a.left}px ${y - a.top}px`; n.style.willChange = 'transform' })
        return
      }
    }
    const settle = () => {
      if (!land) return
      land.q.center = land.center; land.q.scale = land.scale
      land.kin.forEach((n) => { n.style.transform = n.style.transformOrigin = n.style.willChange = '' }); land = null
    }
    const skip = (e: Event) => {
      hurry = true
      /* the key that skips the film must not also scroll the page under it */
      if (e instanceof KeyboardEvent && root.classList.contains('loading') && [' ', 'PageDown', 'PageUp', 'ArrowDown', 'ArrowUp', 'End', 'Home'].includes(e.key)) e.preventDefault()
    }
    const frame = (now: number) => {
      /* a slow frame stretches the film rather than cutting it */
      const dt = Math.min(0.04, (now - last) / 1000); last = now; age += dt
      if (broken) { free(); setOn(false); return }
      const W = el.clientWidth, H = el.clientHeight, d = Math.min(devicePixelRatio || 1, t > AT.push + 0.3 ? 1.25 : 2), P = shell!.params
      const cell = fitCells(c, W, H), CW = c.width, CH = c.height
      if (l.width !== Math.round(W * d) || l.height !== Math.round(H * d)) { l.width = Math.round(W * d); l.height = Math.round(H * d) }
      const goal = age > MAX ? 1 : Math.min(loaded, age / WIND)
      wound += Math.max(0, Math.min((goal - wound) * 0.28 + 0.006, goal - wound))
      if (t < 0 && wound > 0.995 && racer) t = 0
      else if (t >= 0) t += dt
      if (hurry && t >= 0 && t < AT.leave) t = t < AT.stop ? AT.stop + 0.3 : AT.leave

      /* where things stand */
      const lw = Math.min(W * 0.84, 720, H * 1.5), lh = lw * 0.3264, lx = (W - lw) / 2, ly = (H - lh) / 2
      const big = Math.min(W * 0.66, H * 0.6, 460), home = { x: lx + lw * (968 + 119.5) / 1207, y: ly + lw * (104 + 98.5) / 1207, w: lw * 239 / 1207 }
      const r: Racer = { x: W / 2, y: H / 2, w: big, lean: 0, tall: 1, long: 1, out: 0, solid: 0, sharp: 0, wind: 0, blink: 0, logo: [lx, ly, lw], front: -1e4, wake: lw * 0.5, pull: 0, sub: 0, from: [0, 0], to: [0, 0], big: 1, fade: 0, cam: [0, 0, 0, 0] }
      const sh = 0.3 * big /* the shell's own radius on the big snail */
      let cx = W / 2, cy = H / 2, k = sh * 1.15, disc = sh * 1.12 * mix(0.3, 1, wound), soft = sh * mix(0.5, 0.14, wound)
      spin += dt * (t < 0 ? 0.5 + wound * 1.1 : 0.032)

      if (t >= 0) {
        const o = span(t, AT.out, AT.out + 0.42), shift = smooth(span(t, AT.out, AT.out + 0.34))
        /* the shell slides over to make room for the body it grows */
        r.x = W / 2 + big * 0.165 * (1 - shift); cx = r.x - big * 0.165
        cy = r.y; r.out = 0.29 + 0.62 * Math.max(0, back(o)); r.solid = span(t, 0.02, 0.2); disc = sh * 1.12 * (1 - span(t, 0.12, 0.26)); soft = sh * 0.16
        r.tall = 1 + 0.09 * Math.sin(o * Math.PI * 2) * (1 - o)
        r.blink = t < AT.dash ? Math.sin(Math.PI * span(t, 0.36, 0.5)) : Math.sin(Math.PI * span(t, AT.stop + 0.34, AT.stop + 0.5))
        /* gathers itself, then goes */
        const g = smooth(span(t, AT.crouch, AT.dash)), go = span(t, AT.dash, AT.lap)
        r.x -= big * 0.14 * g; r.tall -= 0.16 * g * (1 - go); r.long = 1 + 0.07 * g; r.lean = -0.16 * g + 0.5 * smooth(clamp(go * 2.5))
        r.x += (W * 0.5 + big * 1.9) * go ** 2.2; r.wind = big * 1.8 * go
      }
      if (t >= AT.lap) {
        /* the lap: back in on the left, at the size it has in the logo, braking into the O */
        const u = span(t, AT.lap, AT.stop), e = 1 - (1 - u) ** 2.1, s = t - AT.stop, x0 = -home.w * 1.5
        r.w = home.w; r.x = mix(x0, home.x, e); r.y = home.y; r.out = 2; r.solid = 1
        const v = (1 - u) ** 1.1
        r.lean = s > 0 ? -0.3 * Math.exp(-s * 8) * Math.sin(s * 21) : 0.42 * v; r.tall = 1 - 0.08 * v; r.long = 1 + 0.2 * v
        r.x += s > 0 ? home.w * 0.1 * Math.exp(-s * 8) * Math.sin(s * 21) : 0
        r.wind = home.w * 4.2 * v
        r.front = r.x - home.w * 0.1 + lw * 1.1 * smooth(span(t, AT.stop - 0.12, AT.stop + 0.42)); r.pull = lw * 0.34 * (1 - smooth(span(t, AT.stop - 0.2, AT.stop + 0.3)))
        r.sharp = 1; r.sub = span(t, AT.stop + 0.02, AT.stop + 0.42); disc = 0
      }
      if (t >= AT.leave) {
        /* gathers itself once more and is gone */
        const g = smooth(span(t, AT.leave, AT.push - 0.04)), go = span(t, AT.push - 0.04, AT.push + 0.3)
        r.x += -home.w * 0.13 * g + (W - home.x + home.w * 2) * go ** 2.1; r.lean += -0.17 * g + 0.6 * smooth(clamp(go * 2.4)); r.tall -= 0.12 * g * (1 - go)
        r.wind = home.w * 3.4 * go * (1 - go ** 5); r.sub = 1 - smooth(g)
      }
      if (t >= AT.push) {
        const u = span(t, AT.push, AT.push + AT.fly), end = (0.055 * lw) / Math.hypot(W, H) / 0.62, at = (v: number) => (1 + DEEP) * (1 - Math.min(1, end / (1 + DEEP)) ** (Math.max(0, v) ** 1.7)), way = at(u), was = at(u - 0.016 / AT.fly)
        const hx = lx + lw * HOLE[0], hy = ly + lw * HOLE[1], pan = smooth(span(u, 0, 0.8))
        r.from = [hx, hy]; r.to = [mix(hx, W / 2, pan), mix(hy, H / 2, pan)]
        r.cam = [way, Math.max(0.001, DEEP * smooth(span(u, 0, 0.3))), (way - was) * 0.7, mix(-0.2, 1.5, span(u, 0, 0.5))]
        if (u >= 1) r.fade = 2
        /* the page: a little further off and out of focus, then here */
        if (!sought) { sought = true; find(W, H) }
        const f = span(t, AT.push + 0.12, AT.push + AT.focus), near = 1 - (1 - span(f, 0.2, 1)) ** 3, soft = 24 * (1 - span(f, 0.25, 0.85)) ** 1.7
        el.style.backgroundColor = `rgba(250,247,242,${1 - smooth(span(f, 0.02, 0.4))})`
        const haze = soft > 0.2 ? `blur(${soft.toFixed(1)}px)` : 'none'
        el.style.backdropFilter = haze; el.style.setProperty('-webkit-backdrop-filter', haze)
        if (land) {
          const { q, cv, kin } = land, b = cv.getBoundingClientRect(), z = mix(0.8, 1, near), sx = b.left + land.center[0] * b.width, sy = b.top + (1 - land.center[1]) * b.height
          q.scale = land.scale * z
          q.center = [(mix(W / 2, sx, z) - b.left) / b.width, 1 - (mix(H / 2, sy, z) - b.top) / b.height]
          kin.forEach((n) => { n.style.transform = `scale(${z})` })
        }
        if (f > 0.34) { el.style.pointerEvents = 'none'; free() }
      }
      if (t < AT.leave) {
        P.tones = age > WIND * 0.62 && loaded >= 0.99 ? TURBO : WORN[Math.floor(age / 0.28) % WORN.length]
      }
      P.center = [cx / cell / CW, 1 - cy / cell / CH]; P.scale = k / cell / Math.min(CW, CH); P.spin = spin
      P.disc = disc < 0 ? [-1, 1] : [disc / cell, Math.max(1, soft / cell)]
      if (disc) shell!.draw(now / 1000 + 3)
      if (racer && r.fade < 1) racer.draw(r, d, cell)
      c.style.visibility = disc === 0 ? 'hidden' : 'visible'
      l.style.visibility = r.fade < 1 && t >= 0 ? 'visible' : 'hidden'
      if (t >= AT.push + AT.focus) { settle(); setOn(false); return }
      raf = requestAnimationFrame(frame)
    }
    raf = requestAnimationFrame(frame)
    const ev = ['pointerdown', 'keydown', 'wheel'] as const
    ev.forEach((n) => window.addEventListener(n, skip, { passive: n !== 'keydown' }))
    return () => {
      cancelAnimationFrame(raf); settle(); free()
      ev.forEach((n) => window.removeEventListener(n, skip))
      /* hand the graphics memory back, unless this is only a development remount */
      setTimeout(() => { if (!c.isConnected) { shell?.destroy(); racer?.destroy() } }, 100)
    }
  }, [on])

  if (!on) return null
  return (
    <div ref={box} className="fixed inset-0 z-[300] touch-none overflow-hidden bg-[#faf7f2]" role="status" aria-label="Loading">
      <canvas ref={coil} className="absolute left-0 top-0 block max-w-none" />
      <canvas ref={logo} className="absolute inset-0 h-full w-full" style={{ visibility: 'hidden' }} />
    </div>
  )
}
