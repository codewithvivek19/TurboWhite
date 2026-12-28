import {
  ACESFilmicToneMapping, BufferAttribute, BufferGeometry, CanvasTexture, DirectionalLight, DoubleSide, Group, Mesh, MeshPhysicalMaterial, PerspectiveCamera, Scene, SRGBColorSpace, Texture, WebGLRenderer,
} from 'three'
import { inkOn, KIT, ladder, type Brand } from '../../lib/brand'
import { card, drawThing, LIGHTS, loadThings, room, type Kind, type Light } from './things3d'
import { lit } from './Dots'

/**
 * A foil pack that can be torn, and the three cards inside. The foil is one sheet cut along a ragged line: the strip above it curls away from
 * wherever the tear has got to. The print on it, and on the cards, is painted here in the visitor's brand, around the site's own 3D objects.
 */
const W = 1, H = 1.5, TOP = 0.2, CRIMP = 0.075
export const CARDS: { name: string; kind: Kind; no: string; tone: string }[] = [
  { name: 'Night match', kind: 'ball', no: 'Common', tone: '#0f9a62' }, { name: 'High roller', kind: 'chip', no: 'Rare', tone: '#f2a81d' }, { name: 'Lucky roll', kind: 'die', no: 'Uncommon', tone: '#4340ee' },
]
const rnd = (n: number) => { const v = Math.sin(n * 127.1) * 43758.5453; return v - Math.floor(v) }
const soft = (x: number) => { const i = Math.floor(x), f = x - i, u = f * f * (3 - 2 * f); return rnd(i) * (1 - u) + rnd(i + 1) * u }
const step = (a: number, b: number, v: number) => { const t = Math.max(0, Math.min(1, (v - a) / (b - a))); return t * t * (3 - 2 * t) }
/** where the foil gives way, across the pack */
const ragged = (x: number) => H / 2 - TOP + (soft(x * 26 + 9) - 0.5) * 0.02 + (soft(x * 90) - 0.5) * 0.008
/** how far the foil stands off the middle: full of cards, flat at the seams, with folds running in from the crimps */
function puff(x: number, y: number) {
  const u = Math.min(1, Math.abs(x) / (W / 2)), e = H / 2 - CRIMP - Math.abs(y), v = step(0, 0.3, e)
  const fold = Math.sin(x * 31 + soft(x * 7) * 7) * 0.011 * step(0, 0.03, e) * (1 - step(0.03, 0.34, e)) + Math.sin(y * 24 + x * 9) * 0.0035 * step(0.62, 0.95, u)
  return Math.max(0.003, 0.004 + Math.pow(1 - Math.pow(u, 3.2), 0.7) * (0.02 + 0.066 * v) * step(-0.004, 0.02, e) + fold * (1 - u ** 6))
}
/** One side of one part of the pack: `lo` to `hi` are its edges, which may be ragged. */
function sheet(lo: (x: number) => number, hi: (x: number) => number, ny: number, side: 1 | -1) {
  const nx = 110, P = new Float32Array((nx + 1) * (ny + 1) * 3), N = new Float32Array(P.length), U = new Float32Array((nx + 1) * (ny + 1) * 2), I: number[] = []
  for (let j = 0, k = 0; j <= ny; j++) for (let i = 0; i <= nx; i++, k++) {
    const x = (i / nx - 0.5) * W, y = lo(x) + (hi(x) - lo(x)) * (j / ny), d = 0.004, dx = (puff(x + d, y) - puff(x - d, y)) / (2 * d), dy = (puff(x, y + d) - puff(x, y - d)) / (2 * d), l = Math.hypot(dx, dy, 1)
    P.set([x, y, side * puff(x, y)], k * 3); N.set([(-dx) / l, (-dy) / l, side / l], k * 3); U.set([side > 0 ? x / W + 0.5 : 0.5 - x / W, y / H + 0.5], k * 2)
    if (i < nx && j < ny) { const a = k, b = k + 1, c = k + nx + 1, e = c + 1; if (side > 0) I.push(a, b, e, a, e, c); else I.push(a, e, b, a, c, e) }
  }
  const g = new BufferGeometry(); g.setAttribute('position', new BufferAttribute(P, 3)); g.setAttribute('normal', new BufferAttribute(N, 3)); g.setAttribute('uv', new BufferAttribute(U, 2)); g.setIndex(I); return g
}

const canvas = (w: number, h: number) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return [c, c.getContext('2d')!] as const }
const tex = (c: HTMLCanvasElement, colour = true) => { const t = new CanvasTexture(c); if (colour) t.colorSpace = SRGBColorSpace; t.anisotropy = 8; return t }
const face = (b: Brand, px: number) => `800 ${px * KIT[b.mark].size}px ${KIT[b.mark].font}, 'Schibsted Grotesk', sans-serif`
const say = (b: Brand) => (KIT[b.mark].up ? b.name.toUpperCase() : b.name)
/** A light rising behind the picture, set in squares: the colour of `tones` gives way from the middle outwards. */
function burst(g: CanvasRenderingContext2D, w: number, h: number, cx: number, cy: number, tones: string[], cell: number, r: number) {
  for (let y = 0; y < h / cell; y++) for (let x = 0; x < w / cell; x++) {
    const dx = x * cell - cx, dy = y * cell - cy, a = Math.atan2(dy, dx), ray = 0.5 + 0.5 * Math.cos(a * 16), v = 1.15 - Math.hypot(dx, dy) / r + ray * 0.2
    const n = v * (tones.length - 1), i = Math.max(0, Math.min(tones.length - 2, Math.floor(n))), k = Math.max(0, Math.min(1, n - i))
    g.fillStyle = tones[lit(x, y, k) ? i + 1 : i]; g.fillRect(x * cell, y * cell, cell, cell)
  }
}
/* the objects share one stage, so they sit for their pictures one at a time */
let queue: Promise<unknown> = Promise.resolve()
const picture = (kind: Kind, px: number, turn: [number, number, number]) => { const p = queue.then(() => shoot(kind, px, turn)); queue = p.catch(() => {}); return p }
async function shoot(kind: Kind, px: number, turn: [number, number, number]) {
  /* the die is clear, and by the window it bends a pane of it into view */
  const l: Light = kind === 'die' ? 'sun' : 'day', kit = await loadThings([kind], l), [c] = canvas(px, px); drawThing(kit, c, kind, l, ...turn, px); return c
}
/** The print on the foil. */
async function wrapper(b: Brand) {
  const [c, g] = canvas(1024, 1536), t = ladder(b.acc), ink = inkOn(b.acc)
  await document.fonts.load(face(b, 100), b.name).catch(() => null)
  burst(g, 1024, 1536, 512, 860, [t[1], t[2], t[3], t[4], t[5]], 8, 1000)
  const ball = await picture('ball', 760, [0.35, 0.5, 0.2])
  g.save(); g.shadowColor = 'rgba(20,6,0,.55)'; g.shadowBlur = 60; g.shadowOffsetY = 34; g.drawImage(ball, 132, 520, 760, 760); g.restore()
  g.fillStyle = '#fff'; g.textAlign = 'center'; g.font = face(b, 150); const w = g.measureText(say(b)).width; if (w > 860) g.font = face(b, (150 * 860) / w)
  g.shadowColor = 'rgba(20,6,0,.45)'; g.shadowBlur = 18; g.shadowOffsetY = 5; g.fillText(say(b), 512, 474); g.shadowColor = 'transparent'
  g.fillStyle = t[0]; g.fillRect(0, 1290, 1024, 92); g.fillStyle = '#fff'; g.font = "600 46px 'Schibsted Grotesk', sans-serif"; g.fillText('First edition', 330, 1352); g.fillText('3 cards', 760, 1352)
  /* bare foil at both crimps, and a printed line to tear along */
  g.fillStyle = '#d9d4cc'; g.fillRect(0, 0, 1024, 82); g.fillRect(0, 1454, 1024, 82); g.fillStyle = ink === '#ffffff' ? 'rgba(255,255,255,.8)' : 'rgba(20,16,14,.75)'
  for (let x = 14; x < 1024; x += 40) g.fillRect(x, 202, 22, 5)
  /* relief: pressed ridges in the crimps, small creases everywhere */
  const [m, q] = canvas(1024, 1536); q.fillStyle = '#808080'; q.fillRect(0, 0, 1024, 1536)
  for (const y of [0, 1454]) for (let k = 0; k < 82; k += 9) { q.fillStyle = '#d8d8d8'; q.fillRect(0, y + k, 1024, 4) }
  for (let i = 0; i < 150; i++) { const x = rnd(i) * 1024, y = rnd(i + 400) * 1536, a = (rnd(i + 90) - 0.5) * 1.6 + (y < 500 || y > 1200 ? 1.57 : 0), l = 40 + rnd(i + 7) * 170; q.strokeStyle = i % 2 ? 'rgba(255,255,255,.16)' : 'rgba(0,0,0,.16)'; q.lineWidth = 1 + rnd(i + 3) * 3; q.beginPath(); q.moveTo(x, y); q.quadraticCurveTo(x + Math.cos(a) * l * 0.5 + 14, y + Math.sin(a) * l * 0.5 - 10, x + Math.cos(a) * l, y + Math.sin(a) * l); q.stroke() }
  return [tex(c), tex(m, false)] as const
}
async function front(b: Brand, i: number) {
  const C = CARDS[i], [c, g] = canvas(716, 1000), t = ladder(C.tone), rare = i === 1
  g.fillStyle = rare ? '#e9d7a4' : '#f7f3ec'; g.fillRect(0, 0, 716, 1000)
  g.save(); g.beginPath(); g.roundRect(34, 34, 648, 776, 22); g.clip(); g.translate(34, 34); burst(g, 648, 776, 324, 420, [t[0], t[1], t[2], t[3], t[4], t[5]], 6, rare ? 640 : 560)
  const p = await picture(C.kind, 600, C.kind === 'chip' ? [-0.42, 0.5, 0.16] : [0.5, 0.65, 0.12]); g.shadowColor = 'rgba(0,0,0,.6)'; g.shadowBlur = 50; g.shadowOffsetY = 30; const s = C.kind === 'die' ? 560 : 610; g.drawImage(p, 324 - s / 2, 392 - s / 2, s, s); g.restore()
  g.fillStyle = '#17110d'; g.textBaseline = 'alphabetic'; g.font = "640 62px 'Schibsted Grotesk', sans-serif"; g.fillText(C.name, 40, 886)
  g.font = "500 32px 'Schibsted Grotesk', sans-serif"; g.fillStyle = '#4d423b'; g.fillText(C.no, 41, 940); g.textAlign = 'right'; g.font = face(b, 36); g.fillStyle = '#17110d'; g.fillText(say(b), 678, 940)
  return tex(c)
}
function back(b: Brand) {
  const [c, g] = canvas(716, 1000), t = ladder(b.acc); g.fillStyle = '#f7f3ec'; g.fillRect(0, 0, 716, 1000); g.save(); g.beginPath(); g.roundRect(34, 34, 648, 932, 22); g.clip(); burst(g, 716, 1000, 358, 500, [t[1], t[2], t[3], t[4]], 8, 760)
  g.fillStyle = '#fff'; g.textAlign = 'center'; g.font = face(b, 108); const w = g.measureText(say(b)).width; if (w > 540) g.font = face(b, (108 * 540) / w); g.shadowColor = 'rgba(20,6,0,.4)'; g.shadowBlur = 16; g.fillText(say(b), 358, 535); g.restore(); return tex(c)
}

/** What the scene looks like at a moment: `tear` runs 0 to 1 across the pack, `off` lifts the strip away, `out` brings the cards up, `turn` shows each face. */
export type Moment = { tear: number; off: number; out: number; turn: [number, number, number]; rx?: number; ry?: number; only?: number; /** which card is in each place, left to right */ hand?: number[]; /** torn from the right instead */ flip?: boolean }
async function build() {
  const r = new WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance' }); r.toneMapping = ACESFilmicToneMapping; r.setClearColor(0, 0)
  const scene = new Scene(), cam = new PerspectiveCamera(24, 1, 0.1, 40), key = new DirectionalLight('#fff', 2), env = {} as Record<Light, Texture>; scene.add(key)
  const foil = new MeshPhysicalMaterial({ metalness: 0.62, roughness: 0.3, bumpScale: 3.2, clearcoat: 0.5, clearcoatRoughness: 0.22, transparent: true }), inner = new MeshPhysicalMaterial({ color: '#cfc9c0', metalness: 1, roughness: 0.36, side: DoubleSide, transparent: true })
  const pack = new Group(), strip = new Group(), linings: Mesh[] = [], low = () => -H / 2, high = () => H / 2, parts: Mesh[] = []
  for (const s of [1, -1] as const) {
    const g = sheet(low, ragged, 130, s); pack.add(new Mesh(g, foil)); const i = new Mesh(g, inner); i.scale.set(0.996, 1, 0.94); pack.add(i); linings.push(i)
    const q = sheet(ragged, high, 26, s); q.userData.rest = (q.attributes.position.array as Float32Array).slice(); q.userData.flat = (q.attributes.normal.array as Float32Array).slice(); const m = new Mesh(q, foil), n = new Mesh(q, inner); n.scale.set(1, 1, 0.94); strip.add(m, n); linings.push(n); parts.push(m)
  }
  const cards = new Group(), fronts: MeshPhysicalMaterial[] = [], backs: MeshPhysicalMaterial[] = []
  for (let i = 0; i < 3; i++) { const g = card(0.012, new Texture(), new Texture()), [f, k] = g.children as Mesh[]; fronts.push(f.material as MeshPhysicalMaterial); backs.push(k.material as MeshPhysicalMaterial); g.scale.setScalar(1.17); cards.add(g) }
  for (const m of [...fronts, ...backs]) m.color.setScalar(1.45)
  Object.assign(fronts[1], { iridescence: 0.85, iridescenceIOR: 1.7, metalness: 0.28, roughness: 0.26 })
  scene.add(pack, strip, cards)
  const faces = [...fronts]
  let worn = '', bent = '', dressing: Promise<void> = Promise.resolve()
  /* everyone who asks for the same brand waits for the same print */
  const dress = (b: Brand) => { const id = b.name + b.acc + b.mark; if (id !== worn) { worn = id; dressing = print(b, id).catch((e) => { if (worn === id) worn = ''; throw e }) } return dressing }
  const print = async (b: Brand, id: string) => {
    const [[map, bump], k, ...f] = await Promise.all([wrapper(b), back(b), front(b, 0), front(b, 1), front(b, 2)]); if (worn !== id) return
    foil.map?.dispose(); foil.map = map; foil.bumpMap = bump; foil.roughnessMap = null; foil.needsUpdate = true
    f.forEach((t, i) => { fronts[i].map?.dispose(); fronts[i].map = t; fronts[i].needsUpdate = true; backs[i].map = k; backs[i].needsUpdate = true })
  }
  const curl = (t: number, flip = false) => {
    const now = `${t}${flip}`, q = flip ? -1 : 1; if (now === bent) return; bent = now
    const xf = -W / 2 + t * (W + 0.02), k = 3.1
    for (const m of parts) {
      const g = m.geometry as BufferGeometry, p = g.attributes.position as BufferAttribute, R = g.userData.rest as Float32Array
      for (let i = 0; i < p.count; i++) { const x = R[i * 3] * q, y = R[i * 3 + 1], z = R[i * 3 + 2], d = Math.max(0, xf - x), a = Math.min(2.5, d * k), rest = d - a / k; p.setXYZ(i, q * (d ? xf - Math.sin(a) / k - Math.cos(a) * rest - Math.sin(a) * z * 0.6 : x), y + d * d * 0.2, d ? (1 - Math.cos(a)) / k + Math.sin(a) * rest + z * Math.cos(a) * 0.6 : z) }
      p.needsUpdate = true; const n = g.attributes.normal as BufferAttribute; if (t > 0) g.computeVertexNormals(); else { (n.array as Float32Array).set(g.userData.flat); n.needsUpdate = true }
    }
  }
  const pose = (s: Moment, slim: boolean) => {
    curl(s.tear, s.flip); for (const i of linings) i.visible = s.tear > 0
    const rx = s.rx ?? 0, ry = s.ry ?? 0, o = s.off, go = s.out, drop = step(0.12, 0.75, go), q = s.flip ? -1 : 1
    pack.rotation.set(rx, ry, 0); pack.position.set(0, -drop * 2.4, -drop * 0.5); pack.visible = s.only === undefined && drop < 0.99
    strip.rotation.set(rx - o * 1.4, ry + q * o * 1.8, -q * o * 1.1); strip.position.set(q * o * 1.5, o * 0.7 - o * o * 0.5, o * 0.9); strip.visible = s.only === undefined && o < 0.98; foil.opacity = inner.opacity = 1 - step(0.3, 0.62, drop)
    const wide = slim ? 0.42 : 0.98, small = slim ? 0.74 : 1
    cards.children.forEach((c, i) => {
      const x = i - 1, up = step(0, 0.5, go), fan = step(0.42, 1, go), f = s.turn[i]; c.visible = s.only === undefined ? go > 0 || s.tear > 0.2 : s.only === i;
      (c.children[0] as Mesh).material = faces[s.hand?.[i] ?? i]
      if (s.only !== undefined) { c.position.set(0, 0, 0); c.rotation.set(rx, ry, 0); c.scale.setScalar(1.35); return }
      const lift = -0.075 + up * (1 - fan) * 0.52 + fan * 0.05
      c.position.set(x * wide * fan, lift - Math.abs(x) * 0.07 * fan, (i - 1) * 0.014 + fan * (x ? 0 : 0.16) + Math.sin(f * Math.PI) * 0.35); const own = 1 - 0.3 * up; c.rotation.set(rx * own, ry * own + Math.PI * (1 - f), -x * 0.1 * fan); c.scale.setScalar(0.84 + 0.33 * step(0.1, 0.6, go) + 1.17 * (small - 1) * fan)
    })
  }
  const draw = (out: HTMLCanvasElement, l: Light, w: number, h: number, s: Moment, zoom = 1) => {
    const L = LIGHTS[l]; scene.environment = env[l] ??= room(r, l); r.toneMappingExposure = L.exposure * (l === 'sun' ? 1.1 : 1); key.color.set(l === 'sun' ? '#ffd9b4' : L.key[0]); key.intensity = l === 'sun' ? 2.6 : L.key[1]; key.position.set(-2, 3, 4)
    const el = r.domElement; if (el.width < w || el.height < h) r.setSize(Math.max(w, el.width), Math.max(h, el.height), false)
    const slim = w / h < 1.15, view = 2.1 / zoom; cam.aspect = w / h; cam.position.z = view / 2 / Math.tan((12 * Math.PI) / 180); cam.updateProjectionMatrix()
    pose(s, slim)
    r.setViewport(0, 0, w, h); r.setScissor(0, 0, w, h); r.setScissorTest(true); r.clear(); r.render(scene, cam)
    if (out.width !== w || out.height !== h) { out.width = w; out.height = h }
    const c = out.getContext('2d')!; c.clearRect(0, 0, w, h); c.drawImage(el, 0, el.height - h, w, h, 0, 0, w, h)
  }
  return { dress, draw, pose, groups: [pack, strip, cards] as const, slim: (w: number, h: number) => w / h < 1.15 }
}
export type Kit = Awaited<ReturnType<typeof build>>
let kit: Promise<Kit> | null = null
export const loadPack = () => (kit ??= build().catch((e) => { kit = null; throw e }))
export const SEALED: Moment = { tear: 0, off: 0, out: 0, turn: [0, 0, 0] }
