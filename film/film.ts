/**
 * The Turbo film: 28.8 seconds, cut to a 100 bpm bar. One night set, one low sun, and the same modelled objects as the rest of the site.
 * Every frame is the average of many exposures taken through different points of the lens at slightly different moments, so the focus, the
 * motion blur, the soft reflections and the smooth edges are all the real thing. Nothing here ships with the site; `film/shoot.mjs` films it.
 */
import {
  AddEquation, AdditiveBlending, BoxGeometry, BufferAttribute, BufferGeometry, CanvasTexture, Color, CustomBlending, DirectionalLight, DoubleSide, FloatType, Group, HalfFloatType, InstancedMesh, LinearFilter, LinearSRGBColorSpace, Material, Matrix4, Mesh,
  MeshBasicMaterial, MeshPhysicalMaterial, NoBlending, NoToneMapping, Object3D, OneFactor, OrthographicCamera, PerspectiveCamera, PlaneGeometry, Quaternion, RGBAFormat, Scene, ShaderMaterial, SphereGeometry, SRGBColorSpace, Texture, TextureLoader, Vector2, Vector3, WebGLRenderer, WebGLRenderTarget,
} from 'three'
import { Reflector } from 'three/examples/jsm/objects/Reflector.js'
import { ladder, type Brand } from '../src/lib/brand'
import { loadThings, room, card, dressThings } from '../src/components/brand/things3d'
import { dressed, loadHouse, pocket, put } from '../src/components/brand/house3d'
import { loadPack } from '../src/components/brand/pack3d'
import { loadPhone, SCREEN } from '../src/components/demo/phone3d'
import { LOOKS } from './looks'

export const W = 1920, H = 1080, FPS = 30, BAR = 2.4, DUR = BAR * 12
const TURBO: Brand = { name: 'Turbo', acc: '#f07004', mark: 'letter', dark: true }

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
  depthWrite: false, uniforms: { a: { value: col('#ffab5c') }, b: { value: col('#ec6d0a') }, c: { value: col('#6b2404') }, k: { value: 1 }, size: { value: 1 }, wide: { value: 1 } },
  vertexShader: 'varying vec2 u; void main(){ u = (uv - .5) * vec2(60., 34.); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
  fragmentShader: `varying vec2 u; uniform vec3 a, b, c; uniform float k, size, wide; void main(){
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

/* ── lens and film ── */
const rt = (w: number, h: number, type: typeof FloatType | typeof HalfFloatType, depth = false) => new WebGLRenderTarget(w, h, { type, format: RGBAFormat, depthBuffer: depth, minFilter: LinearFilter, magFilter: LinearFilter })
const one = rt(W, H, HalfFloatType, true), sum = rt(W, H, FloatType), b1 = [rt(W / 4, H / 4, HalfFloatType), rt(W / 4, H / 4, HalfFloatType)], b2 = [rt(W / 16, H / 16, HalfFloatType), rt(W / 16, H / 16, HalfFloatType)]
const quad = new Mesh(new PlaneGeometry(2, 2)), qs = new Scene(), qc = new OrthographicCamera(-1, 1, 1, -1, 0, 1); quad.frustumCulled = false; qs.add(quad)
const VS = 'varying vec2 u; void main(){ u = uv; gl_Position = vec4(position.xy, 0., 1.); }'
const pass = (fragmentShader: string, uniforms: ShaderMaterial['uniforms'], add = false) => new ShaderMaterial({ vertexShader: VS, fragmentShader, uniforms, depthTest: false, depthWrite: false, ...(add ? { blending: CustomBlending, blendEquation: AddEquation, blendSrc: OneFactor, blendDst: OneFactor, transparent: true } : { blending: NoBlending }) })
const addP = pass('uniform sampler2D t; uniform float w; varying vec2 u; void main(){ gl_FragColor = vec4(min(texture2D(t, u).rgb, vec3(40.)) * w, w); }', { t: { value: one.texture }, w: { value: 1 } }, true)
const brightP = pass('uniform sampler2D t; varying vec2 u; uniform vec2 px; void main(){ vec3 c = vec3(0.); for (int i = 0; i < 4; i++) for (int j = 0; j < 4; j++) c += min(texture2D(t, u + (vec2(float(i), float(j)) - 1.5) * px).rgb, vec3(6.)); c /= 16.; float l = max(c.r, max(c.g, c.b)); gl_FragColor = vec4(c * smoothstep(1.1, 2.6, l), 1.); }', { t: { value: sum.texture }, px: { value: new Vector2(1 / W, 1 / H) } })
const blurP = pass('uniform sampler2D t; uniform vec2 d; varying vec2 u; void main(){ vec3 c = vec3(0.); float s = 0.; for (int i = -12; i <= 12; i++) { float w = exp(-float(i * i) / 50.); c += texture2D(t, u + d * float(i)).rgb * w; s += w; } gl_FragColor = vec4(c / s, 1.); }', { t: { value: null }, d: { value: new Vector2() } })
const endP = pass(`uniform sampler2D t, g1, g2; uniform float seed, fade, ex; varying vec2 u;
  float h(vec2 p){ vec3 q = fract(vec3(p.xyx) * .1031); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); }
  vec3 aces(vec3 v){ v = v * mat3(.59719,.35458,.04823,.076,.90834,.01566,.0284,.13383,.83777) / .6; vec3 a = v * (v + .0245786) - .000090537, b = v * (.983729 * v + .432951) + .238081; v = a / b; return clamp(v * mat3(1.60475,-.53108,-.07367,-.10208,1.10813,-.00605,-.00327,-.07276,1.07602), 0., 1.); }
  void main(){ vec3 c = texture2D(t, u).rgb + texture2D(g1, u).rgb * .1 + texture2D(g2, u).rgb * .16; vec2 q = (u - .5) * vec2(1.5, 1.); c *= mix(1., .5, smoothstep(.3, 1.05, length(q))); c = aces(c * ex * fade);
    c = mix(c * 12.92, 1.055 * pow(c, vec3(1. / 2.4)) - .055, step(.0031308, c)); c += (h(gl_FragCoord.xy + seed) + h(gl_FragCoord.xy + seed + 71.) - 1.) * .011; gl_FragColor = vec4(c, 1.); }`,
  { t: { value: sum.texture }, g1: { value: b1[0].texture }, g2: { value: b2[0].texture }, seed: { value: 0 }, fade: { value: 1 }, ex: { value: 0.98 } })
const run = (m: ShaderMaterial, to: WebGLRenderTarget | null) => { quad.material = m as unknown as MeshBasicMaterial; r.setRenderTarget(to); r.render(qs, qc) }

/** What a shot asks of the camera. `f` is where it is focused, `a` how wide open the lens is. */
type View = { p: [number, number, number]; t: [number, number, number]; fov?: number; f?: number; a?: number; roll?: number; sun?: { x?: number; y?: number; k?: number; size?: number }; fade?: number; key?: [number, number, number, number]; env?: number; look?: [number, number, number]; dust?: number; floor?: number }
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
  const turbo = await dressed(TURBO, 'wheel'); put(house.mats.disc, 'map', turbo.wheel![0]); put(house.mats.top, 'map', turbo.wheel![1]); house.mats.bowl.color.set('#5a1c04'); const wheel = stage(house.wheel)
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
  const lt = await load('/turbo-logo-light.png'), logo = new Mesh(new PlaneGeometry(1207 / 394, 1), new MeshBasicMaterial({ map: lt, transparent: true, color: new Color(1.05, 1.05, 1.05) })); logo.visible = false; scene.add(logo)

  const L = {
    pick: new Line('Pick a game.', 0.32), casino: new Line('Online casino', 0.5), sport: new Line('Sportsbook', 0.56), market: new Line('Prediction markets', 0.355), pack: new Line('Pack ripping', 0.46), lottery: new Line('Lottery', 0.72), poker: new Line('Poker', 0.8),
    put: new Line('Put your', 0.27), name: new Line('name on it.', 0.27), sub: new Line('Launch your own gaming brand.', 0.17, { font: "'Schibsted Grotesk'", gain: 1.05 }),
  }
  const lines = Object.values(L)
  const wake = (g: Object3D, x: number, y: number, z: number, rx = 0, ry = 0, rz = 0, s = 1) => { g.visible = true; g.position.set(x, y, z); g.rotation.set(rx, ry, rz); g.scale.setScalar(s) }
  /* every shot arrives fast and then only drifts */
  const come = (t: number, k = 5.5) => Math.exp(-k * t)

  const film: Shot[] = [
    { at: 0, len: 1, play: (t) => {
      const u = t / 2.4, x = mix(-2.9, 1.06, out(seg(t, 0.1, 2.3), 2.2)); wake(chips[0], x, 0.5, 0, 0, 0.42 + u * 0.12, -x / 0.5)
      L.pick.at(-0.42, 0.4, -0.35, t - 1.05)
      return { p: [mix(-0.5, 0.1, io(u)), 0.36, 3.5 - 0.35 * u], t: [mix(-0.35, 0.12, io(u)), 0.5, 0], fov: 30, a: 0.05, f: 3.45 - 0.35 * u, sun: { k: out(seg(t, 0, 1.7), 2), y: mix(-2.4, 0.75, out(seg(t, 0, 2.2), 2)), size: 1.05 }, key: [-2, 3, 3, 1.1 * seg(t, 0.4, 1.8)], fade: seg(t, 0, 0.3), dust: 1 }
    } },
    { at: 1, len: 1, play: (t) => {
      const spin = 1.2 + t * 1.1 + come(t, 2) * -1.4, u = seg(t, 0, 1.75), home = pocket(7) + spin, d = seg(u, 0.55, 0.95), up = 1 - d * d * (3 - 2 * d), at = home - 13 * (1 - u) ** 2, rad = 0.598 + up * 0.36, y = 0.006 + up * 0.115 + (d > 0 && d < 1 ? Math.abs(Math.sin(d * 9)) * 0.06 * (1 - d) : 0)
      wake(wheel, 0, 0.06, 0); house.rotor.rotation.y = -spin; house.ball.position.set(Math.sin(at) * rad, y, -Math.cos(at) * rad); house.shade.visible = false
      if (t < 1) { const q = t / 1; return { p: [mix(1.28, 0.92, q), mix(0.52, 0.6, q), mix(1.02, 1.3, q)], t: [mix(0.25, -0.1, q), 0.1, mix(-0.35, 0, q)], fov: 30, a: 0.03, f: mix(1.02, 1.0, q), sun: { k: 0.8, y: 0.9, size: 0.9 }, key: [-2.5, 5, 2, 1.5], dust: 1 } }
      const h = t - 1, go = inn(seg(t, 2.0, 2.4), 2.4); L.casino.at(0, 0.66, -1.32, h + 0.1); const a = 0.12 - 0.05 * h + come(h) * 0.42, R = 3.05 + come(h) * 0.9 - go * 0.9
      return { p: [Math.sin(a) * R, 1.42 + come(h) * 0.4 - go * 0.2, Math.cos(a) * R], t: [0, 0.42, -0.25], fov: 36, a: 0.03, f: 3.1 - go * 0.9, sun: { k: 0.95, y: 1.7, size: 1.1 }, key: [-2.5, 5, 2, 2.6], dust: 1 }
    } },
    { at: 2, len: 1, play: (t) => {
      const T0 = 0.42, z = t < 1.72 ? mix(-9, 0.15, out(seg(t, 0, 1.1), 1.7)) : 0.15 + inn(seg(t, 1.72, 2.4), 2.3) * 3.6, y = t < 1.72 ? 0.5 + drop(t + 0.02, 1.5, 11, 0.5) : 0.5 + drop(t + 0.02, 1.5, 11, 0.5) + 0.62 * inn(seg(t, 1.72, 2.4), 1.5), roll = t * 5.4 + (t > 1.72 ? (t - 1.72) * 7 : 0) - 3.2 * (1 - Math.exp(-t)); void T0
      wake(ball, 0.05, y, z, roll, 0.5, 0.25); L.sport.at(0, 0.98, -0.7, t + 0.05)
      return { p: [mix(0.5, 0.18, t / 2.4), 0.52 + come(t) * 0.2, 3.65 - t * 0.06 + come(t)], t: [0, 0.76, 0], fov: 32, a: 0.045, f: Math.max(0.5, 3.75 - Math.max(0, z - 0.1) * 0.9), sun: { k: 1, y: 1.6, size: 1.15 }, key: [-2, 4, 4, 2.8], dust: 1 }
    } },
    { at: 3, len: 1, play: (t) => {
      const u = seg(t, 0, 1.35), y = 0.6 + 0.5 * Math.max(0, Math.sin(u * Math.PI)) ** 0.9, spin = 11 * out(u, 2.4)
      wake(coin, mix(-0.1, 0, u), y + Math.sin(t * 2) * 0.01 + 0.3 * inn(seg(t, 1.95, 2.4), 1.6), 2.9 * inn(seg(t, 1.95, 2.4), 2.6), -0.1, Math.PI * 2 * 2 * 0 + (spin / 11) * Math.PI * 4 - 0.42 + t * 0.1 + 5.2 * inn(seg(t, 1.95, 2.4), 2), 0.05 * Math.sin(t * 2.4), 1.06)
      L.market.at(0, 1.2, -0.6, t + 0.05)
      return { p: [-0.35 + t * 0.14, 0.6 + come(t) * -0.25, 3.5 + come(t) * 1.1 - t * 0.05], t: [0, 0.8, 0], fov: 32, a: 0.045, f: 3.75 - 1.6 * inn(seg(t, 1.95, 2.4), 2.6), sun: { k: 1, y: 1.7, size: 1.05 }, key: [-1.8, 3.4, 4, 2.2], dust: 1 }
    } },
    { at: 4, len: 1.5, play: (t) => {
      const tear = io(seg(t, 0.35, 1.05)), off = io(seg(t, 1.0, 1.7)), go = io(seg(t, 1.2, 2.45)), f = (i: number) => io(seg(t, 1.75 + i * 0.13, 2.5 + i * 0.13))
      packG.visible = true; packG.position.set(0, 0.84, 0); packG.scale.setScalar(1.0); packG.rotation.set(0, 0, 0); pack.pose({ tear, off, out: go, turn: [f(0), f(1), f(2)], rx: -0.04 + 0.03 * Math.sin(t * 1.7), ry: mix(-0.5, 0.06, out(seg(t, 0, 1.1), 2.2)) + 0.05 * Math.sin(t * 1.3) }, false)
      for (const g of pack.groups) g.traverse((m) => { if (m instanceof Mesh && m.material === undefined) m.visible = false })
      L.pack.at(0, 1.6, -0.5, t + 0.05)
      return { p: [0.3 - t * 0.1, 0.72 + t * 0.05, 4.15 + come(t) * 1.5 - t * 0.1 - 1.7 * inn(seg(t, 3.2, 3.6), 2.6)], t: [0, 0.96, 0], fov: 33, a: 0.04, f: 4.2 - t * 0.1 - 1.7 * inn(seg(t, 3.2, 3.6), 2.6), sun: { k: 0.95, y: 1.9, size: 1.2 }, key: [-2, 3, 5, 3], dust: 1 }
    } },
    { at: 5.5, len: 1, play: (t) => {
      balls.forEach((g, i) => { const go = i ? 0 : inn(seg(t, 1.95, 2.4), 2.3), hero = i === 0, x = hero ? 0.35 - go * 0.35 : (rnd(i) - 0.5) * 4.6, z = hero ? 0.55 + go * 2.75 : -1.0 + (rnd(i + 20) - 0.45) * 2.5, d = hero ? 0.05 : rnd(i + 40) * 0.8, h = 2.2 + rnd(i + 60) * 1.2, y = 0.3 + go * 0.28 + drop(t - d + 0.6, h, 10, 0.5), s = 0.6, vx = hero ? 0.4 * (1 - out(t / 2.2, 2)) : (rnd(i + 80) - 0.5) * 0.7 * (1 - out(t / 2.4, 2)), tw = hero ? -1.9 * (1 - out(t / 1.9, 2)) : (rnd(i + 5) - 0.5) * 7 * (1 - out(t / 2.3, 2)) + (rnd(i + 6) - 0.5) * 0.5
        if (t - d + 0.6 < 0) return; wake(g, x - vx * 2, y, z, hero ? 0.05 + tw + go * 5 : tw, hero ? 0.18 : (rnd(i + 9) - 0.5) * 0.8, hero ? 0.12 : tw * 0.6, s) })
      L.lottery.at(0, 0.84, -1.0, t + 0.05)
      return { p: [-0.2 + t * 0.09, 0.6, 3.9 + come(t) * 1.1 - t * 0.05], t: [0, 0.76, 0], fov: 32, a: 0.05, f: 3.55, sun: { k: 1, y: 1.6, size: 1.1 }, key: [-2, 4, 4, 2.3], dust: 1 }
    } },
    { at: 6.5, len: 1, play: (t) => {
      chips.slice(0, 6).forEach((g, i) => { const d = i * 0.15 - 0.12; if (t < d - 0.2) return; wake(g, 0.86 + (rnd(i) - 0.5) * 0.05, 0.0435 + i * 0.087 + drop(t - d + 0.3, 1.1, 14, 0.12), 0.15 + (rnd(i + 3) - 0.5) * 0.05, -Math.PI / 2, 0, rnd(i + 7) * 6) })
      aces.slice(0, 2).forEach((g, i) => { const e = settle(t - 0.95 - i * 0.14, 7, 5.5), k = out(seg(t, 0.85 + i * 0.14, 1.4 + i * 0.14), 3); if (t < 0.85 + i * 0.14) return; wake(g, mix(-3.4, i ? -0.42 : -0.92, k), 0.465 + (1 - k) * 0.7, i ? 0.32 : 0.1, -0.13, Math.PI * (1 - e) * (i ? 1 : 1) + 0.12, mix(0.9, i ? -0.09 : 0.13, k), 0.88) })
      if (t < 0.9) { const q = t / 0.9; return { p: [mix(2.25, 2.0, q), mix(0.2, 0.34, q), mix(1.7, 1.75, q)], t: [0.84, mix(0.2, 0.34, q), 0.15], fov: 27, a: 0.045, f: 2.0, sun: { k: 0.9, y: 0.9, size: 0.9 }, key: [-1, 4, 4, 2.6], dust: 1 } }
      const h = t - 0.9, go = inn(seg(t, 2.0, 2.4), 2.4); L.poker.at(0.0, 0.94, -0.8, h + 0.1)
      return { p: [0.4 - h * 0.1, 0.74 + come(h) * 0.3, 3.8 + come(h) * 0.8 - h * 0.05 - go * 1.5], t: [0, 0.78, 0], fov: 32, a: 0.045, f: 3.85 - go * 1.5, sun: { k: 1, y: 1.65, size: 1.1 }, key: [-2, 4, 4.5, 3], dust: 1 }
    } },
    { at: 7.5, len: 3, play: (t) => {
      const up = out(seg(t, -0.18, 1.35), 3.2), i = t < 2.4 ? 0 : t < 3.6 ? 1 : t < 4.8 ? 2 : t < 6.0 ? 3 : 0, since = t < 2.4 ? 9 : t - [0, 2.4, 3.6, 4.8, 6][t < 3.6 ? 1 : t < 4.8 ? 2 : t < 6 ? 3 : 4], kick = Math.exp(-since * 5)
      const before = [0, 0, 1, 2, 3][t < 2.4 ? 0 : t < 3.6 ? 1 : t < 4.8 ? 2 : t < 6 ? 3 : 4], w = cl(since / 0.16)
      ;(pane.material as MeshBasicMaterial).map = shots[Math.random() < w ? i : before]
      wake(tel, 0, 1.18 - (1 - up) * 2.6, 0, 0, 0, 0, 2.1); rig.rotation.set(-0.02 + (1 - up) * -0.9, mix(-0.75, 0.16, up) - 0.32 * io(seg(t, 1.2, 7.2)) + kick * 0.34, (1 - up) * 0.3)
      const ring: [Object3D, number, number, number][] = [[worn[0], 0.5, 0.9, 1.92], [ball, 0.62, 1.75, 0.42], [balls[0], 0.36, 2.6, 1.95], [coin, 0.42, 3.7, 0.5], [aces[0], 0.56, 4.5, 1.86], [worn[1], 0.42, 5.4, 0.4]]; wear(Math.random() < w ? i : before)
      ring.forEach(([g, s, a0, y0], n) => { const e = out(seg(t, 0.35 + n * 0.09, 2.1 + n * 0.09), 3), a = a0 + t * 0.07 + (1 - e) * 1.6, R = 1.75; wake(g, Math.sin(a) * R * 1.12, mix(-0.8, y0 + 0.05 * Math.sin(t * 1.4 + n * 2), e), Math.cos(a) * R * 0.95 - 0.35, 0.4 * Math.sin(t * 0.7 + n), t * (0.5 + 0.1 * n) + n * 1.3, 0.25 * Math.sin(t * 0.6 + n * 1.7), s) })
      L.put.at(-1.28, 1.06, -0.3, t - 0.95); L.name.at(1.42, 1.06, -0.3, t - 1.2)
      const back = io(seg(t, 0, 2.2)), e = seg(t, 6.4, 7.2)
      return { p: [mix(0.5, 0, back) + 0.12 * Math.sin(t * 0.5), mix(0.55, 1.05, back), mix(3.2, 4.75, back) - 0.05 * t - inn(e, 3) * 1.4], t: [0, mix(1.0, 1.16, back), 0], fov: 32, a: 0.05, f: mix(3.0, 4.75, back) - 0.05 * t - inn(e, 3) * 1.4, sun: { k: 1.05 + kick * 0.7, y: 2.0, size: 1.25 + kick * 0.2 }, key: [-1.5, 3, 5, 2.2], env: i, look: [before, i, w], dust: 1 }
    } },
    { at: 10.5, len: 1.5, play: (t) => {
      logo.visible = true; const k = out(seg(t, 0.05, 1.1), 4); logo.position.set(0, 1.1 + (1 - k) * 0.05, 0); logo.scale.setScalar(1.02 + (1 - k) * 0.35); (logo.material as MeshBasicMaterial).opacity = seg(t, 0, 0.35)
      L.sub.at(0, 0.27, 0.001, t - 0.65)
      return { p: [0, 0.82, 5.6 - 0.09 * t], t: [0, 0.88, 0], fov: 32, a: 0.03, f: 5.6 - 0.09 * t, sun: { k: 0.55 + 0.5 * come(t, 2.5), y: mix(1.2, -0.7, out(t / 3.6, 2)), size: 1.2 }, key: [0, 3, 4, 1], floor: 0.45, fade: 1 - seg(t, 3.25, 3.58), dust: 1 }
    } },
  ]
  /** Sets everything for one moment. */
  const pose = (time: number) => {
    const s = [...film].reverse().find((x) => time >= x.at * BAR) ?? film[0]; for (const g of all) g.visible = false; for (const l of lines) l.visible = false; logo.visible = false
    return s.play(time - s.at * BAR, s.len * BAR)
  }
  const E = new Vector3(), F = new Vector3(), X = new Vector3(), Y = new Vector3(), S = new Vector3()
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
      /* the sun stands behind whatever is being looked at */
      const u = v.sun ?? {}, flat = S.clone().setY(0).normalize(); sky.position.copy(E).addScaledVector(flat, 19 * FAR); sky.position.y = E.y + ((u.y ?? 1.5) - E.y) * FAR; sky.position.addScaledVector(X, u.x ?? 0); sky.quaternion.copy(new Quaternion().setFromUnitVectors(new Vector3(0, 0, 1), flat.clone().negate()))
      const [from, to, w] = v.look ?? [0, 0, 1], U = sky.material.uniforms; U.k.value = u.k ?? 1; U.size.value = u.size ?? 1; (['a', 'b', 'c'] as const).forEach((c, j) => (U[c].value as Color).copy(tones[from][j]).lerp(tones[to][j], w))
      scene.environment = envs[q < w ? to : from]; const K = v.key ?? [-2, 4, 4, 2]; key.position.set(K[0] + (rnd(i) - 0.5) * 0.7, K[1], K[2] + (rnd(i + 99) - 0.5) * 0.7); key.intensity = K[3]; key.color.set('#ffe0c2').lerp(tones[to][0], to ? 0.25 : 0)
      floor.material.uniforms.eye.value.copy(cam.position); floor.material.uniforms.j.value.set((rnd(i + 57) - 0.5) * 0.006, (rnd(i + 31) - 0.5) * 0.022); floor.material.uniforms.k.value = v.floor ?? 0.85
      for (let j = 0; j < dust.count; j++) { const y = ((rnd(j) + time * (0.012 + 0.02 * rnd(j + 9))) % 1) * 3.2; dp.copy(E).addScaledVector(flat, 1.6 + rnd(j + 3) * 6).addScaledVector(X, (rnd(j + 5) - 0.5) * 6 + 0.08 * Math.sin(time * 0.8 + j)); dp.y = y; ds.setScalar((0.0022 + 0.004 * rnd(j + 7) ** 3) * (v.dust ?? 1)); dust.setMatrixAt(j, dm.compose(dp, dq, ds)) } dust.instanceMatrix.needsUpdate = true; (dust.material as MeshBasicMaterial).color.copy(tones[to][0]).multiplyScalar(1.4 * (u.k ?? 1))
      r.setRenderTarget(one); r.setClearColor(0, 1); r.clear(); r.render(scene, cam); r.autoClear = false; run(addP, sum); r.autoClear = true
    }
    run(brightP, b1[0]); const blur = (a: WebGLRenderTarget, b: WebGLRenderTarget) => { blurP.uniforms.t.value = a.texture; blurP.uniforms.d.value.set(1 / a.width, 0); run(blurP, b); blurP.uniforms.t.value = b.texture; blurP.uniforms.d.value.set(0, 1 / a.height); run(blurP, a) }
    blur(b1[0], b1[1]); blurP.uniforms.t.value = b1[0].texture; blurP.uniforms.d.value.set(1 / b1[0].width, 0); run(blurP, b2[0]); blur(b2[0], b2[1])
    endP.uniforms.seed.value = (n * 17.3) % 997; endP.uniforms.fade.value = v.fade ?? 1; run(endP, null)
  }
}
void dressThings; void BoxGeometry; void Texture
declare global { interface Window { film: { W: number; H: number; FPS: number; DUR: number; frame: (n: number, N?: number) => void; grab: (q?: number) => string }; ready: Promise<void> } }
window.ready = make().then((frame) => { window.film = { W, H, FPS, DUR, frame, grab: (q = 0.96) => r.domElement.toDataURL('image/jpeg', q) } })
