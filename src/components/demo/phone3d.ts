import {
  ACESFilmicToneMapping, AddEquation, Box3, BufferGeometry, Color, CustomBlending, DoubleSide, Euler, Group, Material, Matrix4, Mesh, MeshBasicMaterial,
  MeshPhysicalMaterial, MeshStandardMaterial, NoBlending, OneFactor, OneMinusSrcAlphaFactor, PerspectiveCamera, PlaneGeometry, PMREMGenerator, Scene, ShaderMaterial, Vector3, WebGLRenderer,
} from 'three'
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js'
import { MeshoptDecoder } from 'three/examples/jsm/libs/meshopt_decoder.module.js'

/**
 * A real iPhone 17 Pro, drawn once per change by a single renderer that every phone on the page shares.
 * The display is a hole in the picture: the live app sits behind it as ordinary HTML, held on the same
 * plane by the camera's own matrix, with the glass reflections drawn over the top.
 *
 * Model: "iPhone 17 Pro" by Ranguel, CC BY 4.0. See public/models/CREDITS.txt.
 */
export const SCREEN = { w: 300, h: 649 }, BACK = { w: 284, h: 430 }
const DIST = 3.3
export type Layers = { canvas: HTMLCanvasElement; screen: HTMLElement; back: HTMLElement; shadow: HTMLElement }
export type View = { w: number; h: number; size: number; rx: number; ry: number; rz: number; dpr: number; day?: boolean; /** the colour of the light behind it, if not our own orange */ glow?: string }

const deg = Math.PI / 180

/* Softboxes with a real falloff. A hard-edged light leaves a hard-edged patch on polished metal, which is what makes a render look cheap. */
function studio(r: WebGLRenderer, day = false, glow?: string) {
  const s = new Scene(); s.background = new Color(day ? '#3a332e' : '#0d0c0c')
  const box = (x: number, y: number, z: number, w: number, h: number, c: string, i: number, soft = 1) => {
    const mat = new ShaderMaterial({
      side: DoubleSide, transparent: true, depthWrite: false, blending: CustomBlending, blendEquation: AddEquation, blendSrc: OneFactor, blendDst: OneFactor,
      uniforms: { c: { value: new Color(c).multiplyScalar(i) }, k: { value: soft } },
      vertexShader: 'varying vec2 u; void main(){ u = uv * 2. - 1.; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
      fragmentShader: 'uniform vec3 c; uniform float k; varying vec2 u; void main(){ vec2 e = 1. - u * u; gl_FragColor = vec4(c * pow(max(e.x, 0.), k) * pow(max(e.y, 0.), k * .6), 1.); }',
    })
    const m = new Mesh(new PlaneGeometry(w, h), mat)
    m.position.set(x, y, z); m.lookAt(0, 0, 0); s.add(m)
  }
  if (day) {
    /* one tall window upper left, a white wall opposite, paper all round */
    box(-7, 4, 3, 6, 11, '#ffffff', 5.5, 1.3); box(7, 0, 2, 5, 12, '#fff0e0', 2.2, 1.4); box(0, 8, 1, 14, 5, '#ffffff', 3.4, 1.3); box(0, -8, 1, 14, 5, '#ffe2c4', 1.4, 1.3); box(-7, 0, -3, 5, 14, '#ffe6cc', 2.4, 1.4); box(7, 0, -3, 5, 14, '#ffdcb8', 1.6, 1.4)
  } else {
  box(-7, 2, 2.5, 3, 15, '#ffe2c8', 8, 1.9)      /* key strip, left */
  box(7, 1, 1.6, 2, 15, glow ?? '#ff9a4d', 11, 1.9)        /* rim strip, right: the sun coming round the edge */
  box(0, 8, -0.5, 16, 5, '#ffffff', 4.6, 1.3)       /* overhead */
  box(7, 0.5, -4.5, 4, 15, glow ?? '#ff7a24', 7, 1.5); box(-7, 0.5, -4.5, 4, 15, glow ?? '#ff7a24', 7, 1.5); box(0, 7, -5, 14, 4, '#ffffff', 3, 1.4) /* behind: these are what the side rails see */
  box(0, -8, -1, 14, 4, glow ?? '#ff7a24', 3.4, 1.5)        /* and off the wet floor */
  box(0, 1, -9, 12, 9, '#ffffff', 2.2, 1.2); box(0, 5, 9, 12, 5, '#ffffff', 0.55, 1.6)
  }
  const p = new PMREMGenerator(r), t = p.fromScene(s, 0.02).texture
  p.dispose(); return t
}

async function build() {
  const gl = document.createElement('canvas')
  const r = new WebGLRenderer({ canvas: gl, antialias: true, alpha: true, powerPreference: 'high-performance' })
  r.toneMapping = ACESFilmicToneMapping; r.toneMappingExposure = 1.12; r.setClearColor(0, 0)
  const scene = new Scene(); const night = studio(r), day = studio(r, true); scene.environment = night
  const loader = new GLTFLoader(); loader.setMeshoptDecoder(MeshoptDecoder)
  const { scene: model } = await loader.loadAsync('/models/iphone-17-pro.glb')

  const alu = new MeshStandardMaterial({ color: '#47464a', metalness: 1, roughness: 0.36 }), frost = new MeshStandardMaterial({ color: '#2b2b2e', metalness: 0.3, roughness: 0.46 })
  const std = (color: string, metalness: number, roughness: number) => new MeshStandardMaterial({ color, metalness, roughness })
  const black = std('#050506', 0.1, 0.28), hole = new MeshBasicMaterial({ color: '#000', side: DoubleSide, blending: NoBlending, transparent: true, opacity: 0, toneMapped: false })
  /* the front glass: black ink printed behind its border, as on the real thing, then clear over the display with only a sheen on top */
  const glass = new ShaderMaterial({
    side: DoubleSide, transparent: true, depthWrite: false, blending: CustomBlending, blendEquation: AddEquation, blendSrc: OneFactor, blendDst: OneMinusSrcAlphaFactor,
    uniforms: { toRig: { value: new Matrix4() }, mid: { value: new Vector3() }, halfs: { value: new Vector3() } },
    vertexShader: 'uniform mat4 toRig; varying vec3 vN, vP, vL; void main(){ vL = (toRig * vec4(position, 1.)).xyz; vec4 p = modelViewMatrix * vec4(position, 1.); vP = p.xyz; vN = normalMatrix * normal; gl_Position = projectionMatrix * p; }',
    /* one broad, soft sheen that slides across as the phone turns, and a lift at grazing angles */
    fragmentShader: `uniform vec3 mid, halfs; varying vec3 vN, vP, vL; void main(){ vec3 V = normalize(vP), N = normalize(vN); if (dot(V, N) > 0.) N = -N; vec3 R = reflect(V, N);
      float s = (R.x + R.y * .5) * 1.15 + .1, sheen = exp(-s * s * 5.5) * .075 + exp(-(s - .62) * (s - .62) * 60.) * .05;
      float a = sheen + pow(1. - abs(dot(V, N)), 4.) * .16; 
      float r = halfs.x * .3; vec2 q = abs(vL.xy - mid.xy) - halfs.xy + r; float d = length(max(q, 0.)) + min(max(q.x, q.y), 0.) - r;
      float ink = smoothstep(-fwidth(d), 0., d); gl_FragColor = vec4(vec3(a) + vec3(.004) * ink, max(a, ink)); }`,
  })
  const lens = new MeshPhysicalMaterial({ color: '#05070d', roughness: 0.03, metalness: 0, clearcoat: 1, clearcoatRoughness: 0.02, transparent: true, opacity: 0.42 })
  const MAT: Record<string, Material> = {
    Anodized_aluminum: alu, Frosted_glass: frost, Plastic_antena: alu, Plastic_port: black, Camera_filter: new MeshBasicMaterial({ color: '#030304' }), material: std('#ffe9a8', 0, 0.4), Glass_tint: frost,
    Metal_Screw: std('#b9b5b0', 1, 0.3), Plastic_LED: std('#f4efe6', 0, 0.35), Display_Frame: black, Camera_sapphire_miror: lens, Camera_mirror_filter: std('#020203', 0.2, 0.1),
    Camera_Lens: std('#0b1020', 0.6, 0.08), Metal_mesh: std('#1a1817', 0.9, 0.5), Glass: glass, OLED_off: new MeshBasicMaterial({ color: '#000' }), OLED: hole,
  }
  const body = new Group(), box = new Box3().setFromObject(model), size = box.getSize(new Vector3()), mid = box.getCenter(new Vector3())
  model.position.sub(mid); body.add(model); body.scale.setScalar(1 / size.y); body.rotation.y = Math.PI
  const rig = new Group(); rig.add(body); scene.add(rig); rig.updateMatrixWorld(true)
  const at: Record<string, Box3> = {}
  model.traverse((o) => {
    if (!(o instanceof Mesh)) return
    const name = (o.material as Material).name
    const b = new Box3().setFromObject(o); at[name] = at[name] ? at[name].union(b) : b
    if (name === 'OLED') (o.geometry as BufferGeometry).computeVertexNormals()
    if (name === 'Glass') glass.uniforms.toRig.value.copy(o.matrixWorld)
    o.material = MAT[name] ?? black; o.renderOrder = name === 'OLED' ? 1 : name === 'Glass' ? 3 : name === 'OLED_off' ? 2 : 0
  })
  at.OLED.getCenter(glass.uniforms.mid.value); at.OLED.getSize(glass.uniforms.halfs.value).multiplyScalar(0.5).subScalar(0.0006)
  return { r, gl, scene, night, day, rig, cam: new PerspectiveCamera(), oled: at.OLED, rear: at.Frosted_glass }
}
const tinted: Record<string, ReturnType<typeof studio>> = {}
let kit: ReturnType<typeof build> | null = null
export const loadPhone = () => (kit ??= build())
type Kit = Awaited<ReturnType<typeof build>>

const M = new Matrix4(), V = new Matrix4(), S = new Matrix4()
const css = (m: Matrix4) => { const e = m.elements, w = e[15] || 1; return `matrix3d(${[e[0], e[1], 0, e[3], e[4], e[5], 0, e[7], 0, 0, 1, 0, e[12], e[13], 0, e[15]].map((v) => +(v / w).toFixed(9)).join()})` }

/** Draws one phone and lines its HTML layers up with it. */
export function drawPhone(k: Kit, el: Layers, v: View) {
  const { r, cam, rig } = k, W = Math.round(v.w * v.dpr), H = Math.round(v.h * v.dpr), big = r.domElement
  if (big.width < W || big.height < H) r.setSize(Math.max(W, big.width), Math.max(H, big.height), false)
  const tall = v.h / v.size
  cam.fov = (2 * Math.atan(tall / 2 / DIST)) / deg; cam.aspect = v.w / v.h; cam.near = 1; cam.far = 8; cam.position.set(0, 0, DIST); cam.updateProjectionMatrix(); cam.updateMatrixWorld(true)
  rig.setRotationFromEuler(new Euler(-v.rx * deg, v.ry * deg, -v.rz * deg)); rig.updateMatrixWorld(true)
  k.scene.environment = v.glow ? (tinted[v.glow] ??= studio(r, false, v.glow)) : v.day ? k.day : k.night
  r.setViewport(0, 0, W, H); r.setScissor(0, 0, W, H); r.setScissorTest(true); r.clear(); r.render(k.scene, cam)
  if (el.canvas.width !== W || el.canvas.height !== H) { el.canvas.width = W; el.canvas.height = H }
  const c = el.canvas.getContext('2d')!
  c.clearRect(0, 0, W, H); c.drawImage(big, 0, big.height - H, W, H, 0, 0, W, H)

  /* clip space to this phone's own pixels, y down */
  V.set(v.w / 2, 0, 0, v.w / 2, 0, -v.h / 2, 0, v.h / 2, 0, 0, 1, 0, 0, 0, 0, 1).multiply(cam.projectionMatrix).multiply(cam.matrixWorldInverse).multiply(rig.matrixWorld)
  const o = k.oled, b = k.rear, sx = (o.max.x - o.min.x) / SCREEN.w, sy = (o.max.y - o.min.y) / SCREEN.h
  el.screen.style.transform = css(M.copy(V).multiply(S.set(sx, 0, 0, o.min.x, 0, -sy, 0, o.max.y, 0, 0, 1, o.max.z, 0, 0, 0, 1)))
  const bx = (b.max.x - b.min.x) / BACK.w, by = (b.max.y - b.min.y) / BACK.h
  el.back.style.transform = css(M.copy(V).multiply(S.set(-bx, 0, 0, b.max.x, 0, -by, 0, b.max.y, 0, 0, 1, b.min.z, 0, 0, 0, 1)))
  /* which face points at the camera */
  const n = new Vector3(0, 0, 1).applyEuler(rig.rotation), toCam = new Vector3(0, 0, DIST).sub(n.clone().multiplyScalar(0.04))
  const front = n.dot(toCam.normalize()) > 0
  el.screen.style.visibility = front ? 'visible' : 'hidden'; el.back.style.visibility = front ? 'hidden' : 'visible'
  /* the shadow lies on a surface just behind the phone */
  const w = 0.49, d = (v.day ? 0.034 : 0.16) * (front ? -1 : 1)
  el.shadow.style.transform = css(M.copy(V).multiply(S.set(w / 100, 0, 0, -w / 2 + 0.02, 0, -1 / 200, 0, 0.46, 0, 0, 1, d, 0, 0, 0, 1)))
}
