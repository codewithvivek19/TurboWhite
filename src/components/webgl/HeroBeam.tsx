import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { useMemo, useRef, type RefObject } from 'react'
import * as THREE from 'three'
import { scrollState } from '../../lib/smooth'

/**
 * TURBO IGNITION LIGHT
 * ────────────────────
 * One physical idea: a column of light is the power that runs the platform.
 *
 *  • A needle-thin white core falls from above, wrapped in warm, fog-streaked
 *    volumetric glow with a chromatic (amber / rose) fringe.
 *  • Where it meets a surface it flares into a hyperbolic "trumpet" bell,
 *    then the energy runs along the surface's top edge to both corners and
 *    flares there.
 *  • Bright "packets" (transactions) travel down the beam every few seconds;
 *    on arrival each one ripples outward along the edge.
 *  • The air above the surface is lit as a haze box, textured with drifting
 *    streaks and a true halftone dot grid whose dot size follows the light.
 *
 * The beam lands on whichever surface is "live": first the laptop lid,
 * then the console that lifts out of it. `beamState.blend` moves the landing
 * point from one to the other, so the light follows what matters.
 */

export const beamState = {
  drop: 0, // 0 → 1  beam head travels from the top of the frame to the surface (intro)
  flash: 0, // impact flash (intro / ignition)
  power: 1, // overall intensity
  blend: 0, // 0 = land on lid edge, 1 = land on console edge
  impactT: 0.78, // where along the edge the beam lands (0 = left corner, 1 = right corner)
  cell: 3, // dither cell size for the atmosphere (CSS px)
  x: -1, // where the beam column sits on screen (viewport CSS px), for layout to keep copy clear of it
}

if (import.meta.env.DEV) (window as unknown as { __beam: typeof beamState }).__beam = beamState

const vert = /* glsl */ `
varying vec2 vUv;
void main(){ vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }
`

const frag = /* glsl */ `
precision highp float;
uniform vec2  uRes;
uniform float uDpr;
uniform float uTime;
uniform vec2  uA;        // edge left corner  (GL px, origin bottom-left)
uniform vec2  uB;        // edge right corner
uniform float uImpactT;
uniform float uPower;
uniform float uDrop;
uniform float uFlash;
uniform float uCell;     // dither cell size (CSS px)
uniform float uSrc;      // GL y of the light's source aperture (under the nav)
uniform vec2  uMouse;    // GL px of the cursor (dither detail lens)

float hash(vec2 p){ p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
float vnoise(vec2 p){
  vec2 i = floor(p), f = fract(p);
  vec2 u = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash(i), hash(i + vec2(1,0)), u.x), mix(hash(i + vec2(0,1)), hash(i + vec2(1,1)), u.x), u.y);
}
float fbm(vec2 p){ float a = 0.5, s = 0.0; for(int i=0;i<4;i++){ s += a * vnoise(p); p *= 2.03; a *= 0.5; } return s; }

// 8×8 ordered (Bayer) threshold, built recursively from 2×2
float bayer2(vec2 a){ a = floor(a); return fract(dot(a, vec2(0.5, a.y * 0.75))); }
float bayer8(vec2 a){ return bayer2(0.25 * a) * 0.0625 + bayer2(0.5 * a) * 0.25 + bayer2(a); }

const vec3 WHITE = vec3(1.00, 0.97, 0.92);
const vec3 AMBER = vec3(1.00, 0.70, 0.36);
const vec3 TURBO = vec3(1.00, 0.36, 0.11);
const vec3 EMBER = vec3(0.62, 0.09, 0.035);
const vec3 ROSE  = vec3(1.00, 0.32, 0.42);

// shared geometry for a sample point
struct G { float dx; float dy; float adx; float dE; float along; float inEdge; float L; vec2 I; };
G geom(vec2 p){
  G g;
  g.I = mix(uA, uB, uImpactT);
  g.dx = p.x - g.I.x; g.dy = p.y - g.I.y; g.adx = abs(g.dx);
  vec2 e = uB - uA; g.L = max(length(e), 1.0);
  vec2 eu = e / g.L; vec2 en = vec2(-eu.y, eu.x);
  float s = dot(p - uA, eu);
  g.dE = dot(p - uA, en);
  g.along = s - uImpactT * g.L;
  float d = uDpr;
  g.inEdge = smoothstep(-2.0 * d, 2.0 * d, s) * smoothstep(g.L + 2.0 * d, g.L - 2.0 * d, s);
  return g;
}

// ── SOFT: atmosphere. Evaluated per dither cell, then ordered-dithered ──
vec3 softLight(vec2 p){
  float d = uDpr, t = uTime, lit = uDrop;
  G g = geom(p);
  vec3 c = vec3(0.0);
  float headY = mix(uSrc, g.I.y, uDrop);
  float fromSrc = max(uSrc - p.y, 0.0);
  float below = smoothstep(uSrc + 4.0 * d, uSrc - 10.0 * d, p.y);
  if (g.dy > 0.0 && p.y >= headY) {
    float near = exp(-g.dy / (150.0 * d));
    float streak = 0.5 + 0.5 * fbm(vec2(g.dx / (5.0 * d), p.y / (260.0 * d) + t * 0.9));
    float shafts = 0.55 + 0.45 * fbm(vec2(g.dx / (11.0 * d), p.y / (520.0 * d) - t * 0.22));
    float g2 = exp(-g.adx / (30.0 * d + 0.08 * fromSrc + 120.0 * d * near));
    float g3 = exp(-g.adx / (120.0 * d + 0.22 * fromSrc));
    c += TURBO * g2 * 0.42 * streak * below;
    c += EMBER * g3 * 0.26 * shafts * below;
  }
  // the source: light pours through an aperture under the nav
  vec2 sp = vec2(g.dx, p.y - uSrc);
  c += AMBER * exp(-length(sp * vec2(0.35, 1.0)) / (60.0 * d)) * 0.55 * lit;
  // lit air: a cone widening toward the surface + air hugging the surface
  float coneW = 30.0 * d + 280.0 * d * exp(-max(g.dy, 0.0) / (240.0 * d));
  float cone = exp(-g.adx / coneW) * step(0.0, g.dy) * (0.3 + 0.7 * exp(-max(g.dy, 0.0) / (520.0 * d))) * below;
  float hug2 = exp(-max(g.dE, 0.0) / (80.0 * d)) * step(0.0, g.dE) * g.inEdge * exp(-abs(g.along) / (0.6 * g.L));
  float fog = fbm(vec2(p.x / (14.0 * d), p.y / (300.0 * d) + t * 0.2));
  c += mix(EMBER, TURBO, 0.6) * (cone * 0.6 + hug2 * 0.45) * (0.12 + 0.3 * fog) * lit;
  // bloom around the impact + corner glows + lens halo
  float rI = length(vec2(g.dx * 0.6, g.dy * (g.dy > 0.0 ? 1.0 : 3.0)));
  c += AMBER * exp(-rI / (95.0 * d)) * 0.5 * lit;
  c += TURBO * exp(-length(vec2(g.dx * 0.7, g.dy)) / (360.0 * d)) * 0.06 * lit;
  for (int k = 0; k < 2; k++) {
    vec2 C = k == 0 ? uA : uB;
    float w = k == 0 ? (1.0 - uImpactT) : uImpactT;
    c += AMBER * exp(-length(p - C) / (60.0 * d)) * (0.15 + 0.35 * w) * lit;
  }
  // dust motes — single dither cells drifting through the light (Aria's birds, in embers)
  for (int i = 0; i < 2; i++) {
    float fi = float(i);
    float sc = (40.0 + fi * 34.0) * d;
    vec2 drift = vec2(sin(t * 0.13 + fi * 2.1) * 18.0, -t * (6.0 + fi * 5.0)) * d;
    vec2 q = (p + drift) / sc;
    vec2 id = floor(q); vec2 f = fract(q) - 0.5;
    float h = hash(id + fi * 31.7);
    vec2 o = (vec2(hash(id + 5.3), hash(id + 8.9)) - 0.5) * 0.7;
    float m = step(length(f - o), 0.028 + 0.012 * fi) * step(0.86, h);
    c += mix(AMBER, WHITE, h) * m * clamp(cone * 1.6 + hug2, 0.0, 1.0) * (0.9 - fi * 0.3) * lit;
  }
  // ignition flash (big, soft)
  c += AMBER * exp(-length(p - g.I) / (220.0 * d)) * uFlash * 1.2;
  // the atmosphere lives in the air: above the lit surface, or beside it — never over the screen
  float s = g.along + uImpactT * g.L;
  float beside = 1.0 - smoothstep(-30.0 * d, 0.0, s) * smoothstep(g.L + 30.0 * d, g.L, s);
  float above = smoothstep(-3.0 * d, 8.0 * d, g.dE);
  return c * max(above, beside) * 0.85;
}

// ── SHARP: physical light. Evaluated per pixel ──
vec3 sharpLight(vec2 p){
  float d = uDpr, t = uTime, lit = uDrop;
  G g = geom(p);
  vec3 c = vec3(0.0);
  float headY = mix(uSrc, g.I.y, uDrop);
  float fromSrc = max(uSrc - p.y, 0.0);
  float below = smoothstep(uSrc + 2.0 * d, uSrc - 8.0 * d, p.y);
  // aperture flare where the light enters, under the nav
  vec2 sp = vec2(g.dx, p.y - uSrc);
  c += (WHITE * exp(-length(sp * vec2(0.45, 1.0)) / (14.0 * d)) * 0.9
      + AMBER * exp(-abs(sp.y) / (1.4 * d)) * exp(-g.adx / (110.0 * d)) * 0.45) * lit;
  if (g.dy > 0.0 && p.y >= headY - 1.0) {
    float near  = exp(-g.dy / (150.0 * d));
    float flick = 0.93 + 0.07 * vnoise(vec2(t * 11.0, 3.0));
    float wBell = d * (1.6 + 0.0035 * fromSrc + 58.0 / (1.0 + g.dy / (11.0 * d)));   // widens as it travels, trumpet bell at the surface
    float core  = exp(-pow(g.adx / wBell, 2.2) * 2.6);
    float sh = 1.4 * d * (1.0 + 3.0 * near);                             // chromatic split
    float coreL = exp(-pow(abs(g.dx + sh) / wBell, 2.2) * 2.6);
    float coreR = exp(-pow(abs(g.dx - sh) / wBell, 2.2) * 2.6);
    float streak = 0.55 + 0.45 * fbm(vec2(g.dx / (2.6 * d), p.y / (240.0 * d) + t * 0.9));
    float g1 = exp(-g.adx / (4.0 * d + 24.0 * d * near));
    float head = exp(-max(p.y - headY, 0.0) / (40.0 * d)) * (1.0 - smoothstep(0.96, 1.0, uDrop));
    c += WHITE * core * 1.5 * flick * below;
    c += AMBER * (coreL - core * 0.6) * 0.55 * below;
    c += ROSE  * (coreR - core * 0.6) * 0.35 * below;
    c += AMBER * g1 * 0.75 * streak * flick * below;
    c += WHITE * head * exp(-g.adx / (10.0 * d)) * 1.5;
  }
  // packets: transactions falling down the beam, rippling along the edge on arrival
  if (uDrop > 0.99) {
    for (int k = 0; k < 3; k++) {
      float ph = fract(t / 3.1 + float(k) / 3.0);
      if (ph < 0.42) {
        float u = ph / 0.42;
        float yP = mix(uRes.y + 60.0 * d, g.I.y, u * u);
        float dyp = p.y - yP;
        float bead = exp(-(dyp * dyp) / pow(16.0 * d, 2.0)) * exp(-g.adx / (3.0 * d + 6.0 * d * u));
        float tail = (dyp > 0.0 ? exp(-dyp / (150.0 * d)) : 0.0) * exp(-g.adx / (2.0 * d));
        c += WHITE * (bead * 1.4 + tail * 0.5) * step(0.0, g.dy + 6.0 * d);
      } else {
        float r = (ph - 0.42) / 0.58;
        float R = r * g.L * 0.95;
        float fade = pow(1.0 - r, 1.6);
        float ring = exp(-pow(abs(g.along) - R, 2.0) / pow(20.0 * d + 40.0 * d * r, 2.0));
        float onEdge = exp(-(g.dE * g.dE) / pow(2.2 * d, 2.0));
        c += WHITE * ring * onEdge * fade * 1.3 * g.inEdge;
        c += WHITE * exp(-length(p - g.I) / (26.0 * d)) * pow(1.0 - r, 4.0) * 0.9 * step(-2.0 * d, g.dy);
      }
    }
  }
  // energy running along the surface edge
  float span = exp(-abs(g.along) / (0.42 * g.L + 1.0));
  float line = exp(-(g.dE * g.dE) / pow(1.1 * d, 2.0)) * g.inEdge * (0.38 + 0.62 * span);
  float hugH = 6.0 * d + 26.0 * d * exp(-abs(g.along) / (90.0 * d));
  float hug  = exp(-max(g.dE, 0.0) / hugH) * step(-0.5 * d, g.dE) * g.inEdge * span;
  c += WHITE * line * 1.35 * lit;
  c += AMBER * hug * 0.45 * lit;
  // corner flares with star streaks
  for (int k = 0; k < 2; k++) {
    vec2 C = k == 0 ? uA : uB;
    float w = k == 0 ? (1.0 - uImpactT) : uImpactT;
    float wt = 0.35 + 0.9 * w;
    vec2 q = p - C;
    c += (WHITE * exp(-length(q) / (12.0 * d)) * 0.9
        + AMBER * exp(-abs(q.y) / (1.1 * d)) * exp(-abs(q.x) / (70.0 * d)) * 0.55
        + ROSE  * exp(-abs(q.x) / (1.0 * d)) * exp(-abs(q.y) / (34.0 * d)) * 0.25) * wt * lit;
  }
  // impact core + thin anamorphic streak
  float rI = length(vec2(g.dx * 0.6, g.dy * (g.dy > 0.0 ? 1.0 : 3.0)));
  c += WHITE * exp(-rI / (22.0 * d)) * 0.9 * lit;
  c += mix(AMBER, ROSE, 0.25) * exp(-abs(g.dy) / (1.2 * d)) * exp(-g.adx / (240.0 * d)) * 0.16 * lit;
  // embers kicked up at the impact
  for (int i = 0; i < 2; i++) {
    float fi = float(i);
    float sc = (20.0 + fi * 14.0) * d;
    vec2 q = vec2(p.x + sin(p.y / (80.0 * d) + fi + t * 0.9) * 7.0 * d, p.y - t * (26.0 + fi * 16.0) * d) / sc;
    vec2 id = floor(q); vec2 f = fract(q) - 0.5;
    float h = hash(id + fi * 17.0);
    vec2 o = vec2(hash(id + 3.7), hash(id + 9.1)) - 0.5;
    float pt = smoothstep(0.07, 0.0, length(f - o * 0.6)) * step(0.92, h);
    float zone = exp(-g.adx / (60.0 * d + max(g.dy, 0.0) * 0.4)) * exp(-max(g.dy, 0.0) / (220.0 * d)) * step(-2.0 * d, g.dy);
    c += mix(AMBER, WHITE, h) * pt * zone * (0.55 + 0.45 * sin(t * 5.0 + h * 40.0)) * lit;
  }
  // ignition flash (tight)
  c += WHITE * exp(-length(p - g.I) / (120.0 * d)) * uFlash * 1.3;
  c += AMBER * exp(-abs(g.dE) / (2.0 * d)) * exp(-abs(g.along) / (g.L * 0.8)) * uFlash * 1.1;
  return c;
}

void main(){
  if (length(uB - uA) < 4.0) { gl_FragColor = vec4(0.0); return; }   // no surface yet
  vec2 fc = gl_FragCoord.xy;
  float d = uDpr;
  vec2 I = mix(uA, uB, uImpactT);
  // detail lens: finer dither (and more of it) under the cursor and near the impact
  float lens = exp(-length(fc - uMouse) / (150.0 * d));
  float nearI = exp(-length(fc - I) / (260.0 * d));
  float detail = clamp(lens * 1.25 + nearI * 0.45, 0.0, 1.0);
  float base = max(uCell * d, 1.0);
  float cell = detail > 0.62 ? max(floor(base * 0.5), 1.0) : detail > 0.3 ? max(floor(base * 0.75), 1.0) : floor(base * 1.34);
  vec2 cid = floor(fc / cell);
  vec2 pc = (cid + 0.5) * cell;

  // density field: the dither breathes — denser patches drift through the air
  float density = 0.45 + 1.05 * fbm(pc / (420.0 * d) + vec2(uTime * 0.02, -uTime * 0.015));
  vec3 soft = softLight(pc) * uPower * density * (1.0 + 0.7 * lens);
  float lum = max(soft.r, max(soft.g, soft.b));
  float levels = mix(4.0, 9.0, detail);
  float q = floor(clamp(lum, 0.0, 1.2) * levels + bayer8(cid)) / levels;
  vec3 softD = lum > 0.002 ? soft / lum * q : vec3(0.0);

  vec3 col = sharpLight(fc) * uPower + softD;
  col = 1.0 - exp(-col * 1.3);                                  // filmic roll-off
  col += (hash(fc + fract(uTime) * 91.0) - 0.5) * (2.0 / 255.0);
  col = max(col, 0.0);
  float a = clamp(max(col.r, max(col.g, col.b)), 0.0, 1.0);
  gl_FragColor = vec4(col, a);
}
`

type Corners = { left: RefObject<HTMLElement>; right: RefObject<HTMLElement> }

function Beam({ from, to }: { from: Corners; to: Corners }) {
  const mat = useRef<THREE.ShaderMaterial>(null!)
  const { gl, size } = useThree()
  const uniforms = useMemo(
    () => ({
      uRes: { value: new THREE.Vector2() },
      uDpr: { value: 1 },
      uTime: { value: 0 },
      uA: { value: new THREE.Vector2(-9999, -9999) },
      uB: { value: new THREE.Vector2(-9999, -9999) },
      uImpactT: { value: 0.66 },
      uPower: { value: 1 },
      uDrop: { value: 0 },
      uFlash: { value: 0 },
      uCell: { value: 3 },
      uSrc: { value: 0 },
      uMouse: { value: new THREE.Vector2(-9999, -9999) },
    }),
    [],
  )
  const pt = (el: HTMLElement | null, cr: DOMRect, dpr: number) => {
    if (!el) return null
    const r = el.getBoundingClientRect()
    return new THREE.Vector2((r.left - cr.left) * dpr, (cr.bottom - r.top) * dpr)
  }
  useFrame((_, dt) => {
    const u = mat.current.uniforms
    const dpr = gl.getPixelRatio()
    const cr = gl.domElement.getBoundingClientRect()
    u.uTime.value += Math.min(dt, 0.05)
    u.uDpr.value = dpr
    u.uRes.value.set(size.width * dpr, size.height * dpr)
    const a1 = pt(to.left.current, cr, dpr), b1 = pt(to.right.current, cr, dpr)
    const a0 = pt(from.left.current, cr, dpr) ?? a1, b0 = pt(from.right.current, cr, dpr) ?? b1
    if (a0 && b0 && a1 && b1) {
      const k = beamState.blend
      u.uA.value.copy(a0).lerp(a1, k)
      u.uB.value.copy(b0).lerp(b1, k)
      beamState.x = (u.uA.value.x + (u.uB.value.x - u.uA.value.x) * beamState.impactT) / dpr + cr.left
    }
    u.uImpactT.value = beamState.impactT
    u.uPower.value = beamState.power
    u.uDrop.value = beamState.drop
    u.uFlash.value = beamState.flash
    u.uCell.value = beamState.cell
    // the light enters through the nav: source sits just under the nav pill
    const nav = document.querySelector('header nav') as HTMLElement | null
    const nb = nav ? nav.getBoundingClientRect().bottom : 70
    u.uSrc.value = (cr.bottom - Math.max(nb - 6, 0)) * dpr
    const mx = ((scrollState.mouseX + 1) / 2) * size.width * dpr
    const my = ((scrollState.mouseY + 1) / 2) * size.height * dpr
    u.uMouse.value.x += (mx - u.uMouse.value.x) * 0.18
    u.uMouse.value.y += (my - u.uMouse.value.y) * 0.18
  })
  return (
    <mesh frustumCulled={false}>
      <planeGeometry args={[2, 2]} />
      <shaderMaterial
        ref={mat}
        vertexShader={vert}
        fragmentShader={frag}
        uniforms={uniforms}
        transparent
        depthWrite={false}
        blending={THREE.CustomBlending}
        blendSrc={THREE.OneFactor}
        blendDst={THREE.OneMinusSrcAlphaFactor}
      />
    </mesh>
  )
}

export default function HeroBeam({ from, to }: { from: Corners; to: Corners }) {
  return (
    <Canvas
      className="!absolute inset-0"
      dpr={[1, 1.75]}
      gl={{ alpha: true, antialias: false, premultipliedAlpha: true }}
      orthographic
      camera={{ position: [0, 0, 1] }}
      style={{ pointerEvents: 'none' }}
    >
      <Beam from={from} to={to} />
    </Canvas>
  )
}
