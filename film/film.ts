/**
 * The Turbo film: 28.8 seconds, cut to a 100 bpm bar. A chip rolls in and draws one amber line. Each game is seen close, at night, and then its name
 * fills the frame, cut in two by that line. The line ends up under Turbo's own name. The objects are the ones modelled for the site.
 * Every frame is the average of many exposures taken through different points of the lens at slightly different moments, so the focus, the
 * motion blur, the soft reflections and the smooth edges are all the real thing. Nothing here ships with the site; `film/shoot.mjs` films it.
 */
import {
  AddEquation, AdditiveBlending, BoxGeometry, BufferAttribute, BufferGeometry, CanvasTexture, Color, CustomBlending, DirectionalLight, DoubleSide, HemisphereLight, ShadowMaterial, FloatType, Group, HalfFloatType, InstancedMesh, LinearFilter, LinearSRGBColorSpace, Material, Matrix4, Mesh,
  MeshBasicMaterial, MeshPhysicalMaterial, NoBlending, NoToneMapping, Object3D, OneFactor, OrthographicCamera, PerspectiveCamera, PlaneGeometry, Quaternion, RGBAFormat, Scene, ShaderMaterial, SphereGeometry, SRGBColorSpace, Texture, TextureLoader, Vector2, Vector3, WebGLRenderer, WebGLRenderTarget,
} from 'three'
import { Reflector } from 'three/examples/jsm/objects/Reflector.js'
import { ladder, type Brand } from '../src/lib/brand'
import { loadThings, room, card, dressThings } from '../src/components/brand/things3d'
import { dressed, loadHouse, pocket, put } from '../src/components/brand/house3d'
import { loadPack } from '../src/components/brand/pack3d'
import { loadPhone, SCREEN } from '../src/components/demo/phone3d'
import { LOOKS } from './looks'
import { stills } from './stills'

const size = new URLSearchParams(location.search)
export const W = +(size.get('w') ?? 1920), H = +(size.get('h') ?? 1080), FPS = 30, BAR = 2.4, DUR = BAR * 12
/* a picture for the product grid instead of the film: ?card=casino&w=1200&h=788 */
const still = size.get('card')
const TURBO: Brand = { name: still ? 'Your name' : 'Turbo', acc: '#f07004', mark: 'letter', dark: true }

/* ── time ── */
const cl = (v: number, a = 0, b = 1) => Math.max(a, Math.min(b, v)), mix = (a: number, b: number, t: number) => a + (b - a) * t
const seg = (t: number, a: number, b: number) => cl((t - a) / (b - a))
const out = (t: number, p = 3) => 1 - (1 - cl(t)) ** p, inn = (t: number, p = 3) => cl(t) ** p, io = (t: number) => { t = cl(t); return t * t * t * (t * (t * 6 - 15) + 10) }
const settle = (t: number, w = 9, d = 5) => (t <= 0 ? 0 : 1 - Math.exp(-d * t) * Math.cos(w * t))
const rnd = (n: number) => { const v = Math.sin(n * 127.1 + 3.7) * 43758.5453; return v - Math.floor(v) }
/** a dropped thing: its height at t, losing `k` of its speed at each bounce */
const drop = (t: number, h: number, g = 9, k = 0.48) => { if (t < 0) return h + 40 * -t * 0; let T = Math.sqrt((2 * h) / g); if (t < T) return h - 0.5 * g * t * t; t -= T; let v = Math.sqrt(2 * g * h) * k; for (let i = 0; i < 9; i++) { T = (2 * v) / g; if (t < T) return v * t - 0.5 * g * t * t; t -= T; v *= k } return 0 }

/* ── the set ── */
const r = new WebGLRenderer({ antialias: false, powerPreference: 'high-performance', preserveDrawingBuffer: true })
r.setSize(W, H, false); r.setPixelRatio(1); r.toneMapping = NoToneMapping; r.outputColorSpace = LinearSRGBColorSpace; r.autoClear = true; r.shadowMap.enabled = true
document.body.appendChild(r.domElement)
const scene = new Scene(), cam = new PerspectiveCamera(28, W / H, 0.05, 400), key = new DirectionalLight('#ffd9b4', 2.4)
key.castShadow = true; key.shadow.mapSize.set(2048, 2048); Object.assign(key.shadow.camera, { left: -4, right: 4, top: 4, bottom: -4, near: 0.5, far: 20 }); key.shadow.bias = -0.0006; scene.add(key, key.target)

/* the sky stands a long way behind the set, so the floor meets it cleanly */
const FAR = 9
const col = (h: string) => new Color(h)
/* the sun, far out of focus, and the light it lays along the horizon. Its tones are the ladder of whichever brand is on */
const sky = new Mesh(new PlaneGeometry(1, 1), new ShaderMaterial({
  depthWrite: false, uniforms: { a: { value: col('#ffab5c') }, b: { value: col('#ec6d0a') }, c: { value: col('#6b2404') }, k: { value: 1 }, size: { value: 1 }, wide: { value: 1 }, n: { value: 0 }, at: { value: Array.from({ length: 5 }, () => new Vector3()) }, tone: { value: Array.from({ length: 5 }, () => new Color()) } },
  vertexShader: 'varying vec2 u; void main(){ u = (uv - .5) * vec2(60., 34.); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
  fragmentShader: `varying vec2 u; uniform vec3 a, b, c; uniform float k, size, wide; uniform int n; uniform vec3 at[5]; uniform vec3 tone[5]; void main(){
    if (n > 0) { vec3 s = vec3(.0032, .0017, .0012); for (int i = 0; i < 5; i++) { if (i >= n) break; vec2 q = (u - at[i].xy) / at[i].z; s += tone[i] * exp(-dot(q, q)); } gl_FragColor = vec4(s * k, 1.); return; }
    float d = length(u * vec2(.92, 1.25)) / (5.6 * size); vec3 s = a * .95 * exp(-d * d * 7.5) + b * .62 * exp(-d * d * 2.7) + c * .46 * exp(-d * d * .62);
    float h = u.y / 2.3; s += (b * .2 + c * .42) * exp(-h * h * 1.6) * exp(-u.x * u.x / (190. * wide)) ; gl_FragColor = vec4(s * k + vec3(.0032, .0017, .0012), 1.); }`,
}))
sky.scale.set(60 * FAR, 34 * FAR, 1); sky.renderOrder = -10; scene.add(sky)

/* the floor: black glass, a little uneven */
const floor = new Reflector(new PlaneGeometry(700, 700), {
  textureWidth: W, textureHeight: H, multisample: 0, clipBias: 0.001,
  shader: {
    name: 'floor', uniforms: { color: { value: null }, tDiffuse: { value: null }, textureMatrix: { value: null }, eye: { value: new Vector3() }, k: { value: 1 }, j: { value: new Vector2() } },
    vertexShader: 'uniform mat4 textureMatrix; varying vec4 vU; varying vec3 vW; void main(){ vU = textureMatrix * vec4(position, 1.); vW = (modelMatrix * vec4(position, 1.)).xyz; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
    fragmentShader: 'uniform sampler2D tDiffuse; uniform vec3 eye; uniform float k; uniform vec2 j; varying vec4 vU; varying vec3 vW; void main(){ vec3 V = normalize(eye - vW); float f = .1 + .62 * pow(1. - max(V.y, 0.), 4.); gl_FragColor = vec4(texture2D(tDiffuse, vU.xy / vU.w + j).rgb * f * k + vec3(.0022, .0013, .001), 1.); }',
  },
}) as Reflector & { material: ShaderMaterial }
floor.rotation.x = -Math.PI / 2; scene.add(floor)
/* dust in the beam */
const dust = new InstancedMesh(new SphereGeometry(1, 8, 6), new MeshBasicMaterial({ color: col('#ffb775').multiplyScalar(2.2), transparent: true, blending: AdditiveBlending, depthWrite: false }), 46), dm = new Matrix4(), dq = new Quaternion(), dp = new Vector3(), ds = new Vector3()
dust.frustumCulled = false; scene.add(dust)

/* ── type ── */
/** A line of the display face standing in the set. Each letter comes up from behind its own baseline. */
class Line extends Mesh<BufferGeometry, ShaderMaterial> {
  w = 0
  constructor(text: string, size: number, o: { font?: string; ink?: string; gain?: number } = {}) {
    const px = 300, f = `800 ${px}px ${o.font ?? "'Turbo Display', 'Schibsted Grotesk'"}, sans-serif`, c = document.createElement('canvas'), g = c.getContext('2d')!; g.font = f
    const total = g.measureText(text).width, pad = 40; c.width = Math.ceil(total + pad * 2); c.height = Math.ceil(px * 1.3); g.font = f; g.fillStyle = '#fff'; g.textBaseline = 'alphabetic'; g.fillText(text, pad, px * 1)
    const s = size / px, P: number[] = [], U: number[] = [], N: number[] = [], I: number[] = []; let n = 0
    ;[...text].forEach((ch, i) => { if (ch === ' ') return; const x0 = g.measureText(text.slice(0, i)).width + pad, x1 = g.measureText(text.slice(0, i + 1)).width + pad, a = x0 - 1, b = x1 + 1, y0 = -0.3 * px + 0, y1 = px
      const k = P.length / 3; for (const [x, y] of [[a, y0], [b, y0], [b, y1], [a, y1]]) { P.push((x - pad - total / 2) * s, y * s, 0); U.push(x / c.width, (y + 0.3 * px) / c.height); N.push(n) } I.push(k, k + 1, k + 2, k, k + 2, k + 3); n++ })
    const G = new BufferGeometry(); G.setAttribute('position', new BufferAttribute(new Float32Array(P), 3)); G.setAttribute('uv', new BufferAttribute(new Float32Array(U), 2)); G.setAttribute('n', new BufferAttribute(new Float32Array(N), 1)); G.setIndex(I)
    const t = new CanvasTexture(c); t.anisotropy = 16; t.generateMipmaps = true
    super(G, new ShaderMaterial({
      transparent: true, side: DoubleSide, uniforms: { t: { value: t }, u: { value: 0 }, h: { value: size }, ink: { value: col(o.ink ?? '#fbf3e8').multiplyScalar(o.gain ?? 1.2) }, a: { value: 1 } },
      vertexShader: 'attribute float n; uniform float u, h; varying vec2 vU; varying float y; void main(){ vU = uv; float e = clamp((u - n * .028) / .62, 0., 1.); e = 1. - pow(1. - e, 4.); vec3 p = position; p.y -= (1. - e) * h * 1.12; y = p.y / h; gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.); }',
      fragmentShader: 'uniform sampler2D t; uniform vec3 ink; uniform float a; varying vec2 vU; varying float y; void main(){ float k = texture2D(t, vU).a * smoothstep(-.3, -.285, y) * a; if (k < .01) discard; gl_FragColor = vec4(ink, k); }',
    })); this.w = total * s; this.visible = false; scene.add(this)
  }
  at(x: number, y: number, z: number, u: number) { this.visible = u > 0; this.position.set(x, y, z); this.material.uniforms.u.value = u; return this }
}

/* ── the line ── */
/** The colour that has to be laid down for the finished picture to show `hex`: the tone curve below, run backwards. */
const flat = (hex: string) => {
  const to = new Color(hex), A = [[0.59719, 0.35458, 0.04823], [0.076, 0.90834, 0.01566], [0.0284, 0.13383, 0.83777]], B = [[1.60475, -0.53108, -0.07367], [-0.10208, 1.10813, -0.00605], [-0.00327, -0.07276, 1.07602]], want = [to.r, to.g, to.b], c = [...want]
  const go = (v: number[]) => { const m = A.map((q) => (q[0] * v[0] + q[1] * v[1] + q[2] * v[2]) / 0.6).map((x) => (x * (x + 0.0245786) - 0.000090537) / (x * (0.983729 * x + 0.432951) + 0.238081)); return B.map((q) => Math.max(1e-5, q[0] * m[0] + q[1] * m[1] + q[2] * m[2])) }
  /* some colours cannot be reached exactly, so this walks to the nearest one that can */
  const curve = (x: number) => Math.max(0, x) ** (1 / 2.4), miss = (v: number[]) => { const g = go(v.map((x) => x * 0.98)); return g.reduce((e, x, k) => e + (curve(x) - curve(want[k])) ** 2, 0) }
  let best = miss(c); for (let step = 0.5; step > 0.0004; step *= 0.86) for (let n = 0; n < 6; n++) for (let k = 0; k < 3; k++) for (const f of [1 + step, 1 / (1 + step)]) { const was = c[k]; c[k] = Math.min(24, Math.max(1e-5, was * f)); const e = miss(c); if (e < best) best = e; else c[k] = was } return new Color(c[0], c[1], c[2])
}
const paints = new Map<string, Color>(), paint = (hex: string) => { let c = paints.get(hex); if (!c) paints.set(hex, (c = flat(hex))); return c }
/** Night above, one flat colour below, and a dead straight edge between them. With `thin` it is only a line. */
const field = new Mesh(new PlaneGeometry(2, 2), new ShaderMaterial({
  depthTest: false, depthWrite: false, uniforms: { y: { value: 0.4 }, thin: { value: 0 }, span: { value: new Vector2(0, 1) }, a: { value: new Color() }, b: { value: new Color() }, night: { value: new Color() }, j: { value: new Vector2() } },
  vertexShader: 'varying vec2 u; void main(){ u = uv; gl_Position = vec4(position.xy, .9999, 1.); }',
  fragmentShader: 'varying vec2 u; uniform float y, thin; uniform vec2 span, j; uniform vec3 a, b, night; void main(){ vec2 q = u + j; bool on = q.y < y && (thin <= 0. || q.y > y - thin) && q.x > span.x && q.x < span.y; if (!on && thin > 0.) discard; gl_FragColor = vec4(on ? mix(a, b, q.x) : night, 1.); }',
})); field.frustumCulled = false; field.renderOrder = -9; field.visible = false; field.layers.set(1); cam.layers.enable(1) /* the floor does not mirror these */; scene.add(field)
const shade = new Mesh(new PlaneGeometry(60, 60), new ShadowMaterial({ opacity: 0.42, depthWrite: false })); shade.rotation.x = -Math.PI / 2; shade.receiveShadow = true; shade.visible = false; scene.add(shade)
const bounce = new HemisphereLight('#fff4e6', '#f07004', 0); scene.add(bounce)
/** A name as wide as the frame, standing on the line and cut by it: lit above, dark below. `gap` opens the space between two words for something to stand in. */
class Name extends Mesh<BufferGeometry, ShaderMaterial> {
  constructor(text: string, wide = 0.9, o: { gap?: number; most?: number } = {}) {
    const px = 420, c = document.createElement('canvas'), g = c.getContext('2d')!, f = `600 ${px}px 'Schibsted Grotesk', sans-serif`; g.font = f; const L = [...text], xs: number[] = []; let x = 0
    L.forEach((ch, i) => { const w = g.measureText(ch).width; x += g.measureText(text.slice(0, i + 1)).width - g.measureText(text.slice(0, i)).width - w; xs.push(x); x += ch === ' ' ? w * (o.gap ?? 1) : w - px * 0.045 }); const total = x + px * 0.045, pad = 30, cell = px * 1.5
    c.width = Math.ceil(L.reduce((v, ch) => v + (ch === ' ' ? 0 : g.measureText(ch).width + pad * 2), 0) + 4); c.height = Math.ceil(cell); g.font = f; g.fillStyle = '#fff'; const fs = Math.min(o.most ?? 0.3, (wide * px) / total), k = fs / px, P: number[] = [], U: number[] = [], N: number[] = [], I: number[] = []; let n = 0, tx = 0
    L.forEach((ch, i) => { if (ch === ' ') return; const w = g.measureText(ch).width; g.fillText(ch, tx + pad, px * 1.1); const x0 = (xs[i] - pad - total / 2) * k, x1 = (xs[i] + w + pad - total / 2) * k, y0 = -0.4 * px * k, y1 = 1.1 * px * k, v = P.length / 3; for (const [a, b, uu, vv] of [[x0, y0, tx, 0], [x1, y0, tx + w + pad * 2, 0], [x1, y1, tx + w + pad * 2, 1], [x0, y1, tx, 1]]) { P.push(a, b, 0); U.push(uu / c.width, vv); N.push(n) } I.push(v, v + 1, v + 2, v, v + 2, v + 3); tx += w + pad * 2; n++ })
    const G = new BufferGeometry(); G.setAttribute('position', new BufferAttribute(new Float32Array(P), 3)); G.setAttribute('uv', new BufferAttribute(new Float32Array(U), 2)); G.setAttribute('n', new BufferAttribute(new Float32Array(N), 1)); G.setIndex(I); const t = new CanvasTexture(c); t.anisotropy = 16
    super(G, new ShaderMaterial({ depthTest: false, depthWrite: false, side: DoubleSide, uniforms: { t: { value: t }, u: { value: 0 }, fs: { value: fs }, y: { value: 0 }, at: { value: new Vector2() }, asp: { value: W / H }, a: { value: new Color() }, b: { value: new Color() }, ink: { value: new Color() }, j: { value: new Vector2() }, zoom: { value: 1 } },
      vertexShader: 'attribute float n; uniform float u, fs, asp, zoom; uniform vec2 at; varying vec2 vU, s; varying float l; void main(){ vU = uv; float e = clamp((u - n * .045) / .95, 0., 1.); e = 1. - pow(1. - e, 5.); vec2 p = position.xy; p.y -= (1. - e) * fs * 1.25; l = p.y / fs; p = p * zoom + vec2(at.x, 0.); s = vec2(p.x + .5, at.y + p.y * asp); gl_Position = vec4(s * 2. - 1., .9998, 1.); }',
      fragmentShader: 'uniform sampler2D t; uniform float y; uniform vec3 a, b, ink; uniform vec2 j; varying vec2 vU, s; varying float l; void main(){ if (l < -.27 || texture2D(t, vU + j * dFdx(vU.x) * 0.).a < .5) discard; gl_FragColor = vec4(s.y + j.y < y ? ink : mix(a, b, s.x), 1.); }' })); this.frustumCulled = false; this.renderOrder = -8; this.visible = false; this.layers.set(1); scene.add(this)
  }
}

/* ── lens and film ── */
const rt = (w: number, h: number, type: typeof FloatType | typeof HalfFloatType, depth = false) => new WebGLRenderTarget(w, h, { type, format: RGBAFormat, depthBuffer: depth, minFilter: LinearFilter, magFilter: LinearFilter })
const one = rt(W, H, HalfFloatType, true), sum = rt(W, H, FloatType), b1 = [rt(W / 4, H / 4, HalfFloatType), rt(W / 4, H / 4, HalfFloatType)], b2 = [rt(W / 16, H / 16, HalfFloatType), rt(W / 16, H / 16, HalfFloatType)]
const quad = new Mesh(new PlaneGeometry(2, 2)), qs = new Scene(), qc = new OrthographicCamera(-1, 1, 1, -1, 0, 1); quad.frustumCulled = false; qs.add(quad)
const VS = 'varying vec2 u; void main(){ u = uv; gl_Position = vec4(position.xy, 0., 1.); }'
const pass = (fragmentShader: string, uniforms: ShaderMaterial['uniforms'], add = false) => new ShaderMaterial({ vertexShader: VS, fragmentShader, uniforms, depthTest: false, depthWrite: false, ...(add ? { blending: CustomBlending, blendEquation: AddEquation, blendSrc: OneFactor, blendDst: OneFactor, transparent: true } : { blending: NoBlending }) })
const addP = pass('uniform sampler2D t; uniform float w; varying vec2 u; void main(){ gl_FragColor = vec4(min(texture2D(t, u).rgb, vec3(40.)) * w, w); }', { t: { value: one.texture }, w: { value: 1 } }, true)
const brightP = pass('uniform sampler2D t; varying vec2 u; uniform vec2 px; void main(){ vec3 c = vec3(0.); for (int i = 0; i < 4; i++) for (int j = 0; j < 4; j++) c += min(texture2D(t, u + (vec2(float(i), float(j)) - 1.5) * px).rgb, vec3(6.)); c /= 16.; float l = max(c.r, max(c.g, c.b)); gl_FragColor = vec4(c * smoothstep(1.1, 2.6, l), 1.); }', { t: { value: sum.texture }, px: { value: new Vector2(1 / W, 1 / H) } })
const blurP = pass('uniform sampler2D t; uniform vec2 d; varying vec2 u; void main(){ vec3 c = vec3(0.); float s = 0.; for (int i = -12; i <= 12; i++) { float w = exp(-float(i * i) / 50.); c += texture2D(t, u + d * float(i)).rgb * w; s += w; } gl_FragColor = vec4(c / s, 1.); }', { t: { value: null }, d: { value: new Vector2() } })
const endP = pass(`uniform sampler2D t, g1, g2; uniform float seed, fade, ex, soft; varying vec2 u;
  float h(vec2 p){ vec3 q = fract(vec3(p.xyx) * .1031); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); }
  vec3 aces(vec3 v){ v = v * mat3(.59719,.35458,.04823,.076,.90834,.01566,.0284,.13383,.83777) / .6; vec3 a = v * (v + .0245786) - .000090537, b = v * (.983729 * v + .432951) + .238081; v = a / b; return clamp(v * mat3(1.60475,-.53108,-.07367,-.10208,1.10813,-.00605,-.00327,-.07276,1.07602), 0., 1.); }
  void main(){ vec3 c = texture2D(t, u).rgb + (texture2D(g1, u).rgb * .1 + texture2D(g2, u).rgb * .16) * soft; vec2 q = (u - .5) * vec2(1.5, 1.); c *= mix(1., .5, soft * smoothstep(.3, 1.05, length(q))); c = aces(c * ex * fade);
    c = mix(c * 12.92, 1.055 * pow(c, vec3(1. / 2.4)) - .055, step(.0031308, c)); c += (h(gl_FragCoord.xy + seed) + h(gl_FragCoord.xy + seed + 71.) - 1.) * .011; gl_FragColor = vec4(c, 1.); }`,
  { t: { value: sum.texture }, g1: { value: b1[0].texture }, g2: { value: b2[0].texture }, seed: { value: 0 }, fade: { value: 1 }, ex: { value: 0.98 }, soft: { value: 1 } })
const run = (m: ShaderMaterial, to: WebGLRenderTarget | null) => { quad.material = m as unknown as MeshBasicMaterial; r.setRenderTarget(to); r.render(qs, qc) }

/** What a shot asks of the camera. `f` is where it is focused, `a` how wide open the lens is. */
export type View = { p: [number, number, number]; t: [number, number, number]; fov?: number; f?: number; a?: number; roll?: number; sun?: { x?: number; y?: number; k?: number; size?: number }; fade?: number; key?: [number, number, number, number]; env?: number; look?: [number, number, number]; dust?: number; floor?: number; /** soft lights in place of the sun: x, y, radius, colour, strength */ glow?: [number, number, number, string, number][]; day?: boolean; ex?: number; /** the line: how high, and the colours under it */ card?: { y: number; a: string; b: string; ink?: string; thin?: number; span?: [number, number] } }
type Shot = { at: number; len: number; play: (t: number, T: number) => View }

/* ── the pieces, and the shots ── */
async function make() {
  await Promise.all(["800 40px 'Turbo Display'", "800 40px 'Schibsted Grotesk'", "600 40px 'Schibsted Grotesk'"].map((f) => document.fonts.load(f, 'Turbo 0123')))
  /* where it has got to, in case it stops */
  const say = (s: string) => console.warn('ready', s, Math.round(performance.now()))
  const things = await loadThings(['chip', 'ball', 'card', 'lotto'], 'sun'); say('things'); const house = loadHouse(); say('house'); const pack = await loadPack(); say('pack'); const phone = await loadPhone(); say('phone'); const load = (u: string) => new TextureLoader().loadAsync(u).then((t) => { t.colorSpace = SRGBColorSpace; t.anisotropy = 16; return t })
  const envs = LOOKS.map((l, i) => room(r, 'sun', i ? ladder(l.brand.acc)[4] : undefined)), tones = LOOKS.map((l, i) => { const t = ladder(l.brand.acc); return i ? [col(t[5]), col(t[3]), col(t[1])] : [col('#ffab5c'), col('#ec6d0a'), col('#6b2404')] })
  const all: Object3D[] = [], stage = <T extends Object3D>(o: T) => { const g = new Group(); g.add(o); g.visible = false; g.traverse((m) => { if (m instanceof Mesh) { m.castShadow = m.receiveShadow = true; m.frustumCulled = false } }); scene.add(g); all.push(g); return g }
  const copy = (g: Object3D) => { const c = g.clone(true); c.position.set(0, 0, 0); c.rotation.set(0, 0, 0); return c }

  const chipG = things.get('chip', 'sun'), ballG = things.get('ball', 'sun'), chips = Array.from({ length: 9 }, () => stage(copy(chipG))), ball = stage(copy(ballG))
  /* each draw ball has its own number, printed the way the first one is */
  const plain = (things.get('lotto', 'sun').children[0] as Mesh).material as MeshPhysicalMaterial, NUM = [7, 24, 3, 41, 18, 32, 11, 9, 27, 36, 14, 22]
  const balls = NUM.map((n, i) => {
    const im = plain.map!.image as HTMLImageElement, c = document.createElement('canvas'); c.width = 1024; c.height = 512; const g = c.getContext('2d')!; g.drawImage(im, 0, 0); g.fillStyle = '#efeadd'; const solid = i % 3 === 0
    for (const x of [256, 768]) { g.fillStyle = '#ece7da'; g.fillRect(x - 104, 150, 208, 212); g.fillStyle = '#e8650a'; g.beginPath(); g.arc(x, 256, 112, 0, 7); g.fill(); if (!solid) { g.fillStyle = '#efeadd'; g.beginPath(); g.arc(x, 256, 101, 0, 7); g.fill() } g.fillStyle = solid ? '#fff8ee' : '#17120f'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = "800 118px 'Schibsted Grotesk', sans-serif"; g.fillText(String(n), x, 264) }
    const m = plain.clone(); m.map = new CanvasTexture(c); m.map.colorSpace = SRGBColorSpace; m.map.anisotropy = 16; const o = copy(things.get('lotto', 'sun')); (o.children[0] as Mesh).material = m; return stage(o)
  })
  /* the wheel */
  const turbo = await dressed(TURBO, 'wheel', true); put(house.mats.disc, 'map', turbo.wheel![0]); put(house.mats.top, 'map', turbo.wheel![1]); house.mats.bowl.color.set('#5a1c04'); const wheel = stage(house.wheel)
  /* the coin says yes on one side and no on the other */
  const strike = (word: string) => { const S = 1024, c = document.createElement('canvas'); c.width = c.height = S; const g = c.getContext('2d')!; g.fillStyle = '#3a3a3a'; g.fillRect(0, 0, S, S); g.strokeStyle = '#fff'; g.lineWidth = 46; g.beginPath(); g.arc(512, 512, S * 0.47, 0, 7); g.stroke(); g.fillStyle = '#c8c8c8'; for (let i = 0; i < 84; i++) { const a = (i / 84) * Math.PI * 2; g.beginPath(); g.arc(512 + Math.cos(a) * 428, 512 + Math.sin(a) * 428, 8, 0, 7); g.fill() } g.fillStyle = '#fff'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = "800 300px 'Turbo Display', sans-serif"; const w = g.measureText(word).width; g.font = `800 ${Math.min(360, (300 * 640) / w)}px 'Turbo Display', sans-serif`; g.fillText(word, 512, 530); const d = document.createElement('canvas'); d.width = d.height = S; const h = d.getContext('2d')!; h.filter = 'blur(3px)'; h.drawImage(c, 0, 0); const t = new CanvasTexture(d); t.anisotropy = 16; return t }
  put(house.mats.yes, 'bumpMap', strike('YES')); put(house.mats.no, 'bumpMap', strike('NO')); house.mats.yes.color.set('#d06a14'); house.mats.edge.color.set('#c8620f'); house.mats.yes.roughness = 0.36; house.mats.yes.bumpScale = 16; house.mats.no.color.set('#b9b2aa'); const coin = stage(house.coin)
  /* the pack */
  await pack.dress(TURBO); say('foil'); const foil = new Group(); foil.add(...pack.groups); const packG = stage(foil)
  /* the cards on the table */
  const spade = things.get('card', 'sun').children[0] as Mesh, paper = (spade.material as MeshPhysicalMaterial).map!.image as HTMLImageElement, hc = document.createElement('canvas'), hg = hc.getContext('2d')!; hc.width = paper.width * 2; hc.height = paper.height * 2; hg.scale(2, 2)
  /* the ace of hearts, set like the ace of spades on the same paper */
  hg.fillStyle = '#f5f0e5'; hg.fillRect(0, 0, 573, 800); hg.fillStyle = '#c8321c'
  const heart = (x: number, y: number, k: number) => { hg.save(); hg.translate(x, y); hg.scale(k, k); hg.beginPath(); hg.moveTo(0, 1); hg.bezierCurveTo(-0.28, 0.55, -1, 0.12, -1, -0.4); hg.bezierCurveTo(-1, -1.02, -0.22, -1.08, 0, -0.5); hg.bezierCurveTo(0.22, -1.08, 1, -1.02, 1, -0.4); hg.bezierCurveTo(1, 0.12, 0.28, 0.55, 0, 1); hg.fill(); hg.restore() }
  heart(286, 405, 128); for (const turn of [0, 1]) { hg.save(); if (turn) { hg.translate(573, 800); hg.rotate(Math.PI) } hg.font = "700 98px Georgia, 'Times New Roman', serif"; hg.textAlign = 'center'; hg.fillText('A', 59, 97); heart(59, 160, 26); hg.restore() }
  const hearts = new CanvasTexture(hc); hearts.colorSpace = SRGBColorSpace; hearts.anisotropy = 16
  const aces = [0, 1].map((i) => stage(card(0.03, i ? undefined : hearts)))
  /* the phone, with the example apps on its display */
  const shots = await Promise.all(LOOKS.map((_, i) => load(`/film/shots/${i}.png`))), rig = phone.rig, o = phone.oled, pane = new Mesh(new PlaneGeometry(o.max.x - o.min.x, o.max.y - o.min.y), new MeshBasicMaterial({ map: shots[0], transparent: true, color: new Color(1.12, 1.12, 1.12) }))
  rig.traverse((m) => { if (!(m instanceof Mesh)) return; const q = m.material as ShaderMaterial; if (q.blending === NoBlending) m.visible = false; else if (q.isShaderMaterial) q.fragmentShader = q.fragmentShader.replace('* .075', '* .016').replace('* .05;', '* .012;').replace('* .16', '* .05') }); pane.position.set((o.min.x + o.max.x) / 2, (o.min.y + o.max.y) / 2, o.max.z + 0.0004); pane.renderOrder = 2; rig.add(pane); void SCREEN
  const tel = stage(rig)
  /* two chips that wear whichever brand is on */
  const kits = await Promise.all(LOOKS.map((l, i) => (i ? dressThings(l.brand) : null))), worn = [0, 1].map(() => { const c = copy(chipG); c.children.forEach((m) => { (m as Mesh).material = ((m as Mesh).material as Material).clone() }); return stage(c) }), base = chipG.children.map((m) => ((m as Mesh).material as MeshPhysicalMaterial).map)
  const wear = (i: number) => { for (const w of worn) w.children[0].children.forEach((m, n) => { ((m as Mesh).material as MeshPhysicalMaterial).map = kits[i] ? (n ? kits[i]!.chip : kits[i]!.edge) : base[n] }) }
  for (const c of pack.groups[2].children) for (const m of (c as Group).children as Mesh[]) (m.material as MeshPhysicalMaterial).color.setScalar(1.02)
  /* the logo */
  const lt = await load('/turbo-logo-light.png'), logo = new Mesh(new PlaneGeometry(1207 / 394, 1), new MeshBasicMaterial({ map: lt, transparent: true, color: new Color(1.9, 1.84, 1.76) })); logo.visible = false; scene.add(logo)

  const NAMES = { pick: new Name('Pick a game', 0.52), casino: new Name('Casino'), sport: new Name('Sportsbook'), market: new Name('Predictions'), pack: new Name('Pack ripping'), lottery: new Name('Lottery'), poker: new Name('Poker'), put: new Name('Put your', 0.6), on: new Name('name on it', 0.6), b1: new Name('Nordhall', 0.6), b2: new Name('Ostra', 0.6, { most: 0.21 }), b3: new Name('Solenne', 0.6), yours: new Name('Your name', 0.6) }, names = Object.values(NAMES)
  const AMBER = ['#f07004', '#ff9d3c'], IVORY = ['#faf7f2', '#faf7f2'], YOLK = ['#ffb02e', '#ffcb78'], FLAME = ['#dc3a10', '#f0560f'], NIGHT = '#0b0605', LINE = 0.4, HALF = BAR / 2
  /** A name on its line: the colour comes up, the letters rise, and at the end of `len` the colour takes the whole frame. The camera's own horizon is that line. */
  const say2 = (n: Name, t: number, len: number, [a, b]: string[], o: { x?: number; line?: number; ink?: string; hold?: boolean; stay?: boolean; kick?: number } = {}) => {
    const LN = o.line ?? LINE, y = LN * (o.stay ? 1 : out(t / 0.42, 4)) + (o.kick ?? 0) * 0.05 + (o.hold ? 0 : (1.02 - LN) * inn(seg(t, len - 0.2, len - 0.01), 2.2)), U = n.material.uniforms; n.visible = true; U.u.value = t + 0.12; U.y.value = y; U.at.value.set(o.x ?? 0, LN - 0.19 * U.fs.value * (W / H) + (o.kick ?? 0) * 0.02); U.zoom.value = 1 + 0.018 * t; U.a.value.copy(paint(a)); U.b.value.copy(paint(b)); U.ink.value.copy(paint(o.ink ?? NIGHT))
    return { y, a, b }
  }
  const stand = (p: [number, number, number], fov: number, line = LINE): Pick<View, 'p' | 't' | 'fov'> => { const up = (0.5 - line) * 2 * Math.tan((fov * Math.PI) / 360); return { p, t: [p[0], p[1] + up * 10, p[2] - 10], fov } }
  const L = {
    casino: new Line('Online casino', 0.5), sport: new Line('Sportsbook', 0.56), market: new Line('Prediction markets', 0.355), pack: new Line('Pack ripping', 0.46), lottery: new Line('Lottery', 0.72), poker: new Line('Poker', 0.8),
    put: new Line('Put your', 0.27), name: new Line('name on it.', 0.27), sub: new Line('Launch your own gaming brand.', 0.17, { font: "'Schibsted Grotesk'", gain: 2.4 }),
  }
  const lines = Object.values(L)
  const wake = (g: Object3D, x: number, y: number, z: number, rx = 0, ry = 0, rz = 0, s = 1) => { g.visible = true; g.position.set(x, y, z); g.rotation.set(rx, ry, rz); g.scale.setScalar(s) }
  /* every shot arrives fast and then only drifts */
  const come = (t: number, k = 5.5) => Math.exp(-k * t)

  const film: Shot[] = [
    /* 1 a chip rolls in out of the dark and leaves the line behind it */
    { at: 0, len: 1, play: (t) => {
      const e = out(seg(t, 0.05, 2.1), 2.1), x = mix(-3.0, 1.0, e), fov = 28, Z = 3.7 - 0.1 * t, g = LINE - 0.06, up = (0.5 - g) * 2 * Math.tan((fov * Math.PI) / 360), px = 0.5 + x / (Z * 2 * Math.tan((fov * Math.PI) / 360) * (W / H)), open = inn(seg(t, 2.1, 2.39), 2.6)
      wake(chips[0], x, 0.5, 0, 0, 0.3 * (1 - e) + 0.1, -x / 0.5); const U = NAMES.pick.material.uniforms; NAMES.pick.visible = t > 1.05; U.u.value = t - 1.05; U.y.value = 0; U.zoom.value = 1; U.at.value.set(-0.19, g + 0.27 * U.fs.value * (W / H)); U.a.value.copy(paint(IVORY[0])); U.b.value.copy(paint(IVORY[0]))
      return { p: [0, 0.03, Z], t: [0, 0.03 + up * 10, Z - 10], fov, a: 0.03, f: Z, sun: { k: 0.75 * out(seg(t, 0.2, 2), 2), y: mix(-1.6, 0.5, e), x: 1.5, size: 0.95 }, key: [-1.6, 3, 4, 1.7 * seg(t, 0.2, 1.4)], fade: seg(t, 0, 0.25), dust: 1, floor: 0.35, card: { y: g + (1.02 - g) * open + 0.0022, a: AMBER[0], b: AMBER[1], thin: 0.0045 + open * 1.1, span: [-1, open > 0 ? 2 : px] } }
    } },
    /* 2 the wheel */
    { at: 1, len: 1, play: (t) => {
      const spin = 1.2 + t * 1.1 + come(t, 2) * -1.4, u = seg(t, 0, 1.75), home = pocket(7) + spin, d = seg(u, 0.55, 0.95), up = 1 - d * d * (3 - 2 * d), at = home - 13 * (1 - u) ** 2, rad = 0.598 + up * 0.36, y = 0.006 + up * 0.115 + (d > 0 && d < 1 ? Math.abs(Math.sin(d * 9)) * 0.06 * (1 - d) : 0)
      wake(wheel, 0, 0.06, 0); house.rotor.rotation.y = -spin; house.ball.position.set(Math.sin(at) * rad, y, -Math.cos(at) * rad); house.shade.visible = false
      if (t < HALF) { const q = t / HALF; return { p: [mix(1.28, 0.9, q), mix(0.5, 0.6, q), mix(1.02, 1.32, q)], t: [mix(0.25, -0.1, q), 0.1, mix(-0.35, 0, q)], fov: 30, a: 0.03, f: mix(1.02, 1.0, q), sun: { k: 0.8, y: 0.9, size: 0.9 }, key: [-2.5, 5, 2, 1.7], dust: 0 } }
      const h = t - HALF, go = inn(seg(h, 0.9, HALF), 2.4), card = say2(NAMES.casino, h, HALF, AMBER)
      return { ...stand([0, 0.68 + come(h) * 0.25, 3.0 + come(h) * 0.9 - go * 0.5], 32), a: 0.022, f: 2.5, key: [-2.4, 5, 3, 3.2], card }
    } },
    /* 3 the football */
    { at: 2, len: 1, play: (t) => {
      if (t < HALF) { const q = t / HALF; wake(ball, 0, 0.5, 0, t * 2.6 - 0.9, 0.5, 0.25); return { p: [mix(0.62, 0.34, q), mix(0.62, 0.72, q), mix(1.12, 1.3, q)], t: [0.02, 0.56, 0], fov: 30, a: 0.03, f: mix(0.82, 0.92, q), sun: { k: 1, y: 1.1, x: -1, size: 1.1 }, key: [-2, 3, 2.4, 2.4], dust: 0 } }
      const h = t - HALF, go = inn(seg(h, 0.86, HALF), 2.2), y = 0.5 + drop(h + 0.36, 1.5, 12, 0.5); wake(ball, 0.0, y + go * 0.45, go * 2.2 - 0.1, h * 4.4 + go * 3 + 0.5, 0.5, 0.25)
      return { ...stand([0, 1.12, 4.5 + come(h) * 0.7], 32, 0.47), a: 0.03, f: 4.5 - go * 2.2, key: [-2.2, 5, 3.4, 3.4], card: say2(NAMES.sport, h, HALF, IVORY, { line: 0.47 }) }
    } },
    /* 4 yes or no */
    { at: 3, len: 1, play: (t) => {
      if (t < HALF) { const q = t / HALF; wake(coin, 0, 0.6, 0, 0.05, -0.62 + q * 0.62, 0.08); return { p: [mix(-0.55, -0.3, q), 0.62, mix(1.35, 1.5, q)], t: [0.03, 0.6, 0], fov: 30, a: 0.03, f: mix(1.42, 1.5, q), sun: { k: 1, y: 1, x: 1, size: 1 }, key: [-1.4, 2.2, 3, 5], dust: 0 } }
      const h = t - HALF, go = inn(seg(h, 0.9, HALF), 2.4), u = out(seg(h, 0, 0.85), 2.2); wake(coin, 0, 0.5 + 0.95 * Math.sin(Math.PI * seg(h, 0, 0.85)) + go * 0.35, go * 2.3, 0.02, u * Math.PI * 5 + 0.16 * Math.sin(h * 2), 0.05, 0.9)
      return { ...stand([0, 1.12, 4.3 + come(h) * 0.7], 32, 0.48), a: 0.03, f: 4.3 - go * 2, key: [-1.6, 4.4, 4.2, 4], card: say2(NAMES.market, h, HALF, YOLK, { line: 0.48 }) }
    } },
    /* 5 the pack: the tear close up, then the cards */
    { at: 4, len: 1.5, play: (t) => {
      const tear = io(seg(t, 0.15, 1.1)), off = io(seg(t, 1.05, 1.5)), go = io(seg(t, 1.25, 2.2)), f = (i: number) => io(seg(t, 1.75 + i * 0.15, 2.4 + i * 0.15)), close = t < HALF, h = t - HALF
      packG.visible = true; packG.position.set(close ? 0 : -0.02, 0.86, 0); packG.scale.setScalar(1); packG.rotation.set(0, 0, 0); pack.pose({ tear, off, out: go, turn: [f(0), f(1), f(2)], rx: -0.04 + 0.03 * Math.sin(t * 1.7), ry: close ? mix(-0.42, -0.2, t / HALF) : mix(-0.2, 0.05, out(seg(h, 0, 0.9), 2)) }, false)
      if (close) { const q = t / HALF; return { p: [mix(-0.35, 0.3, q), mix(1.5, 1.44, q), mix(1.5, 1.62, q)], t: [mix(-0.12, 0.12, q), 1.34, 0], fov: 30, a: 0.026, f: mix(1.48, 1.6, q), sun: { k: 0.95, y: 1.9, size: 1.1 }, key: [-2, 3.4, 4, 3], dust: 0 } }
      const z = inn(seg(h, 2.1, 2.4), 2.4); return { ...stand([0, 1.72, 6.0 + come(h) * 0.9 - 0.08 * h - z * 1.4], 32, 0.6), a: 0.03, f: 6 - z, key: [-2, 5, 5, 3.4], card: say2(NAMES.pack, h, 2.4, FLAME, { line: 0.6 }) }
    } },
    /* 6 the draw */
    { at: 5.5, len: 1, play: (t) => {
      const close = t < HALF, h = t - HALF
      if (close) { const q = t / HALF; balls.slice(0, 6).forEach((g, i) => wake(g, [0, -0.62, 0.66, -0.3, 0.4, 1.2][i] * 1.02, 0.3, [0, -0.35, -0.5, -0.95, -1.1, -1.3][i], 0.05 - 1.5 * (1 - out(seg(t, 0, 1.1), 2.4)) * (i % 2 ? -1 : 1), 0.18 + (rnd(i + 9) - 0.5) * (i ? 0.8 : 0), 0.1, 0.6)); return { p: [mix(-0.5, -0.24, q), 0.42, mix(1.35, 1.5, q)], t: [0.02, 0.3, 0], fov: 30, a: 0.035, f: mix(1.16, 1.24, q), sun: { k: 1, y: 1, size: 1 }, key: [-2, 3, 3, 2.2], dust: 0 } }
      const go = inn(seg(h, 0.88, HALF), 2.3)
      balls.forEach((g, i) => { const hero = i === 0, x = hero ? 0 : (((i * 0.618) % 1) - 0.5) * 5 - (i === 1 ? 0.75 : 0), z = hero ? 0.25 + go * 2.4 : -0.2 - rnd(i + 20) * 1.4, d = rnd(i + 40) * 0.42, y = 0.3 + (hero ? go * 0.4 : 0) + drop(h - (hero ? 0 : d) + 0.42, 1.7 + rnd(i + 60) * 0.9, 12, 0.5), tw = hero ? -1.6 * (1 - out(h / 0.75, 2)) : (rnd(i + 5) - 0.5) * 6 * (1 - out(h / 1.2, 2)); wake(g, x, y, z, hero ? 0.05 + tw : tw, hero ? 0.1 : (rnd(i + 9) - 0.5) * 0.8, hero ? 0.1 : tw * 0.6, 0.6) })
      return { ...stand([0, 1.0, 4.4 + come(h) * 0.7], 32), a: 0.03, f: 4.1 - go * 1.6, key: [-2.2, 5, 4, 3.2], card: say2(NAMES.lottery, h, HALF, IVORY) }
    } },
    /* 7 chips and aces */
    { at: 6.5, len: 1, play: (t) => {
      const h = t - HALF, stack = (x: number, z: number, t0: number, n = 6) => chips.slice(0, n).forEach((g, i) => { const d = i * 0.13 + t0; if (t < d - 0.25) return; wake(g, x + (rnd(i) - 0.5) * 0.05, 0.0435 + i * 0.087 + drop(t - d + 0.28, 1.1, 16, 0.12), z + (rnd(i + 3) - 0.5) * 0.05, -Math.PI / 2, 0, rnd(i + 7) * 6) })
      if (t < HALF) { const q = t / HALF; stack(0.84, 0.15, -0.05); return { p: [mix(2.25, 2.0, q), mix(0.2, 0.36, q), mix(1.7, 1.75, q)], t: [0.84, mix(0.2, 0.36, q), 0.15], fov: 27, a: 0.045, f: 2.0, sun: { k: 0.95, y: 0.9, size: 0.95 }, key: [-1, 4, 4, 2.8], dust: 0 } }
      stack(1.16, -0.45, -2); const go = inn(seg(h, 0.9, HALF), 2.4)
      aces.slice(0, 2).forEach((g, i) => { const t0 = 0.02 + i * 0.1, k = out(seg(h, t0 - 0.12, t0 + 0.42), 3), e = settle(h - t0, 7, 6); wake(g, mix(-3.4, i ? 0.12 : -0.48, k), 0.5 + (1 - k) * 0.6, i ? -0.1 : -0.3, -0.13, Math.PI * (1 - e) + 0.08, mix(0.9, i ? -0.1 : 0.12, k), 0.95) })
      return { ...stand([0, 0.95, 4.3 + come(h) * 0.7 - go * 0.9], 32), a: 0.03, f: 4.0 - go * 0.9, key: [-2, 5, 4.5, 3.4], card: say2(NAMES.poker, h, HALF, AMBER) }
    } },
    /* 8 the phone. The name on the line is the name on the phone, and both change on the beat */
    { at: 7.5, len: 3, play: (t) => {
      const cuts = [0, 1.2, 2.4, 3.6, 4.8, 6, 99], n = cuts.findIndex((_, j) => t < cuts[j + 1]), h = t - cuts[n], brand = [0, 0, 1, 2, 3, 0], i = brand[n], before = brand[Math.max(0, n - 1)], kick = n > 1 ? Math.exp(-h * 6) : 0, w = cl(h / 0.1), up = out(seg(t, -0.05, 1.2), 3.4), set = Math.random() < w ? i : before
      ;(pane.material as MeshBasicMaterial).map = shots[set]; wear(set)
      wake(tel, 1.32, 1.12 - (1 - up) * 2.8, 0.2, 0, 0, 0, 2.0); rig.rotation.set(-0.02 + (1 - up) * -0.8, mix(-1.1, -0.3, up) + 0.09 * Math.sin(t * 0.9) + kick * 0.4, 0.05 + (1 - up) * 0.3)
      const roll = mix(-3.6, -0.02, out(seg(t, 0.7, 2.2), 2.6)); wake(worn[0], roll, 0.34, -0.25, 0, 0.32, -roll / 0.34 + 0.4 + kick * 0.5, 0.68)
      const c = LOOKS[i].brand.acc, tone = i ? [c, ladder(c)[4]] : AMBER, card = say2([NAMES.put, NAMES.on, NAMES.b1, NAMES.b2, NAMES.b3, NAMES.yours][n], h, n === 5 ? 1.2 : 99, tone, { x: -0.155, hold: n < 5, stay: n > 0, kick, ink: i === 2 ? '#faf7f2' : NIGHT }), z = inn(seg(t, 6.85, 7.2), 2.6)
      return { ...stand([0, 1.02, 4.7 + come(t) * 1.3 - 0.035 * t - z], 32), a: 0.03, f: 4.4 - 0.035 * t - z, key: [-2, 5, 5, 3.2], env: i, look: [before, i, w], card }
    } },
    /* 9 home: the line closes under the name it was for */
    { at: 10.5, len: 1.5, play: (t) => {
      const k = out(seg(t, 0, 1.0), 4), y = mix(1.02, 0.335, out(seg(t, 0, 0.62), 4)), slim = mix(1.1, 0.0045, out(seg(t, 0.02, 0.7), 5)), end = io(seg(t, 2.75, 3.35)), half = mix(0.62, 0.21, out(seg(t, 0.35, 1.3), 3)) * (1 - end)
      logo.visible = true; logo.position.set(0, 1.13 + (1 - k) * 0.1, 0); logo.scale.setScalar(1.0 + (1 - k) * 0.22); (logo.material as MeshBasicMaterial).opacity = seg(t, 0.06, 0.4); L.sub.at(0, 0.12, 0.001, t - 0.7)
      return { p: [0, 0.82, 5.6 - 0.09 * t], t: [0, 0.88, 0], fov: 32, a: 0.02, f: 5.6 - 0.09 * t, sun: { k: 0.42 * (1 - end * 0.8), y: 0.75, size: 1 }, key: [0, 3, 4, 1], floor: 0, fade: 1 - seg(t, 3.1, 3.5), dust: 1, card: { y, a: AMBER[0], b: AMBER[1], thin: slim, span: [0.5 - half, 0.5 + half] } }
    } },
  ]
  const cards = still ? await stills({ wake, stage, wheel, house, pocket, ball, balls, chips, aces, tel, rig, pane, packG, pack, load, scene, tall: H > W }) : null
  /** Sets everything for one moment. */
  const pose = (time: number) => {
    if (cards && still) { for (const g of all) g.visible = false; for (const l of lines) l.visible = false; logo.visible = false; return cards[still](time) }
    const s = [...film].reverse().find((x) => time >= x.at * BAR) ?? film[0]; for (const g of all) g.visible = false; for (const l of [...lines, ...names]) l.visible = false; logo.visible = false
    return s.play(time - s.at * BAR, s.len * BAR)
  }
  const j2 = new Vector2(), E = new Vector3(), F = new Vector3(), X = new Vector3(), Y = new Vector3(), S = new Vector3()
  /** Takes frame `n` with `N` exposures. */
  return (n: number, N = 64) => {
    const t0 = n / FPS; r.setRenderTarget(sum); r.setClearColor(0, 0); r.clear(); addP.uniforms.w.value = 1 / N; let v!: View
    for (let i = 0; i < N; i++) {
      /* the shutter is open for half the frame; the moments and the points on the lens are spread evenly, and not in step with each other */
      const time = Math.min(DUR - 1e-4, t0 + ((i + 0.5) / N) * (0.5 / FPS)), cut = film.find((x) => x.at * BAR > t0 && x.at * BAR <= time); v = pose(cut ? cut.at * BAR - 1e-4 : time)
      const q = (i * 0.61803399 + 0.31) % 1, m = (i * 7 + 3) % N, rad = Math.sqrt((m + 0.5) / N) * (v.a ?? 0.04), ang = m * 2.39996323 + n * 0
      E.set(...v.p); F.set(...v.t); cam.fov = v.fov ?? 30; cam.up.set(0, 1, 0); cam.position.copy(E); cam.lookAt(F); cam.updateMatrixWorld(); X.setFromMatrixColumn(cam.matrixWorld, 0); Y.setFromMatrixColumn(cam.matrixWorld, 1); S.setFromMatrixColumn(cam.matrixWorld, 2).negate()
      const f = v.f ?? E.distanceTo(F), ox = Math.cos(ang) * rad, oy = Math.sin(ang) * rad, near = cam.near, th = Math.tan((cam.fov * Math.PI) / 360) * near, tw = th * cam.aspect
      cam.position.addScaledVector(X, ox).addScaledVector(Y, oy); cam.position.y = Math.max(0.04, cam.position.y); cam.updateMatrixWorld()
      /* the picture is framed on the plane in focus, so that plane holds still while the lens moves; the last half pixel smooths the edges */
      const jx = ((((i * 0.7548776662) % 1) - 0.5) * 2 * tw) / W, jy = ((((i * 0.5698402909) % 1) - 0.5) * 2 * th) / H, sx = (-ox * near) / f + jx, sy = (-oy * near) / f + jy
      cam.projectionMatrix.makePerspective(-tw + sx, tw + sx, th + sy, -th + sy, near, cam.far); cam.projectionMatrixInverse.copy(cam.projectionMatrix).invert()
      /* the line, and what it does to the light: its colour comes back up from the ground */
      const cd = v.card, full = !!cd && !cd.thin; field.visible = !!cd; shade.visible = full; sky.visible = !full; dust.visible = !full; bounce.intensity = full ? 1.5 : 0; j2.set((((i * 0.7548776662) % 1) - 0.5) / W, (((i * 0.5698402909) % 1) - 0.5) / H); for (const n of names) n.material.uniforms.j.value.copy(j2)
      if (cd) { const Q = field.material.uniforms; Q.y.value = cd.y; Q.thin.value = cd.thin ?? 0; Q.span.value.set(...(cd.span ?? [-1, 2])); Q.a.value.copy(paint(cd.a)); Q.b.value.copy(paint(cd.b)); Q.night.value.copy(paint('#0b0605')); Q.j.value.copy(j2); bounce.groundColor.set(cd.a) }
      /* the sun stands behind whatever is being looked at */
      const u = v.sun ?? {}, flat = S.clone().setY(0).normalize(); sky.position.copy(E).addScaledVector(flat, 19 * FAR); sky.position.y = E.y + ((u.y ?? 1.5) - E.y) * FAR; sky.position.addScaledVector(X, u.x ?? 0); sky.quaternion.copy(new Quaternion().setFromUnitVectors(new Vector3(0, 0, 1), flat.clone().negate()))
      const [from, to, w] = v.look ?? [0, 0, 1], U = sky.material.uniforms; U.k.value = u.k ?? 1; U.size.value = u.size ?? 1; (['a', 'b', 'c'] as const).forEach((c, j) => (U[c].value as Color).copy(tones[from][j]).lerp(tones[to][j], w)); U.n.value = v.glow?.length ?? 0; v.glow?.forEach((g, j) => { U.at.value[j].set(g[0], g[1], g[2]); U.tone.value[j].set(g[3]).multiplyScalar(g[4]) }); floor.visible = v.floor !== 0 && !full
      scene.environment = envs[q < w ? to : from]; const K = v.key ?? [-2, 4, 4, 2]; key.position.set(K[0] + (rnd(i) - 0.5) * 0.7, K[1], K[2] + (rnd(i + 99) - 0.5) * 0.7); key.intensity = K[3]; key.color.set('#ffe0c2').lerp(tones[to][0], to ? 0.25 : 0)
      floor.material.uniforms.eye.value.copy(cam.position); floor.material.uniforms.j.value.set((rnd(i + 57) - 0.5) * 0.006, (rnd(i + 31) - 0.5) * 0.022); floor.material.uniforms.k.value = v.floor ?? 0.85
      for (let j = 0; j < dust.count; j++) { const y = ((rnd(j) + time * (0.012 + 0.02 * rnd(j + 9))) % 1) * 3.2; dp.copy(E).addScaledVector(flat, 1.6 + rnd(j + 3) * 6).addScaledVector(X, (rnd(j + 5) - 0.5) * 6 + 0.08 * Math.sin(time * 0.8 + j)); dp.y = y; ds.setScalar((0.0022 + 0.004 * rnd(j + 7) ** 3) * (v.dust ?? 1)); dust.setMatrixAt(j, dm.compose(dp, dq, ds)) } dust.instanceMatrix.needsUpdate = true; (dust.material as MeshBasicMaterial).color.copy(tones[to][0]).multiplyScalar(1.4 * (u.k ?? 1))
      r.setRenderTarget(one); r.setClearColor(0, 1); r.clear(); r.render(scene, cam); r.autoClear = false; run(addP, sum); r.autoClear = true
    }
    run(brightP, b1[0]); const blur = (a: WebGLRenderTarget, b: WebGLRenderTarget) => { blurP.uniforms.t.value = a.texture; blurP.uniforms.d.value.set(1 / a.width, 0); run(blurP, b); blurP.uniforms.t.value = b.texture; blurP.uniforms.d.value.set(0, 1 / a.height); run(blurP, a) }
    blur(b1[0], b1[1]); blurP.uniforms.t.value = b1[0].texture; blurP.uniforms.d.value.set(1 / b1[0].width, 0); run(blurP, b2[0]); blur(b2[0], b2[1])
    endP.uniforms.seed.value = (n * 17.3) % 997; endP.uniforms.fade.value = v.fade ?? 1; endP.uniforms.ex.value = v.ex ?? 0.98; endP.uniforms.soft.value = v.card ? (v.card.thin ? 0.3 : 0.12) : 1; run(endP, null)
  }
}
void dressThings; void BoxGeometry; void Texture
declare global { interface Window { film: { W: number; H: number; FPS: number; DUR: number; frame: (n: number, N?: number) => void; grab: (q?: number) => string }; ready: Promise<void> } }
window.ready = make().then((frame) => { window.film = { W, H, FPS, DUR, frame, grab: (q = 0.96) => r.domElement.toDataURL('image/jpeg', q) } })
