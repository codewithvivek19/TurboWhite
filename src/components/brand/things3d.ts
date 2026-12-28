import {
  ACESFilmicToneMapping, BufferAttribute, BufferGeometry, Color, DirectionalLight, DoubleSide, Group, LatheGeometry, Mesh, MeshPhysicalMaterial, PerspectiveCamera, PlaneGeometry,
  PMREMGenerator, RepeatWrapping, Scene, ShaderMaterial, SphereGeometry, SRGBColorSpace, Texture, Vector2, Vector3, WebGLRenderer, CircleGeometry, TextureLoader,
} from 'three'
import { CanvasTexture } from 'three'
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'
import { blendOf, type Brand } from '../../lib/brand'
import { markFonts, paintMark } from './markPaint'

/**
 * The real objects of the trade, modelled at their true proportions and lit like a product photograph. Nothing here is a picture: geometry,
 * print, grain and wear are all made in code (the surfaces are painted by `scripts/things`), so they turn and catch the light for real. One unit is the object's height.
 */
export type Kind = 'chip' | 'ball' | 'die' | 'card' | 'lotto'
export type Light = 'sun' | 'day' | 'studio'

/* ── surfaces, painted ahead of time by scripts/things ── */
const loader = new TextureLoader(), waits: Promise<unknown>[] = [], held = new Map<string, Texture>()
function T(name: string, colour = false) {
  const k = name; let t = held.get(k); if (t) return t
  let done!: (v?: unknown) => void, fail!: (e: unknown) => void; waits.push(new Promise((a, b) => { done = a; fail = b }))
  t = loader.load(`/things/${name}.webp`, done, undefined, fail); if (colour) t.colorSpace = SRGBColorSpace; t.anisotropy = 8; held.set(k, t); return t
}

/* ── light: softboxes with real falloff on a dark or a bright set ── */
export const LIGHTS: Record<Light, { bg: string; exposure: number; box: [number, number, number, number, number, string, number][]; key: [string, number, number, number, number] }> = {
  /* the orange sun is behind; a big cool bounce near the lens keeps the faces readable */
  sun: { bg: '#090605', exposure: 1.05, key: ['#ffb27a', 2.2, -3, 4, 1.5], box: [[-5, 1.5, -4.5, 6, 9, '#ff7420', 16], [5, 1.5, -4.5, 6, 9, '#ff7420', 16], [0, -6, -2, 12, 6, '#ff6a18', 4], [-5, 5, 5, 6, 5, '#fff1e2', 7], [4.5, 1, 6, 2.2, 6, '#dfe8ff', 1.6]] },
  /* one tall window to the left, a white wall to the right, cream all round */
  /* a dark room with one big soft window up on the left and a strip on the right: metal needs something dark to reflect */
  studio: { bg: '#1b1512', exposure: 1, key: ['#fff1e0', 2.6, -3, 5, 3], box: [[-5, 6, 4, 7, 5, '#ffffff', 9], [6, 2.5, 1, 1.6, 8, '#ffe9d2', 5], [0, 5, -6, 10, 3, '#fff3e6', 3], [0, -6, 3, 10, 5, '#6b4a38', 1], [-3.4, 2.6, 6.5, 5, 4.4, '#fff4ea', 0.85]] },
  day: { bg: '#b9b0a5', exposure: 0.92, key: ['#fff4e6', 2.4, -4, 6, 4], box: [[-7, 3, 2.5, 6, 9, '#ffffff', 7], [0, 8, 0, 9, 6, '#ffffff', 2.6], [7, 1, 2, 4, 8, '#fff2e2', 1.6], [0, -7, 0, 14, 10, '#f3e6d6', 0.9], [2, 1, 8, 5, 3, '#2a2320', -0.35]] },
}
export function room(r: WebGLRenderer, l: Light, glow?: string) {
  const s = new Scene(), L = LIGHTS[l]; s.background = new Color(L.bg)
  for (const [x, y, z, w, h, c0, i] of L.box) {
    const c = glow && c0.startsWith('#ff7') || glow && c0.startsWith('#ff6') ? glow : c0
    const m = new Mesh(new PlaneGeometry(w, h), new ShaderMaterial({
      side: DoubleSide, transparent: true, depthWrite: false,
      uniforms: { c: { value: new Color(c).multiplyScalar(Math.abs(i)) } },
      vertexShader: 'varying vec2 u; void main(){ u = uv * 2. - 1.; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
      fragmentShader: 'uniform vec3 c; varying vec2 u; void main(){ vec2 e = smoothstep(vec2(1.), vec2(.72), abs(u)); float k = e.x * e.y; gl_FragColor = vec4(c * (.72 + .28 * (1. - dot(u, u) * .5)), k); }',
    }))
    m.position.set(x, y, z); m.lookAt(0, 0, 0); s.add(m)
  }
  const p = new PMREMGenerator(r), t = p.fromScene(s, 0.012).texture; p.dispose(); return t
}

/* ── the casino chip: 39 mm across, 3.4 mm thick, moulded clay with eight-part edge spots and a printed paper inlay ── */
function chip() {
  const g = new Group(), R = 0.5, t = 0.0435, v = 0.007, e = T('chip-e', true), m = T('chip-m'), pts: Vector2[] = []
  /* the rim, turned on a lathe with a worn, rounded shoulder */
  for (let i = 0; i <= 6; i++) { const a = (i / 6) * Math.PI / 2; pts.push(new Vector2(R - v + Math.sin(a) * v, -t + v - Math.cos(a) * v)) }
  for (let i = 0; i <= 6; i++) { const a = (i / 6) * Math.PI / 2; pts.push(new Vector2(R - v + Math.cos(a) * v, t - v + Math.sin(a) * v)) }
  const rimG = new LatheGeometry(pts, 160); rimG.rotateX(Math.PI / 2)
  /* lathe starts at +z and runs to +x; line its spots up with the faces */
  e.wrapS = RepeatWrapping; e.offset.x = -0.25
  g.add(new Mesh(rimG, new MeshPhysicalMaterial({ map: e, roughness: 0.55, specularIntensity: 0.7 })))
  const face = new MeshPhysicalMaterial({ map: T('chip-c', true), bumpMap: m, bumpScale: 2.2, roughnessMap: m, roughness: 0.82, specularIntensity: 0.75 })
  const disc = new CircleGeometry(R - v, 128)
  const uv = disc.attributes.uv as BufferAttribute; for (let i = 0; i < uv.count; i++) uv.setXY(i, 0.5 + (uv.getX(i) - 0.5) * 0.986, 0.5 + (uv.getY(i) - 0.5) * 0.986)
  const a = new Mesh(disc, face), b = a.clone(); a.position.z = t; b.position.z = -t; b.rotation.y = Math.PI; g.add(a, b)
  return g
}

/* ── the football: thirty-two panels, found by asking which flat face of the solid each direction meets first ── */
function ball() {
  const m = T('ball-m'), g = new Group()
  g.add(new Mesh(new SphereGeometry(0.5, 96, 64), new MeshPhysicalMaterial({ map: T('ball-c', true), bumpMap: m, bumpScale: 5, roughnessMap: m, roughness: 0.95, clearcoat: 0.22, clearcoatRoughness: 0.42, specularIntensity: 0.6 })))
  return g
}

/* ── the draw ball: 45 mm of hard white rubber with its number printed twice ── */
function lotto() {
  const g = new Group()
  g.add(new Mesh(new SphereGeometry(0.5, 72, 48), new MeshPhysicalMaterial({ map: T('lotto-c', true), roughnessMap: T('lotto-m'), roughness: 1, clearcoat: 0.55, clearcoatRoughness: 0.12, sheen: 0.2 })))
  return g
}

/* ── a playing card: 63 by 88 mm, air-cushion finish, never quite flat ── */
export function card(bend = 0.042, front?: Texture, back?: Texture) {
  const w = 0.716, h = 1, r = 0.04, g = new Group(), nx = 40, ny = 56
  const sheet = (z: number, flip: boolean) => {
    const P = new PlaneGeometry(w, h, nx, ny), a = P.attributes.position as BufferAttribute
    for (let i = 0; i < a.count; i++) {
      let x = a.getX(i), y = a.getY(i); const cx = Math.max(0, Math.abs(x) - (w / 2 - r)), cy = Math.max(0, Math.abs(y) - (h / 2 - r)), d = Math.hypot(cx, cy)
      if (d > r) { x = Math.sign(x) * (w / 2 - r + (cx / d) * r); y = Math.sign(y) * (h / 2 - r + (cy / d) * r) }
      a.setXYZ(i, x, y, z + bend * (4 * (y * 0.93 + x * 0.36) ** 2 - 0.4))
    }
    if (flip) { const I = P.index!; for (let i = 0; i < I.count; i += 3) { const t = I.getX(i); I.setX(i, I.getX(i + 1)); I.setX(i + 1, t) } const u = P.attributes.uv as BufferAttribute; for (let i = 0; i < u.count; i++) u.setX(i, 1 - u.getX(i)) }
    P.computeVertexNormals(); return P
  }
  const mat = (t: Texture) => new MeshPhysicalMaterial({ map: t, roughness: 0.42, specularIntensity: 0.6, clearcoat: 0.25, clearcoatRoughness: 0.35 })
  const F = sheet(0.0017, false), B = sheet(-0.0017, true)
  g.add(new Mesh(F, mat(front ?? T('card-f', true))), new Mesh(B, mat(back ?? T('card-k', true))))
  /* the paper edge joins the two sheets, so the card has a thickness when it turns */
  const E: number[] = [], pa = F.attributes.position as BufferAttribute, pb = B.attributes.position as BufferAttribute, ring: number[] = []
  for (let i = 0; i <= nx; i++) ring.push(i); for (let j = 1; j <= ny; j++) ring.push(j * (nx + 1) + nx); for (let i = nx - 1; i >= 0; i--) ring.push(ny * (nx + 1) + i); for (let j = ny - 1; j >= 0; j--) ring.push(j * (nx + 1))
  const V = (b: BufferAttribute, i: number) => [b.getX(i), b.getY(i), b.getZ(i)]
  for (let i = 0; i < ring.length - 1; i++) E.push(...V(pa, ring[i]), ...V(pb, ring[i]), ...V(pa, ring[i + 1]), ...V(pa, ring[i + 1]), ...V(pb, ring[i]), ...V(pb, ring[i + 1]))
  const eg = new BufferGeometry(); eg.setAttribute('position', new BufferAttribute(new Float32Array(E), 3)); eg.computeVertexNormals()
  g.add(new Mesh(eg, new MeshPhysicalMaterial({ color: '#e9e0d2', roughness: 0.8, side: DoubleSide })))
  return g
}

/* ── casino dice: 19 mm of clear cast acetate, sharp edges, pips drilled and filled flush. Light is followed through the block, bounce by bounce ── */
const glassy = (light: Light) => new ShaderMaterial({
  uniforms: { tint: { value: new Color('#ff3b10') }, sun: { value: light === 'sun' ? 1 : 0 }, G: { value: new Vector3(1, 0.34, 0.09) }, D: { value: new Vector3(0.9, 0.055, 0.03) }, exposure: { value: LIGHTS[light].exposure } },
  vertexShader: 'varying vec3 vP, vN, vC; void main(){ vP = position; vN = normal; vC = (inverse(modelMatrix) * vec4(cameraPosition, 1.)).xyz; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
  fragmentShader: `
    varying vec3 vP, vN, vC; uniform vec3 tint, G, D; uniform float sun, exposure; uniform mat4 modelMatrix;
    /* the same set as the other objects stand in, written as a function of direction */
    float box(vec3 d, vec3 c, vec2 s){ vec3 n = normalize(-c), u = normalize(cross(vec3(0,1,0), n)), v = cross(n, u); float t = dot(c, n) / min(-1e-4, dot(d, n)) ; if (dot(d, n) > -1e-3) return 0.; vec3 h = d * t - c; vec2 q = abs(vec2(dot(h, u), dot(h, v))) / s; return smoothstep(1., .7, q.x) * smoothstep(1., .7, q.y); }
    vec3 sky(vec3 d){
      vec3 a = vec3(.03,.016,.01) + G * (1.9 * exp(-3.2 * dot(d.xy - vec2(0.,-.05), d.xy - vec2(0.,-.05))) * smoothstep(.15, -.6, d.z) + .22 * smoothstep(.5, -.9, d.y)) + vec3(1.,.8,.62) * .16 * smoothstep(0., 1., d.z) + G * vec3(1.,.88,.56) * 5.2 * (box(d, vec3(-5,1.5,-4.5), vec2(3.2,4.6)) + box(d, vec3(5,1.5,-4.5), vec2(3.2,4.6))) + G * vec3(1.,.8,.45) * 1.6 * box(d, vec3(0,-6,-2.), vec2(6,3)) + vec3(1.,.9,.8) * 5. * box(d, vec3(-5,5,5), vec2(2.5,2)) + vec3(.8,.87,1.) * 1.3 * box(d, vec3(4.5,1,6), vec2(1.1,3));
      vec3 b = vec3(.5,.46,.41) + vec3(1.) * 5. * box(d, vec3(-7,3,2.5), vec2(3,4.5)) + vec3(1.) * 2. * box(d, vec3(0,8,.01), vec2(4.5,3)) + vec3(1.,.93,.86) * box(d, vec3(7,1,2), vec2(2,4));
      return mix(b, a, sun); }
    float pip(vec2 p, vec2 c){ return smoothstep(.092, .082, length(p - c)); }
    float pips(vec3 p, vec3 n){ vec2 q; float k = 0., o = .245;
      if (abs(n.x) > .5) { q = p.zy; if (n.x > 0.) k = pip(q, vec2(0.)); else k = pip(q,vec2(-o,o)) + pip(q,vec2(o,o)) + pip(q,vec2(-o,0.)) + pip(q,vec2(o,0.)) + pip(q,vec2(-o,-o)) + pip(q,vec2(o,-o)); }
      else if (abs(n.y) > .5) { q = p.xz; if (n.y > 0.) k = pip(q,vec2(-o,o)) + pip(q,vec2(o,-o)) + pip(q,vec2(0.)); else k = pip(q,vec2(-o,o)) + pip(q,vec2(o,o)) + pip(q,vec2(-o,-o)) + pip(q,vec2(o,-o)); }
      else { q = p.xy; if (n.z > 0.) k = pip(q,vec2(-o,o)) + pip(q,vec2(o,o)) + pip(q,vec2(0.)) + pip(q,vec2(-o,-o)) + pip(q,vec2(o,-o)); else k = pip(q,vec2(-o,o)) + pip(q,vec2(o,-o)); }
      return min(k, 1.); }
    vec3 far(vec3 o, vec3 d, out vec3 n){ vec3 t = (sign(d) * .5 - o) / d; float m = min(t.x, min(t.y, t.z)); n = m == t.x ? vec3(sign(d.x),0,0) : m == t.y ? vec3(0,sign(d.y),0) : vec3(0,0,sign(d.z)); return o + d * m; }
    float fres(float c, float e){ float g = e * e - 1. + c * c; if (g < 0.) return 1.; g = sqrt(g); float a = (g - c) / (g + c), b = (c * (g + c) - 1.) / (c * (g - c) + 1.); return .5 * a * a * (1. + b * b); }
    vec3 aces(vec3 v){ v *= exposure; v = v * mat3(.59719,.35458,.04823,.076,.90834,.01566,.0284,.13383,.83777) / .6; vec3 a = v * (v + .0245786) - .000090537, b = v * (.983729 * v + .432951) + .238081; v = a / b; return clamp(v * mat3(1.60475,-.53108,-.07367,-.10208,1.10813,-.00605,-.00327,-.07276,1.07602), 0., 1.); }
    void main(){
      vec3 V = normalize(vP - vC), N = normalize(vN); mat3 M = mat3(modelMatrix); float sc = length(M[0]); M /= sc;
      vec3 flat_ = step(max(abs(N.yzx), abs(N.zxy)), abs(N)) * sign(N); float F = fres(max(0., -dot(V, N)), 1.49);
      vec3 col = sky(M * reflect(V, N)) * F, thr = vec3(1. - F), sig = -log(D);
      float on = pips(vP, flat_);
      if (on > 0. && max(abs(N.x), max(abs(N.y), abs(N.z))) > .985) { vec3 w = M * N; vec3 lit = vec3(.93,.9,.84) * (sky(normalize(w + vec3(-.35,.35,.35))) * .16 + sky(w) * .07 + mix(vec3(.62), vec3(.46,.36,.28), sun)); col = mix(col, lit + sky(M * reflect(V, N)) * F, on); thr *= 1. - on; }
      vec3 p = vP, d = refract(V, N, 1. / 1.49);
      for (int i = 0; i < 5; i++) { vec3 n, q = far(p, d, n); float L = length(q - p); thr *= exp(-sig * L * .9); float k = pips(q, n);
        col += thr * k * mix(vec3(.62), D, .4) * 1.25 * mix(vec3(.55), vec3(.42,.2,.1), sun); thr *= 1. - k; float c = dot(d, n), e = fres(c, 1. / 1.49);
        /* the arris catches a line of light */
        vec3 a = abs(q); float edge = smoothstep(.46, .5, a.x + a.y + a.z - max(a.x, max(a.y, a.z)) - min(a.x, min(a.y, a.z)));
        if (e < 1.) col += thr * (1. - e) * sky(M * refract(d, -n, 1.49)); col += thr * edge * tint * .07; thr *= e; p = q; d = reflect(d, n); if (max(thr.r, max(thr.g, thr.b)) < .02) break; }
      /* what little is left inside, and the haze of the acetate itself: a deep red that turns with the light */
      vec3 wN = M * N; float up = .5 + .5 * dot(wN, normalize(vec3(-.35, .55, .75))); vec3 body = D * vec3(.444, .33, .53) * mix(.45 + .75 * up, .16 + .62 * up, sun) + sky(wN) * D * .32 * .5;
      col += thr * D * .33; col = mix(col, body + sky(M * reflect(V, N)) * F, .58 * (1. - on));
      vec3 o = aces(col); gl_FragColor = vec4(mix(o * 12.92, 1.055 * pow(o, vec3(1. / 2.4)) - .055, step(.0031308, o)), 1.);
    }`,
})
function die(light: Light) {
  const g = new Group(), a = new Mesh(new RoundedBoxGeometry(1, 1, 1, 5, 0.05), glassy(light)); a.scale.setScalar(0.62); g.add(a); return g
}

/* ── the operator's own set: the same pieces with their colour and logo printed where ours was, standing in a light of that colour ── */
export type Dress = { glow: string; key: string; G: Vector3; D: Vector3; chip: Texture; edge: Texture; lotto: Texture }
const dressed = new Map<string, Promise<Dress>>()
/** Reprints everything orange in a texture, keeping its grain. */
function reprint(t: Texture, to: Color, after?: (g: CanvasRenderingContext2D, w: number) => void) {
  const im = t.image as HTMLImageElement, c = document.createElement('canvas'); c.width = im.width; c.height = im.height
  const g = c.getContext('2d', { willReadFrequently: true })!; g.drawImage(im, 0, 0); const d = g.getImageData(0, 0, c.width, c.height), a = d.data, [R, G, B] = [to.r, to.g, to.b].map((v) => v * 255)
  for (let i = 0; i < a.length; i += 4) { const hi = Math.max(a[i], a[i + 1], a[i + 2]), lo = Math.min(a[i], a[i + 1], a[i + 2]), k = Math.min(1, Math.max(0, (hi - lo - 40) / 110)); if (k) { const v = hi / 238; a[i] += (R * v - a[i]) * k; a[i + 1] += (G * v - a[i + 1]) * k; a[i + 2] += (B * v - a[i + 2]) * k } }
  g.putImageData(d, 0, 0); after?.(g, c.width)
  const n = new CanvasTexture(c); n.colorSpace = SRGBColorSpace; n.anisotropy = 8; n.wrapS = t.wrapS; n.offset.copy(t.offset); return n
}
export function dressThings(b: Brand): Promise<Dress> {
  const id = [b.acc, b.mark, b.name.trim().slice(0, 12)].join('|'); let d = dressed.get(id)
  if (!d) {
    d = (async () => {
      const maps = [T('chip-c', true), T('chip-e', true), T('lotto-c', true)]; await Promise.all([markFonts(b), ...waits])
      const run = blendOf(b.acc).run, raw = new Color(run[2]), hsl = { h: 0, s: 0, l: 0 }; raw.getHSL(hsl)
      const grey = hsl.s < 0.2, lit = new Color().setHSL(hsl.h, grey ? 0.12 : Math.min(1, hsl.s * 1.15), grey ? 0.62 : 0.56), glow = '#' + lit.getHexString(), l = lit.clone(), top = Math.max(l.r, l.g, l.b)
      const ink = new Color(b.acc), print = { r: 0, g: 0, b: 0 }; ink.getRGB(print, SRGBColorSpace); const P = new Color(); P.r = print.r; P.g = print.g; P.b = print.b
      const D = new Vector3(l.r / top, l.g / top, l.b / top); D.set(Math.max(0.03, D.x ** 1.5 * 0.9), Math.max(0.03, D.y ** 1.5 * 0.9), Math.max(0.03, D.z ** 1.5 * 0.9))
      return {
        glow, key: '#' + lit.clone().lerp(new Color('#fff'), 0.6).getHexString(), G: new Vector3(l.r / top, l.g / top, l.b / top), D,
        chip: reprint(maps[0], P, (g, w) => { const m = w * 0.27; g.fillStyle = '#efe8db'; g.beginPath(); g.arc(w / 2, w / 2, w * 0.232, 0, 7); g.fill(); g.drawImage(paintMark(b, 512, '#17120f'), w / 2 - m / 2, w / 2 - m / 2, m, m) }),
        edge: reprint(maps[1], P), lotto: reprint(maps[2], P),
      }
    })(); dressed.set(id, d)
  }
  return d
}
/* ── the set ── */
const DIST = 3.35
async function build() {
  const r = new WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance' }); r.toneMapping = ACESFilmicToneMapping; r.setClearColor(0, 0)
  const scene = new Scene(), key = new DirectionalLight('#fff', 2), cam = new PerspectiveCamera(20, 1, 0.1, 30); scene.add(key); cam.position.z = DIST
  const env = {} as Record<string, Texture>, made = new Map<string, Group>()
  const light = (l: Light, d?: Dress) => { const L = LIGHTS[l]; scene.environment = env[l + (d?.glow ?? '')] ??= room(r, l, d?.glow); r.toneMappingExposure = L.exposure; key.color.set(d ? d.key : L.key[0]); key.intensity = L.key[1]; key.position.set(L.key[2], L.key[3], L.key[4]) }
  const get = (k: Kind, l: Light) => { const id = k === 'die' ? k + l : k; let g = made.get(id); if (!g) { g = k === 'chip' ? chip() : k === 'ball' ? ball() : k === 'die' ? die(l) : k === 'card' ? card() : lotto(); made.set(id, g) } return g }
  return { r, scene, cam, key, light, get }
}
let kit: ReturnType<typeof build> | null = null
type Kit = Awaited<ReturnType<typeof build>>
/** Fetches the surfaces and readies the shaders for the objects a scene needs, a piece at a time so the page stays responsive. */
export async function loadThings(kinds: Kind[], l: Light): Promise<Kit> {
  const k = await (kit ??= build()); k.light(l)
  const all = [...new Set(kinds)].map((x) => k.get(x, l)); await Promise.all(waits)
  for (const g of all) { k.scene.add(g); await k.r.compileAsync(k.scene, k.cam); k.scene.remove(g); g.traverse((o) => { if (o instanceof Mesh) for (const m of ['map', 'bumpMap'] as const) { const t = (o.material as MeshPhysicalMaterial)[m]; if (t) k.r.initTexture(t) } }) }
  return k
}
/* puts a print on an object, or our own back on it */
function wear(g: Group, kind: Kind, d?: Dress) {
  if (kind === 'die') { const u = ((g.children[0] as Mesh).material as ShaderMaterial).uniforms; if (d) { u.G.value.copy(d.G); u.D.value.copy(d.D); u.tint.value.set(d.glow) } else { u.G.value.set(1, 0.34, 0.09); u.D.value.set(0.9, 0.055, 0.03); u.tint.value.set('#ff3b10') } }
  else if (kind === 'chip') g.children.forEach((c, i) => { ((c as Mesh).material as MeshPhysicalMaterial).map = i ? d?.chip ?? T('chip-c', true) : d?.edge ?? T('chip-e', true) })
  else if (kind === 'lotto') ((g.children[0] as Mesh).material as MeshPhysicalMaterial).map = d?.lotto ?? T('lotto-c', true)
}
/** Draws one object, turned as asked, into its own small canvas. */
export function drawThing(k: Kit, out: HTMLCanvasElement, kind: Kind, l: Light, rx: number, ry: number, rz: number, px: number, d?: Dress) {
  const { r, scene, cam, key } = k, g = k.get(kind, l), big = r.domElement
  if (big.width < px || big.height < px) r.setSize(Math.max(px, 512), Math.max(px, 512), false)
  k.light(l, d); wear(g, kind, d); if (kind === 'card' && l === 'sun') { key.intensity = 5.2; key.color.set(d ? '#fff4ea' : '#ffe2c4'); key.position.set(-1, 2, 5) }
  g.rotation.set(rx, ry, rz); scene.add(g)
  r.setViewport(0, 0, px, px); r.setScissor(0, 0, px, px); r.setScissorTest(true); r.clear(); r.render(scene, cam); scene.remove(g)
  if (out.width !== px) out.width = out.height = px
  const c = out.getContext('2d')!; c.clearRect(0, 0, px, px); c.drawImage(big, 0, big.height - px, px, px, 0, 0, px, px)
}
