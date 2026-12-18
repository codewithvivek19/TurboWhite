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
uniform vec2 uMouse;   // x: 0..1, -1 when away
uniform vec4 uLogo;    // wordmark image rect in px (gl coords): x0, yTop, width, imageHeight
uniform vec2 uClip;    // visible x-range of the wordmark box, px
uniform float uBoxB;   // bottom of the wordmark box, px (gl)
uniform float uRise;   // 0 → 1: the sun comes up as the footer arrives
uniform sampler2D uTex;

float hash(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float noise(vec2 p){
  vec2 i = floor(p), f = fract(p);
  vec2 u = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash(i), hash(i + vec2(1, 0)), u.x), mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), u.x), u.y);
}
float fbm(vec2 p){ float v = 0.0, a = 0.5; for (int i = 0; i < 5; i++){ v += a * noise(p); p *= 2.03; a *= 0.5; } return v; }
float caustic(vec2 p, float t){
  vec2 q = p + vec2(fbm(p * 1.3 + t * 0.07), fbm(p * 1.3 - t * 0.05)) * 1.6;
  float f = fbm(q * 2.2 + vec2(0.0, -t * 0.12));
  return pow(1.0 - abs(f * 2.0 - 1.0), 16.0);
}
vec3 aces(vec3 x){ return clamp((x * (2.51 * x + 0.03)) / (x * (2.43 * x + 0.59) + 0.14), 0.0, 1.0); }

// wordmark coverage at a pixel (0 outside its visible box)
float logo(vec2 q){
  if (q.x < uClip.x || q.x > uClip.y || q.y < uBoxB || uLogo.z < 1.0) return 0.0;
  vec2 uv = vec2((q.x - uLogo.x) / uLogo.z, (uLogo.y - q.y) / uLogo.w);
  if (uv.x < 0.0 || uv.x > 1.0 || uv.y < 0.0 || uv.y > 1.0) return 0.0;
  return texture2D(uTex, uv).a;
}

void main(){
  vec2 frag = gl_FragCoord.xy;
  vec2 uv = frag / uRes;
  float t = uT;
  float px = 1.0 / uRes.y;

  // the source: behind the wordmark, low, drifting; the pointer pulls it
  float sx = 0.5 + 0.16 * sin(t * 0.09) + 0.04 * sin(t * 0.23);
  if (uMouse.x >= 0.0) sx = mix(sx, uMouse.x, 0.35);
  float boxH = uLogo.y - uBoxB;
  float hyPx = uBoxB + boxH * 0.30;              // horizon: a third of the way up the letters
  float hy = hyPx / uRes.y;
  float edge = hy + 0.004 * sin(uv.x * 7.0 + t * 0.35) + 0.002 * sin(uv.x * 17.0 - t * 0.5);
  float dy = uv.y - edge;
  vec2 S = vec2(sx * uRes.x, hyPx - boxH * (0.28 - 0.22 * uRise)); // rises toward the horizon
  float dx = (frag.x - S.x) / uRes.y;
  float power = 0.35 + 0.65 * uRise;

  vec3 hot = vec3(1.0, 0.72, 0.38), amber = vec3(1.0, 0.30, 0.035), ember = vec3(0.62, 0.065, 0.02);

  // ── light behind the wordmark ──
  float lateral = 1.0 / (1.0 + dx * dx * 7.0);
  float lineW = 1.4 * px + 0.0015;
  float line = exp(-pow(dy / lineW, 2.0)) * (0.25 + 2.6 * lateral);
  vec3 back = mix(amber, hot, lateral) * line;
  back.r += exp(-pow((dy + 0.0035) / (lineW * 1.6), 2.0)) * 0.35 * lateral;
  vec2 d = vec2(dx * 0.55, (frag.y - S.y) / uRes.y * 1.5);
  float r2 = dot(d, d);
  back += amber * (0.012 / (r2 + 0.012)) * 0.6 * step(0.0, dy + 0.02);
  back += hot * (0.003 / (r2 + 0.003)) * 0.6 * step(0.0, dy);
  float above = step(0.0, dy);
  back += mix(ember, amber, lateral) * exp(-dy * 2.4) * (0.22 + 0.7 * lateral) * above * 0.42;
  // a broad, soft sky glow behind the whole wordmark so its silhouette reads top to bottom
  back += ember * exp(-dy * 2.6) * (0.16 + 0.9 * lateral * lateral) * above * 0.75;
  float c = caustic(vec2(frag.x / uRes.y * 1.6, dy * 3.0), t * 0.6);
  back += mix(amber, hot, 0.4) * c * exp(-dy * 10.0) * lateral * lateral * 0.14 * above;
  float below = 1.0 - above;
  back += amber * exp(dy * 26.0) * (0.15 + 0.7 * lateral) * (0.7 + 0.3 * noise(vec2(frag.x / uRes.y * 40.0, t * 0.6))) * 0.3 * below;

  // the letters stand in front of it: they block what's behind them
  float L = logo(frag);
  vec3 col = back * power * (1.0 - L * 0.97);

  // ── god rays: march toward the source, collecting light the letters let through ──
  vec2 toS = S - frag;
  vec2 stepv = toS / 36.0;
  vec2 q = frag;
  float acc = 0.0, w = 1.0;
  float j = hash(frag + fract(t * 7.0));           // jitter the start → no banding
  q += stepv * j;
  for (int i = 0; i < 36; i++){
    q += stepv;
    float lq = logo(q);
    // light at q: the source's glow above the horizon, unblocked
    vec2 dq = (q - S) / uRes.y;
    float g = 0.02 / (dot(dq * vec2(0.6, 1.4), dq * vec2(0.6, 1.4)) + 0.02) * step(hyPx - 2.0, q.y);
    acc += g * (1.0 - lq) * w;
    w *= 0.955;
  }
  acc /= 36.0;
  // shafts only read where the letters are near: weight by how much wordmark lies between
  float near = smoothstep(uLogo.y + boxH * 0.9, uBoxB, frag.y);
  col += mix(amber, hot, 0.2) * acc * 2.6 * power * above * (0.12 + 0.88 * near) * (1.0 - L);

  // ── rim light: letter edges that face the source catch it ──
  vec2 dirS = normalize(toS + 1e-4);
  float pw = uLogo.z / 1207.0 * 1.6 + 1.0;
  float rim = clamp(L - (logo(frag + dirS * pw) + logo(frag + dirS * pw * 2.0) + logo(frag + dirS * pw * 3.0)) / 3.0, 0.0, 1.0);
  rim = smoothstep(0.08, 0.95, rim);
  float rim2 = clamp(L - logo(frag + dirS * 7.0), 0.0, 1.0);
  float fall = 1.0 / (1.0 + dot(toS / uRes.y, toS / uRes.y) * 5.0);
  col += hot * rim * fall * 2.6 * power + amber * rim2 * fall * 0.9 * power;
  // faces: dark, with a little warm bounce from the floor so they read as material
  col += ember * L * 0.007 * (0.5 + 0.5 * lateral) * power;

  // dust in the shafts
  vec2 mp = frag / uRes.y * vec2(26.0, 18.0) + vec2(t * 0.15, t * 0.32);
  float mote = smoothstep(0.985, 1.0, hash(floor(mp))) * smoothstep(0.35, 0.0, length(fract(mp) - 0.5));
  col += hot * mote * lateral * exp(-dy * 3.0) * above * 0.5 * (1.0 - L);

  col *= smoothstep(0.0, 0.08, uv.x) * smoothstep(1.0, 0.92, uv.x) * smoothstep(1.0, 0.7, uv.y) * smoothstep(0.0, 0.12, uv.y);
  col = aces(col * 1.2);
  col = pow(col, vec3(1.0 / 2.2));
  col += (hash(frag + fract(t)) - 0.5) / 255.0 * 1.5;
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
    const uLogo = gl.getUniformLocation(prog, 'uLogo')
    const uClip = gl.getUniformLocation(prog, 'uClip')
    const uBoxB = gl.getUniformLocation(prog, 'uBoxB')
    const uRise = gl.getUniformLocation(prog, 'uRise')
    // the wordmark as a texture: the shader needs its silhouette to cast shafts and catch rim light
    const tex = gl.createTexture()
    gl.bindTexture(gl.TEXTURE_2D, tex)
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array([0, 0, 0, 0]))
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR)
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR)
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE)
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE)
    let texReady = false
    const img = new Image()
    img.onload = () => { gl.bindTexture(gl.TEXTURE_2D, tex); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, img); texReady = true }
    img.src = '/turbo-logo-light.png'
    const host = cv.parentElement!.parentElement!

    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const mouse = { x: -1, tx: -1 }
    let rise = 0
    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, window.innerWidth < 768 ? 1 : 1.5)
      const w = Math.max(1, Math.round(cv.clientWidth * dpr)), h = Math.max(1, Math.round(cv.clientHeight * dpr))
      if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h; gl.viewport(0, 0, w, h) }
    }
    const draw = (t: number) => {
      resize()
      mouse.x = mouse.tx < 0 ? -1 : mouse.x < 0 ? mouse.tx : mouse.x + (mouse.tx - mouse.x) * 0.08
      gl.uniform2f(uRes, cv.width, cv.height)
      gl.uniform1f(uT, t)
      gl.uniform2f(uMouse, mouse.x, 0)
      // where the wordmark is right now (it dashes), in canvas pixels, gl y-up
      const cr = cv.getBoundingClientRect()
      const k = cv.width / Math.max(1, cr.width)
      const main = host.querySelector<HTMLElement>('.sl-main')
      const box = main?.parentElement
      if (main && box && texReady) {
        const m = main.getBoundingClientRect(), b = box.getBoundingClientRect()
        const imgH = m.width * (394 / 1207)
        gl.uniform4f(uLogo, (m.left - cr.left) * k, (cr.bottom - m.top) * k, m.width * k, imgH * k)
        gl.uniform2f(uClip, (b.left - cr.left) * k, (b.right - cr.left) * k)
        gl.uniform1f(uBoxB, (cr.bottom - b.bottom) * k)
        // sunrise: driven by how far the wordmark has come up the screen
        const vis = 1 - (b.top - window.innerHeight * 0.35) / (window.innerHeight * 0.6)
        rise += (Math.max(0, Math.min(1, vis)) - rise) * 0.06
        gl.uniform1f(uRise, reduce ? 1 : rise)
      } else {
        gl.uniform4f(uLogo, 0, 0, 0, 1)
        gl.uniform1f(uRise, 1)
      }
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

  return (
    <div aria-hidden="true" className={`pointer-events-none ${className}`}>
      <canvas ref={ref} className="block h-full w-full" />
    </div>
  )
}
