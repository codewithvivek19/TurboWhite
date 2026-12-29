import {
  ACESFilmicToneMapping, BoxGeometry, CanvasTexture, CircleGeometry, Color, CylinderGeometry, DirectionalLight, DoubleSide, Group, InstancedMesh, LatheGeometry, Matrix4, Mesh, MeshPhysicalMaterial, PerspectiveCamera,
  RingGeometry, Scene, SphereGeometry, SRGBColorSpace, Texture, Vector2, WebGLRenderer, type BufferAttribute, type BufferGeometry,
} from 'three'
import { blendOf, inkOn, KIT, ladder, type Brand } from '../../lib/brand'
import { markFonts, paintMark } from './markPaint'
import { LIGHTS, room } from './things3d'

/**
 * The two things an operator's games are played with, made for that operator: a roulette wheel with their logo on its cap and their colour in
 * its pockets, and a coin struck with their logo. Real models under the same window as the rest of the site.
 */
export const ORDER = [0, 32, 15, 19, 4, 21, 2, 25, 17, 34, 6, 27, 13, 36, 11, 30, 8, 23, 10, 5, 24, 16, 33, 1, 20, 14, 31, 9, 22, 18, 29, 7, 28, 12, 35, 3, 26]
const RED = new Set([1, 3, 5, 7, 9, 12, 14, 16, 18, 19, 21, 23, 25, 27, 30, 32, 34, 36])
/** Whether a pocket is in the house colour (the other half are black; zero is plain). */
/** A house colour that is itself nearly black plays against white instead. */
export const other = (b: Brand) => (blendOf(b.acc).name === 'Graphite' ? { name: 'White', fill: '#efe7da', ink: '#1a1210', zero: '#0f7a4c' } : { name: 'Black', fill: '#141012', ink: '#fbf6ee', zero: '#efe7da' })
export const isHouse = (n: number) => RED.has(n)
export const pocket = (n: number) => (ORDER.indexOf(n) / 37) * Math.PI * 2

const canvas = (w: number, h = w) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return [c, c.getContext('2d')!] as const }
const tex = (c: HTMLCanvasElement, colour = true) => { const t = new CanvasTexture(c); if (colour) t.colorSpace = SRGBColorSpace; t.anisotropy = 8; return t }
const say = (b: Brand) => (KIT[b.mark].up ? b.name.toUpperCase() : b.name)
const face = (b: Brand, px: number) => `800 ${px * KIT[b.mark].size}px ${KIT[b.mark].font}, 'Schibsted Grotesk', sans-serif`
/** Everything printed on the wheel, seen from straight above. One unit is the wheel's radius. With `near` the name reads from the side facing the viewer. */
function print(b: Brand, near = false) {
  const S = 2048, [c, g] = canvas(S), t = ladder(b.acc), o = other(b), R = S / 2, seg = (Math.PI * 2) / 37
  g.fillStyle = t[1]; g.fillRect(0, 0, S, S); g.translate(R, R)
  ORDER.forEach((n, i) => {
    g.save(); g.rotate(i * seg); g.beginPath(); g.moveTo(0, 0); g.arc(0, 0, R * 0.835, -Math.PI / 2 - seg / 2, -Math.PI / 2 + seg / 2); g.closePath()
    g.fillStyle = n === 0 ? o.zero : isHouse(n) ? b.acc : o.fill; g.fill()
    g.fillStyle = n === 0 ? inkOn(o.zero) : isHouse(n) ? inkOn(b.acc) : o.ink; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = `700 ${R * 0.088}px 'Schibsted Grotesk', sans-serif`; g.fillText(String(n), 0, -R * 0.758); g.restore()
  })
  /* the name, going round the cone */
  g.beginPath(); g.arc(0, 0, R * 0.52, 0, 7); g.fillStyle = t[2]; g.fill()
  g.fillStyle = '#fff6ea'; g.font = face(b, R * 0.088); g.textAlign = 'center'; g.textBaseline = 'middle'
  const word = say(b), rad = R * 0.415, w = [...word].map((x) => g.measureText(x).width), sum = w.reduce((a, v) => a + v, 0), gap = R * 0.22, n = Math.max(1, Math.floor((Math.PI * 2 * rad) / (sum + gap)))
  const way = near ? -1 : 1
  for (let k = 0; k < n; k++) { let a = (k / n) * Math.PI * 2 - (way * sum) / rad / 2; [...word].forEach((x, i) => { a += (way * w[i]) / rad / 2; g.save(); g.rotate(a); g.translate(0, -rad); if (near) g.rotate(Math.PI); g.fillText(x, 0, 0); g.restore(); a += (way * w[i]) / rad / 2 }) }
  return tex(c)
}
/** The enamel cap: the logo, white on the house colour. */
function cap(b: Brand) { const [c, g] = canvas(768); g.fillStyle = b.acc; g.fillRect(0, 0, 768, 768); g.drawImage(paintMark(b, 460, inkOn(b.acc)), 154, 154); return tex(c) }
/** The die the coin is struck with: height, softened so that every edge is a slope that light can run along. */
function strike(b: Brand) {
  const S = 1024, [c, g] = canvas(S), m = paintMark(b, 520, '#fff'); g.fillStyle = '#3a3a3a'; g.fillRect(0, 0, S, S)
  g.strokeStyle = '#fff'; g.lineWidth = 46; g.beginPath(); g.arc(S / 2, S / 2, S * 0.47, 0, 7); g.stroke()
  g.fillStyle = '#c8c8c8'; for (let i = 0; i < 84; i++) { const a = (i / 84) * Math.PI * 2; g.beginPath(); g.arc(S / 2 + Math.cos(a) * S * 0.418, S / 2 + Math.sin(a) * S * 0.418, 8, 0, 7); g.fill() }
  g.drawImage(m, 252, 252); const [d, h] = canvas(S); h.filter = 'blur(3px)'; h.drawImage(c, 0, 0)
  return tex(d, false)
}
const lathe = (p: [number, number][], n = 148) => new LatheGeometry(p.map(([x, y]) => new Vector2(x, y)), n)
/** Prints a turned part from above. */
const flat = (g: BufferGeometry) => { const p = g.attributes.position as BufferAttribute, u = g.attributes.uv as BufferAttribute; for (let i = 0; i < p.count; i++) u.setXY(i, 0.5 + p.getX(i) / 2, 0.5 - p.getZ(i) / 2); return g }

function build() {
  const r = new WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance' }); r.toneMapping = ACESFilmicToneMapping; r.setClearColor(0, 0)
  const scene = new Scene(), cam = new PerspectiveCamera(22, 1, 0.1, 30), key = new DirectionalLight('#fff1e0', 2.1); key.position.set(-3, 6, 2); scene.add(key); scene.environment = room(r, 'studio')
  /* ── the wheel ── */
  const wheel = new Group(), rotor = new Group(), brass = new MeshPhysicalMaterial({ color: '#d9b777', metalness: 1, roughness: 0.24 }), steel = new MeshPhysicalMaterial({ color: '#e6e1da', metalness: 1, roughness: 0.2 })
  const bowl = new MeshPhysicalMaterial({ roughness: 0.42, clearcoat: 1, clearcoatRoughness: 0.08, side: DoubleSide }), disc = new MeshPhysicalMaterial({ roughness: 0.46, clearcoat: 0.7, clearcoatRoughness: 0.16 }), top = new MeshPhysicalMaterial({ roughness: 0.3, clearcoat: 1, clearcoatRoughness: 0.06 })
  wheel.add(new Mesh(lathe([[1.22, 0.05], [1.22, 0.2], [1.2, 0.225], [1.13, 0.235], [1.1, 0.225], [1.07, 0.19], [1.0, 0.13], [0.9, 0.07], [0.855, 0.05], [0.845, 0.02]]), bowl))
  wheel.add(new Mesh(lathe([[1.082, 0.204], [1.075, 0.21], [1.066, 0.196]]), brass))
  for (let i = 0; i < 8; i++) { const a = (i / 8) * Math.PI * 2 + 0.2, m = new Mesh(new SphereGeometry(0.034, 20, 12), brass); m.scale.set(i % 2 ? 1.7 : 0.6, 0.45, i % 2 ? 0.6 : 1.7); m.position.set(Math.cos(a) * 0.985, 0.13, Math.sin(a) * 0.985); m.rotation.set(0, -a, 0); wheel.add(m) }
  rotor.add(new Mesh(flat(lathe([[0.835, 0.02], [0.83, 0.045], [0.68, 0.045]])), disc), new Mesh(flat(lathe([[0.68, 0.045], [0.66, -0.03], [0.53, -0.03], [0.515, 0.05]])), disc))
  rotor.add(new Mesh(flat(lathe([[0.515, 0.05], [0.49, 0.062], [0.3, 0.125], [0.23, 0.15]])), disc), new Mesh(lathe([[0.838, 0.03], [0.834, 0.052], [0.826, 0.052], [0.824, 0.044]]), steel), new Mesh(lathe([[0.69, 0.044], [0.686, 0.053], [0.676, 0.053], [0.67, 0.04]]), steel), new Mesh(lathe([[0.53, 0.04], [0.526, 0.062], [0.508, 0.064], [0.502, 0.055]]), steel))
  const fret = new InstancedMesh(new BoxGeometry(0.006, 0.075, 0.15), steel, 37), M = new Matrix4(), Q = new Matrix4(); for (let i = 0; i < 37; i++) { const a = ((i + 0.5) / 37) * Math.PI * 2; M.makeRotationY(-a); Q.makeTranslation(0, 0.004, -0.598); fret.setMatrixAt(i, M.multiply(Q)) } rotor.add(fret)
  rotor.add(new Mesh(lathe([[0.265, 0.13], [0.262, 0.19], [0.25, 0.215], [0.232, 0.222], [0.214, 0.216], [0.206, 0.2]], 96), brass)); const lid = new Mesh(new CircleGeometry(0.21, 80), top); lid.rotation.x = -Math.PI / 2; lid.position.y = 0.206; rotor.add(lid)
  const ball = new Mesh(new SphereGeometry(0.036, 32, 20), new MeshPhysicalMaterial({ color: '#fbf5ea', roughness: 0.25, clearcoat: 0.8 })), shade = new Mesh(new CircleGeometry(0.05, 24), new MeshPhysicalMaterial({ color: '#000', transparent: true, opacity: 0.4 })); shade.rotation.x = -Math.PI / 2; wheel.add(rotor, ball, shade)
  /* ── the coin ── */
  const coin = new Group(), rim = new CylinderGeometry(0.5, 0.5, 0.062, 480, 1, true), rp = rim.attributes.position as BufferAttribute
  for (let i = 0; i < rp.count; i++) { const k = 1 - 0.006 * (Math.floor(i % 481) % 4 < 2 ? 1 : 0); rp.setX(i, rp.getX(i) * k); rp.setZ(i, rp.getZ(i) * k) } rim.rotateX(Math.PI / 2); rim.computeVertexNormals()
  const yes = new MeshPhysicalMaterial({ metalness: 1, roughness: 0.3, bumpScale: 11 }), no = new MeshPhysicalMaterial({ color: '#4b4644', metalness: 1, roughness: 0.32, bumpScale: 11 }), edge = new MeshPhysicalMaterial({ metalness: 1, roughness: 0.28 })
  const f = new Mesh(new CircleGeometry(0.499, 160), yes), k = new Mesh(new CircleGeometry(0.499, 160), no); f.position.z = 0.031; k.position.z = -0.031; k.rotation.y = Math.PI; coin.add(new Mesh(rim, edge), f, k)
  /* each brand's print is kept, so three phones in one brand share it */
  const kept = new Map<string, Promise<{ wheel?: [Texture, Texture]; coin?: Texture }>>()
  const dress = (b: Brand, what: 'wheel' | 'coin', near = false) => {
    const id = [what, near, b.name, b.acc, b.mark].join('~'); let p = kept.get(id)
    if (!p) { p = markFonts(b).then(() => (what === 'wheel' ? { wheel: [print(b, near), cap(b)] as [Texture, Texture] } : { coin: strike(b) })); kept.set(id, p); if (kept.size > 6) { const [old, q] = kept.entries().next().value!; kept.delete(old); q.then((v) => { v.wheel?.forEach((t) => t.dispose()); v.coin?.dispose() }) } }
    return p
  }
  return { r, scene, cam, wheel, rotor, ball, shade, coin, mats: { bowl, disc, top, yes, no, edge }, dress }
}
let kit: ReturnType<typeof build> | null = null
export const loadHouse = () => (kit ??= build())
export type Print = Awaited<ReturnType<ReturnType<typeof build>['dress']>>
export const dressed = (b: Brand, what: 'wheel' | 'coin', near = false) => (kit ??= build()).dress(b, what, near)
export const put = (m: MeshPhysicalMaterial, k: 'map' | 'bumpMap', t: Texture) => { if (m[k] !== t) { const first = !m[k]; m[k] = t; if (first) m.needsUpdate = true } }
function shoot(out: HTMLCanvasElement, what: Group, w: number, h: number, exposure: number) {
  const { r, scene, cam } = kit!, el = r.domElement; if (el.width < w || el.height < h) r.setSize(Math.max(w, el.width), Math.max(h, el.height), false)
  cam.aspect = w / h; cam.updateProjectionMatrix(); r.toneMappingExposure = LIGHTS.studio.exposure * exposure; scene.add(what); r.setViewport(0, 0, w, h); r.setScissor(0, 0, w, h); r.setScissorTest(true); r.clear(); r.render(scene, cam); scene.remove(what)
  if (out.width !== w || out.height !== h) { out.width = w; out.height = h }
  const c = out.getContext('2d')!; c.clearRect(0, 0, w, h); c.drawImage(el, 0, el.height - h, w, h, 0, 0, w, h)
}
/** `spin` is how far the wheel has turned; the ball is at `at` (in the room, not on the wheel), `out` from 0 in a pocket to 1 up on the track. */
export function drawWheel(out: HTMLCanvasElement, b: Brand, p: Print, w: number, h: number, s: { spin: number; at: number; out: number; hop: number }) {
  if (!p.wheel) return
  const k = kit!, t = ladder(b.acc), rad = 0.598 + s.out * 0.36, y = -0.03 + 0.036 + s.out * 0.115 + s.hop
  put(k.mats.disc, 'map', p.wheel[0]); put(k.mats.top, 'map', p.wheel[1]); k.mats.bowl.color.set(t[1])
  k.rotor.rotation.y = -s.spin; k.ball.position.set(Math.sin(s.at) * rad, y, -Math.cos(s.at) * rad); k.shade.position.set(k.ball.position.x + 0.012, y - 0.034 - s.hop, k.ball.position.z + 0.01); k.shade.visible = s.out < 0.02
  k.cam.position.set(0, 5.35, 3.5); k.cam.lookAt(0, 0, 0.02); shoot(out, k.wheel, w, h, 1)
}
export function drawCoin(out: HTMLCanvasElement, b: Brand, p: Print, w: number, h: number, rx: number, ry: number) {
  if (!p.coin) return
  const k = kit!, { yes, no, edge } = k.mats; put(yes, 'bumpMap', p.coin); put(no, 'bumpMap', p.coin)
  yes.color.copy(new Color(b.acc)).lerp(new Color('#ffffff'), 0.16); edge.color.copy(yes.color)
  k.coin.rotation.set(rx, ry, 0); k.cam.position.set(0, 0, 2.85); k.cam.lookAt(0, 0, 0); shoot(out, k.coin, w, h, 1.15)
}
