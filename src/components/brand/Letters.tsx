import { useEffect, useRef } from 'react'
import { useReducedMotion } from 'motion/react'
import { blendOf, useBrand } from '../../lib/brand'
import { drawPieces } from './crowd'

/* the crowd along the foot of the page, drawn back to front on a 1440px strip: where each stands, its width, how far its middle is below the top, its turn */
type Piece = { k: string; x: number; s: number; y: number; a: number }
const CROWD: Piece[] = [
  { k: 'ace', x: 258, s: 246, y: 138, a: -0.13 }, { k: 'pack', x: 786, s: 250, y: 140, a: 0.1 }, { k: 'dice', x: 1182, s: 200, y: 148, a: 0.06 },
  { k: 'chip', x: 84, s: 246, y: 156, a: -0.2 }, { k: 'football', x: 588, s: 240, y: 148, a: 0.14 }, { k: 'chip', x: 1356, s: 240, y: 150, a: 0.42 },
  { k: 'lotto', x: 414, s: 164, y: 182, a: 0.08 }, { k: 'yes', x: 988, s: 226, y: 172, a: -0.05 },
]
/* light to dark is thin to dense: a dot, a colon, a hash, an at */
const RAMP = '.:-=+*#%@'
const CW = 5, CH = 8
const VS = 'attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}'
/* one mark to a cell, chosen by how bright the picture is there; the colour is a soft pool of light laid over the grey */
const FS = `precision highp float;uniform sampler2D art,ink;uniform vec2 size,cell,grid;uniform float marks;uniform vec4 light;uniform vec3 own;
void main(){vec2 at=vec2(gl_FragCoord.x,size.y-gl_FragCoord.y),c=floor(at/cell);vec4 a=texture2D(art,(c+.5)/grid);if(a.a<.5)discard;
float v=clamp(dot(a.rgb/a.a,vec3(.3,.59,.11)),0.,.999),l=floor(v*marks),k=texture2D(ink,(vec2(l,0.)*cell+mod(at,cell))/vec2(marks*cell.x,cell.y)).a;
float d=distance(at,light.xy)/light.z,n=(d<.42?mix(1.,.5,d/.42):mix(.5,0.,min(1.,(d-.42)/.58)))*light.w;
float o=k*mix(.27*mix(.72,1.,at.y/size.y),1.,n);gl_FragColor=vec4(mix(vec3(1.,.975,.945),own,min(1.,n*2.2))*o,o);}`
function press(c: HTMLCanvasElement) {
  const gl = c.getContext('webgl', { premultipliedAlpha: true, antialias: false, powerPreference: 'low-power' })
  if (!gl) return null
  const pr = gl.createProgram()!
  for (const [t, src] of [[gl.VERTEX_SHADER, VS], [gl.FRAGMENT_SHADER, FS]] as const) { const sh = gl.createShader(t)!; gl.shaderSource(sh, src); gl.compileShader(sh); gl.attachShader(pr, sh) }
  gl.bindAttribLocation(pr, 0, 'p'); gl.linkProgram(pr); if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) return null
  gl.useProgram(pr); gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0)
  const U = (n: string) => gl.getUniformLocation(pr, n), u = { size: U('size'), cell: U('cell'), grid: U('grid'), marks: U('marks'), light: U('light'), own: U('own') }
  const tex = [0, 1].map((i) => { gl.activeTexture(gl.TEXTURE0 + i); const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t); for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, gl.NEAREST], [gl.TEXTURE_MAG_FILTER, gl.NEAREST], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, k, v); return t })
  gl.uniform1i(U('art'), 0); gl.uniform1i(U('ink'), 1)
  const load = (i: number, im: HTMLCanvasElement) => { gl.activeTexture(gl.TEXTURE0 + i); gl.bindTexture(gl.TEXTURE_2D, tex[i]); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, im) }
  return { gl, u, load }
}

/**
 * The end of the page: the pieces of the games as a crowd, drawn in small grey type. A soft light in the visitor's colour follows the pointer and
 * the piece under it looks up. On a phone the light walks along by itself. Drawn only while it is on screen and something is moving.
 */
export default function Letters({ className = '' }: { className?: string }) {
  const ref = useRef<HTMLCanvasElement>(null), own = useBrand(), calm = !!useReducedMotion()
  const look = useRef(''), wake = useRef(() => {})
  look.current = own.on ? blendOf(own.acc).run[2] : '#ff7d12'
  useEffect(() => { wake.current() }, [own.acc, own.on])
  useEffect(() => {
    const c = ref.current!, low = document.createElement('canvas'), lg = low.getContext('2d', { willReadFrequently: true })!, p = press(c)
    if (!p) return
    const { gl, u, load } = p
    const touch = matchMedia('(hover: none)').matches
    let dead = false, raf = 0, shown = false, W = 0, H = 0, cols = 0, rows = 0, dpr = 1, big = 1, last = 0, walk = touch || calm
    let light = { x: 0, y: 0, k: 0 }, aim = { x: 0, y: 0, k: 0 }, up: number[] = []
    let art: Record<string, HTMLCanvasElement> = {}
    let inked = 0

    /* every mark once, in a row */
    const print = () => {
      const m = document.createElement('canvas'); m.width = RAMP.length * CW * dpr; m.height = CH * dpr
      const x = m.getContext('2d')!; x.scale(dpr, dpr); x.fillStyle = '#fff'; x.font = '700 8px ui-monospace, "SF Mono", Menlo, Consolas, monospace'; x.textAlign = 'center'; x.textBaseline = 'middle'
      ;[...RAMP].forEach((l, i) => x.fillText(l, (i + 0.5) * CW, CH / 2 + 0.4))
      load(1, m); inked = dpr
    }
    const mid = (q: Piece) => W / 2 + (q.x - 720) * big
    const size = () => {
      W = c.clientWidth; H = c.clientHeight; dpr = Math.min(2, Math.max(1, Math.round(devicePixelRatio || 1)))
      c.width = Math.round(W * dpr); c.height = Math.round(H * dpr); cols = Math.ceil(W / CW); rows = Math.ceil(H / CH); low.width = cols; low.height = rows
      big = W < 720 ? 0.64 : Math.max(0.92, W / 1440); if (!up.length) up = CROWD.map(() => 0)
      if (!light.k) { light = { x: mid(CROWD[4]) + 60 * big, y: H * 0.6, k: 1 }; aim = { ...light } }
      ask()
    }
    const paint = () => {
      if (inked !== dpr) print()
      /* the crowd itself, one pixel for each mark, with a thin dark line left round whoever is in front */
      lg.clearRect(0, 0, cols, rows); lg.imageSmoothingQuality = 'high'
      CROWD.forEach((q, i) => {
        const im = art[q.k], s = q.s * big, x = mid(q); if (!im || x + s / 2 < 0 || x - s / 2 > W) return
        lg.save(); lg.scale(1 / CW, 1 / CH); lg.translate(x, q.y * big - up[i] * 16 * big); lg.rotate(q.a + up[i] * (i % 2 ? 0.07 : -0.07))
        const r = s + 18; lg.globalCompositeOperation = 'destination-out'; lg.drawImage(im, -r / 2, -r / 2, r, r); lg.globalCompositeOperation = 'source-over'; lg.drawImage(im, -s / 2, -s / 2, s, s); lg.restore()
      })
      load(0, low)
      const n = parseInt(look.current.slice(1), 16)
      gl.viewport(0, 0, c.width, c.height); gl.uniform2f(u.size, c.width, c.height); gl.uniform2f(u.cell, CW * dpr, CH * dpr); gl.uniform2f(u.grid, cols, rows); gl.uniform1f(u.marks, RAMP.length)
      gl.uniform4f(u.light, light.x * dpr, light.y * dpr, (W < 720 ? 160 : 250 * big) * dpr, light.k); gl.uniform3f(u.own, (n >> 16) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255)
      gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT); gl.drawArrays(gl.TRIANGLES, 0, 3)
    }
    const frame = (t: number) => {
      raf = 0; if (dead || !shown) return
      const dt = Math.min(0.05, (t - last) / 1000 || 0.016); last = t
      if (walk && !calm) { const u = t / 5200; aim = { x: W * (0.5 + 0.42 * Math.sin(u)), y: H * (0.58 + 0.1 * Math.sin(u * 2.3)), k: 1 } }
      const e = calm ? 1 : 1 - Math.exp(-dt * 7); light.x += (aim.x - light.x) * e; light.y += (aim.y - light.y) * e; light.k += (aim.k - light.k) * e
      let busy = Math.abs(aim.x - light.x) + Math.abs(aim.y - light.y) > 0.4 || Math.abs(aim.k - light.k) > 0.01
      CROWD.forEach((q, i) => { const to = calm ? 0 : Math.max(0, 1 - Math.abs(mid(q) - light.x) / (q.s * big * 0.7)) * light.k; up[i] += (to - up[i]) * (1 - Math.exp(-dt * 9)); if (Math.abs(to - up[i]) > 0.004) busy = true })
      paint()
      if (busy || (walk && !calm)) ask()
    }
    const ask = () => { if (!raf && shown && !dead) { if (performance.now() - last > 100) last = performance.now(); raf = requestAnimationFrame(frame) } }
    wake.current = ask
    const move = (ev: PointerEvent) => {
      if (!shown || calm) return
      const r = c.getBoundingClientRect(), inside = ev.clientY > r.top - 60
      if (ev.pointerType === 'mouse') { if (inside) { walk = false; aim = { x: ev.clientX - r.left, y: ev.clientY - r.top, k: 1 } } } else if (inside) { walk = false; aim = { x: ev.clientX - r.left, y: ev.clientY - r.top, k: 1 }; clearTimeout(back); back = window.setTimeout(() => { walk = true; ask() }, 2200) }
      ask()
    }
    let back = 0
    const near = new IntersectionObserver((all) => { const e = all[all.length - 1]; 
      if (!e.isIntersecting) return
      near.disconnect()
      document.fonts.ready.then(() => { if (!dead) { art = drawPieces(); ask() } })
    }, { rootMargin: '900px' }); near.observe(c)
    const io = new IntersectionObserver((all) => { const e = all[all.length - 1];  shown = e.isIntersecting; if (shown) ask() }); io.observe(c)
    const ro = new ResizeObserver(size); ro.observe(c)
    addEventListener('pointermove', move, { passive: true }); addEventListener('pointerdown', move, { passive: true })
    return () => { dead = true; cancelAnimationFrame(raf); clearTimeout(back); wake.current = () => {}; near.disconnect(); io.disconnect(); ro.disconnect(); removeEventListener('pointermove', move); removeEventListener('pointerdown', move) }
  }, [calm])
  return <canvas ref={ref} aria-hidden="true" className={`block w-full ${className}`} />
}
