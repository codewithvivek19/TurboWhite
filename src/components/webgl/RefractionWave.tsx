import { useEffect, useRef } from 'react'

/**
 * The page ends the way it starts: in light — this time a real light. A hot
 * source sits just below the horizon behind the wordmark, like a sun about to
 * rise. What you see is what that light would do:
 *  - a thin, nearly straight horizon line where the light grazes a glass edge
 *    (brightest under the source, falling off with distance, never neon)
 *  - an anisotropic bloom and a soft atmospheric glow above it (inverse-square-ish)
 *  - refracted caustics rippling up through the haze, fading with height
 *  - a dim, blurred reflection below the edge, faint chromatic fringing
 * All in linear light, then ACES tone-mapped, dithered against banding.
 * Raw WebGL on one triangle; only renders on screen; a still under reduced motion.
 */

const VERT = `attribute vec2 p; void main(){ gl_Position = vec4(p, 0.0, 1.0); }`

const FRAG = `
precision highp float;
uniform vec2 uRes;
uniform float uT;
uniform vec2 uMouse; // x: 0..1, -1 when away

float hash(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float noise(vec2 p){
  vec2 i = floor(p), f = fract(p);
  vec2 u = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash(i), hash(i + vec2(1, 0)), u.x), mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), u.x), u.y);
}
float fbm(vec2 p){ float v = 0.0, a = 0.5; for (int i = 0; i < 5; i++){ v += a * noise(p); p *= 2.03; a *= 0.5; } return v; }

// caustic network: bright where the gradient of a warped field folds
float caustic(vec2 p, float t){
  vec2 q = p + vec2(fbm(p * 1.3 + t * 0.07), fbm(p * 1.3 - t * 0.05)) * 1.6;
  float f = fbm(q * 2.2 + vec2(0.0, -t * 0.12));
  return pow(1.0 - abs(f * 2.0 - 1.0), 16.0);
}

vec3 aces(vec3 x){ return clamp((x * (2.51 * x + 0.03)) / (x * (2.43 * x + 0.59) + 0.14), 0.0, 1.0); }

void main(){
  vec2 frag = gl_FragCoord.xy;
  float asp = uRes.x / uRes.y;
  vec2 uv = frag / uRes;
  vec2 p = vec2(uv.x * asp, uv.y);
  float t = uT;

  // the light source drifts slowly; the pointer pulls it a little
  float sx = 0.5 + 0.18 * sin(t * 0.09) + 0.05 * sin(t * 0.23);
  if (uMouse.x >= 0.0) sx = mix(sx, uMouse.x, 0.35);
  float hy = 0.34; // horizon height
  // the glass edge is not perfectly straight: a long, slow undulation of a few px
  float edge = hy + 0.006 * sin(uv.x * 7.0 + t * 0.35) + 0.003 * sin(uv.x * 17.0 - t * 0.5);
  float dy = uv.y - edge;
  vec2 src = vec2(sx * asp, hy - 0.04);
  float dx = (p.x - src.x);

  // spectrum of the source: hot white core → amber → ember at the edges
  vec3 hot = vec3(1.0, 0.86, 0.70), amber = vec3(1.0, 0.45, 0.16), ember = vec3(0.55, 0.11, 0.04);

  // 1. horizon line: thin, its brightness follows the source with smooth falloff
  float lateral = 1.0 / (1.0 + dx * dx * 9.0);
  float lineW = 1.4 / uRes.y + 0.0015;
  float line = exp(-pow(dy / lineW, 2.0)) * (0.25 + 2.6 * lateral);
  vec3 col = mix(amber, hot, lateral) * line;

  // chromatic fringe: blue-short / red-long offsets either side of the line
  col.r += exp(-pow((dy + 0.0035) / (lineW * 1.6), 2.0)) * 0.35 * lateral;
  col.b += exp(-pow((dy - 0.0030) / (lineW * 1.6), 2.0)) * 0.10 * lateral;

  // 2. bloom around the source: wide horizontally, tight vertically (anamorphic)
  vec2 d = vec2(dx * 0.55, (p.y - src.y) * 1.6);
  float r2 = dot(d, d);
  float bloom = 0.010 / (r2 + 0.010);
  col += amber * bloom * 0.55 * step(0.0, dy + 0.02);
  col += hot * (0.0025 / (r2 + 0.0025)) * 0.5 * step(0.0, dy);

  // 3. atmosphere above the edge: warm haze that thins with height
  float above = step(0.0, dy);
  float haze = exp(-dy * 5.0) * (0.18 + 0.6 * lateral) * above;
  col += mix(ember, amber, lateral) * haze * 0.35;

  // 4. caustics refracted up through the haze, strongest near the source
  float c = caustic(vec2(p.x * 1.6, dy * 3.0), t * 0.6);
  col += mix(amber, hot, 0.4) * c * exp(-dy * 11.0) * lateral * lateral * 0.16 * above;

  // 5. below the edge: a dim, smeared reflection of the light, then dark glass
  float below = 1.0 - above;
  float refl = exp(dy * 26.0) * (0.15 + 0.7 * lateral) * (0.7 + 0.3 * noise(vec2(p.x * 40.0, t * 0.6)));
  col += amber * refl * 0.30 * below;

  // dust motes catching the light
  vec2 mp = p * vec2(26.0, 18.0) + vec2(t * 0.15, t * 0.32);
  float mote = smoothstep(0.985, 1.0, hash(floor(mp))) * smoothstep(0.35, 0.0, length(fract(mp) - 0.5));
  col += hot * mote * lateral * exp(-dy * 3.0) * above * 0.6;

  // frame: fade sides and top so nothing ends on a hard edge
  col *= smoothstep(0.0, 0.10, uv.x) * smoothstep(1.0, 0.90, uv.x) * smoothstep(1.0, 0.72, uv.y);

  col = aces(col * 1.15);
  col = pow(col, vec3(1.0 / 2.2)); // to display
  col += (hash(frag + fract(t)) - 0.5) / 255.0 * 1.5; // dither
  gl_FragColor = vec4(col, 1.0);
}
`

export default function RefractionWave({ className = '' }: { className?: string }) {
  const ref = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const cv = ref.current!
    const gl = cv.getContext('webgl', { premultipliedAlpha: false, antialias: false, alpha: false })
    if (!gl) return
    const sh = (type: number, src: string) => {
      const s = gl.createShader(type)!
      gl.shaderSource(s, src); gl.compileShader(s)
      return s
    }
    const prog = gl.createProgram()!
    gl.attachShader(prog, sh(gl.VERTEX_SHADER, VERT))
    gl.attachShader(prog, sh(gl.FRAGMENT_SHADER, FRAG))
    gl.linkProgram(prog)
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return
    gl.useProgram(prog)
    const buf = gl.createBuffer()
    gl.bindBuffer(gl.ARRAY_BUFFER, buf)
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW)
    const loc = gl.getAttribLocation(prog, 'p')
    gl.enableVertexAttribArray(loc)
    gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0)
    const uRes = gl.getUniformLocation(prog, 'uRes')
    const uT = gl.getUniformLocation(prog, 'uT')
    const uMouse = gl.getUniformLocation(prog, 'uMouse')

    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const mouse = { x: -1, tx: -1 }
    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5)
      const w = Math.max(1, Math.round(cv.clientWidth * dpr)), h = Math.max(1, Math.round(cv.clientHeight * dpr))
      if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h; gl.viewport(0, 0, w, h) }
    }
    const draw = (t: number) => {
      resize()
      mouse.x = mouse.tx < 0 ? -1 : mouse.x < 0 ? mouse.tx : mouse.x + (mouse.tx - mouse.x) * 0.08
      gl.uniform2f(uRes, cv.width, cv.height)
      gl.uniform1f(uT, t)
      gl.uniform2f(uMouse, mouse.x, 0)
      gl.drawArrays(gl.TRIANGLES, 0, 3)
    }

    let id = 0, visible = false
    const t0 = performance.now()
    const loop = () => { draw((performance.now() - t0) / 1000); if (visible) id = requestAnimationFrame(loop) }
    const io = new IntersectionObserver(([e]) => {
      visible = e.isIntersecting
      cancelAnimationFrame(id)
      if (visible) { if (reduce) draw(6) ; else id = requestAnimationFrame(loop) }
    })
    io.observe(cv)
    const host = cv.parentElement!
    const onMove = (e: PointerEvent) => { const r = cv.getBoundingClientRect(); mouse.tx = (e.clientX - r.left) / r.width }
    const onLeave = () => { mouse.tx = -1 }
    host.addEventListener('pointermove', onMove)
    host.addEventListener('pointerleave', onLeave)
    return () => {
      io.disconnect(); cancelAnimationFrame(id)
      host.removeEventListener('pointermove', onMove)
      host.removeEventListener('pointerleave', onLeave)
      // no loseContext(): StrictMode re-runs this effect on the same canvas
    }
  }, [])

  return <canvas ref={ref} aria-hidden="true" className={`pointer-events-none block ${className}`} />
}
