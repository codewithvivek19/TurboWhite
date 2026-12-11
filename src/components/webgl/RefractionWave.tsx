import { useEffect, useRef } from 'react'

/**
 * The page ends the way it starts: in light. A slow wave of light rolls along the
 * bottom of the footer and splits like it passed through glass — each colour band
 * bends a little differently, so the crest fringes amber → white → ember.
 * Raw WebGL on one full-screen triangle; renders only while on screen; a single
 * still frame under reduced motion.
 */

const VERT = `attribute vec2 p; void main(){ gl_Position = vec4(p, 0.0, 1.0); }`

const FRAG = `
precision highp float;
uniform vec2 uRes;
uniform float uT;
uniform vec2 uMouse; // 0..1, -1 when away

// the wave's height at x for one wavelength band; k shifts the refraction per band
float crest(float x, float t, float k){
  float y = 0.42
    + 0.11 * sin(x * 2.3 + t * 0.55 + k * 0.9)
    + 0.05 * sin(x * 5.1 - t * 0.8 + k * 1.7)
    + 0.022 * sin(x * 11.0 + t * 1.3 - k * 2.3);
  return y;
}

float band(vec2 uv, float t, float k, float mx){
  float y = crest(uv.x * 3.0, t, k);
  // the pointer lifts the wave like a lens passing over it
  y += 0.07 * exp(-pow((uv.x - mx) * 5.0, 2.0)) * step(0.0, mx);
  float d = uv.y - y;
  float core = exp(-pow(d * 70.0, 2.0));                  // the bright filament
  float glow = exp(-abs(d) * 9.0) * 0.35;                 // its bloom
  float sheet = smoothstep(0.0, -0.5, d) * 0.10;          // light spilling below the crest
  return core + glow + sheet;
}

void main(){
  vec2 uv = gl_FragCoord.xy / uRes;
  float t = uT;
  float mx = uMouse.x;
  // three bands bent by slightly different amounts = dispersion
  float r = band(uv, t, 0.00, mx);
  float g = band(uv + vec2(0.0, 0.006), t, 0.06, mx);
  float b = band(uv + vec2(0.0, 0.013), t, 0.13, mx);
  vec3 c = vec3(1.0, 0.36, 0.12) * r * 1.1
         + vec3(1.0, 0.78, 0.55) * g * 0.75
         + vec3(0.55, 0.12, 0.08) * b * 0.9;
  // a travelling highlight along the crest
  float run = exp(-pow(fract(uv.x * 0.5 - t * 0.06) - 0.5, 2.0) * 40.0);
  c += vec3(1.0, 0.85, 0.7) * r * run * 0.8;
  // fade the edges so it never shows a hard frame
  float fx = smoothstep(0.0, 0.12, uv.x) * smoothstep(1.0, 0.88, uv.x);
  float fy = smoothstep(1.0, 0.7, uv.y);
  c *= fx * fy;
  // film grain to keep the gradient from banding
  float n = fract(sin(dot(gl_FragCoord.xy, vec2(12.9898, 78.233))) * 43758.5453);
  c += (n - 0.5) * 0.012;
  gl_FragColor = vec4(c, 1.0);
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
