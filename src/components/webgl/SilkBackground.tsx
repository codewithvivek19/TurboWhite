import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { useMemo, useRef } from 'react'
import * as THREE from 'three'
import { scrollState } from '../../lib/smooth'

/**
 * Full-viewport fixed WebGL layer: glossy molten-silk folds (inspired by the
 * red ribbon reference). Scroll drives fold phase, twist, zoom and intensity;
 * the pointer bends the light.
 */
const vert = /* glsl */ `
varying vec2 vUv;
void main(){ vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }
`

const frag = /* glsl */ `
precision highp float;
varying vec2 vUv;
uniform float uTime;
uniform float uScroll;
uniform float uVel;
uniform vec2  uMouse;
uniform vec2  uRes;
uniform float uIntensity;

// silk height field: layered, domain-warped sine folds
float silk(vec2 p, float t){
  float s = uScroll;
  p *= 1.0 + s * 0.6;
  p = mat2(cos(0.5 + s*1.6), -sin(0.5 + s*1.6), sin(0.5 + s*1.6), cos(0.5 + s*1.6)) * p;
  p.x += 0.6 * sin(p.y * 0.7 + t * 0.12 + s * 6.0);
  p.y += 0.3 * sin(p.x * 0.5 - t * 0.09);
  // long sweeping ribbons (low frequency, one dominant direction)
  float h  = sin(p.x * 1.25 + sin(p.y * 0.55 + t * 0.11) * 2.2 + t * 0.07);
  h += 0.35 * sin(p.x * 2.3 - p.y * 0.9 + t * 0.13 + s * 3.0);
  return h;
}

vec3 ramp(float x){
  // void → ember → crimson → turbo → amber highlight
  vec3 c0 = vec3(0.012, 0.006, 0.006);
  vec3 c1 = vec3(0.16, 0.025, 0.018);
  vec3 c2 = vec3(0.50, 0.06, 0.03);
  vec3 c3 = vec3(0.98, 0.30, 0.10);
  vec3 c4 = vec3(1.00, 0.80, 0.52);
  vec3 c = mix(c0, c1, smoothstep(0.0, 0.25, x));
  c = mix(c, c2, smoothstep(0.22, 0.55, x));
  c = mix(c, c3, smoothstep(0.55, 0.85, x));
  c = mix(c, c4, smoothstep(0.88, 1.0, x));
  return c;
}

float hash(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float bayer2(vec2 a){ a = floor(a); return fract(dot(a, vec2(0.5, a.y * 0.75))); }
float bayer8(vec2 a){ return bayer2(0.25 * a) * 0.0625 + bayer2(0.5 * a) * 0.25 + bayer2(a); }
uniform float uCell;

vec3 silkAt(vec2 uv){
  vec2 p = (uv - 0.5) * vec2(uRes.x / uRes.y, 1.0) * 2.4;
  p += vec2(0.55, 0.15);
  float t = uTime + uScroll * 8.0;

  float e = 0.004;
  float h  = silk(p, t);
  float hx = silk(p + vec2(e, 0.0), t);
  float hy = silk(p + vec2(0.0, e), t);
  vec3 n = normalize(vec3(-(hx - h) / e, -(hy - h) / e, 1.6));

  vec3 L = normalize(vec3(0.35 + uMouse.x * 0.6, 0.65 + uMouse.y * 0.4, 0.9));
  vec3 V = vec3(0.0, 0.0, 1.0);
  vec3 H = normalize(L + V);
  float diff = clamp(dot(n, L), 0.0, 1.0);
  float spec = pow(clamp(dot(n, H), 0.0, 1.0), 48.0);
  float sheen = pow(1.0 - clamp(dot(n, V), 0.0, 1.0), 2.0);

  // dark crevices between folds
  float fold = smoothstep(-0.9, 1.3, h);
  float tone = diff * 1.05 * fold + sheen * 0.22 * fold + spec * 0.85;

  // layered ribbon sheets: each sheet has a crisp lit lip and a contact
  // shadow where it tucks under the next one (the reference's stacked folds)
  float q = p.x * 0.55 + p.y + 0.45 * h + uScroll * 1.5;
  float band = fract(q * 1.15);
  float sheet = smoothstep(0.0, 0.05, band) * (1.0 - 0.8 * smoothstep(0.5, 1.0, band));
  float lip = exp(-band * 28.0) * 0.9;
  tone = tone * mix(0.25, 1.15, sheet) + lip * (0.4 + diff * 0.6);
  tone = pow(clamp(tone, 0.0, 1.0), 1.35);

  vec3 col = ramp(tone);
  col += vec3(1.0, 0.6, 0.32) * (spec * 0.45 + lip * 0.25);

  // composition: owns the top-right two-thirds, fades to void bottom-left
  float vign = smoothstep(1.4, 0.05, length((uv - vec2(0.74, 0.66)) * vec2(0.95, 1.1)));
  col *= mix(0.03, 1.0, vign) * uIntensity;

  // velocity streak glow
  col += vec3(0.9, 0.25, 0.08) * clamp(abs(uVel) * 0.004, 0.0, 0.12) * vign;

  return col;
}

// Aria-style ordered dither: the silk is sampled per cell and quantised
// through an 8x8 Bayer matrix into a 6-step ember ramp.
void main(){
  // cursor lens: finer, brighter dither where you look; coarse and calm elsewhere
  vec2 mpx = (uMouse * 0.5 + 0.5) * uRes;
  float lens = exp(-length(gl_FragCoord.xy - mpx) / (uCell * 34.0));
  // the dither breathes: denser bands drift across the field
  float breath = 0.75 + 0.5 * sin(gl_FragCoord.x / (uCell * 60.0) + gl_FragCoord.y / (uCell * 90.0) + uTime * 0.25);
  float cell = lens > 0.45 ? max(floor(uCell * 0.5), 1.0) : uCell;
  vec2 cid = floor(gl_FragCoord.xy / cell);
  vec2 uvc = (cid + 0.5) * cell / uRes;
  vec3 c = silkAt(uvc) * breath * (1.0 + 1.6 * lens);
  float lum = max(c.r, max(c.g, c.b));
  float levels = mix(6.0, 10.0, lens);
  float q = floor(clamp(lum, 0.0, 1.0) * levels + bayer8(cid)) / levels;
  vec3 col = lum > 0.003 ? c / lum * q : vec3(0.0);
  col += vec3(0.010, 0.005, 0.004);                 // lifted black (warm void)
  gl_FragColor = vec4(col, 1.0);
}
`

function SilkPlane() {
  const mat = useRef<THREE.ShaderMaterial>(null!)
  const { size, gl } = useThree()
  const uniforms = useMemo(
    () => ({
      uTime: { value: 0 },
      uScroll: { value: 0 },
      uVel: { value: 0 },
      uMouse: { value: new THREE.Vector2() },
      uRes: { value: new THREE.Vector2(1, 1) },
      uIntensity: { value: 1 },
      uCell: { value: 4 },
    }),
    [],
  )
  useFrame((_, dt) => {
    const u = mat.current.uniforms
    u.uTime.value += Math.min(dt, 0.05)
    u.uScroll.value += (scrollState.progress - u.uScroll.value) * 0.06
    u.uVel.value += (scrollState.velocity - u.uVel.value) * 0.1
    u.uMouse.value.x += (scrollState.mouseX - u.uMouse.value.x) * 0.04
    u.uMouse.value.y += (scrollState.mouseY - u.uMouse.value.y) * 0.04
    const dpr = gl.getPixelRatio()
    u.uRes.value.set(size.width * dpr, size.height * dpr)
    u.uCell.value = 4 * dpr
    // dim the silk in the middle of the page so content leads, bloom it back at the end
    const p = scrollState.progress
    const target = p < 0.09 ? 0.14 : p > 0.9 ? 0.18 : 0.07
    u.uIntensity.value += (target - u.uIntensity.value) * 0.05
  })
  return (
    <mesh frustumCulled={false}>
      <planeGeometry args={[2, 2]} />
      <shaderMaterial ref={mat} vertexShader={vert} fragmentShader={frag} uniforms={uniforms} depthWrite={false} />
    </mesh>
  )
}

export default function SilkBackground() {
  return (
    <div className="pointer-events-none fixed inset-0 -z-10" aria-hidden="true">
      <Canvas dpr={[1, 1.5]} gl={{ antialias: false, powerPreference: 'high-performance' }} orthographic camera={{ position: [0, 0, 1] }}>
        <SilkPlane />
      </Canvas>
    </div>
  )
}
