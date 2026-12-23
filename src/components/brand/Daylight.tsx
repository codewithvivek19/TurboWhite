import { useEffect, useRef } from 'react'
import { useLocation } from 'react-router-dom'
import { BAYER, fitCells, rgb } from './dither'
import { program } from './shellShader'

/**
 * One day, from the top of a page to the bottom. A single lamp rakes across a huge, shallow Turbo shell behind
 * everything: low and cool in the morning, swinging over as you scroll, gold as a night section comes near. Sections
 * marked data-sky="night" own a stretch of the dark; the page runs into and out of it through the amber of the ladder.
 * Same grid, same threshold as every other dithered thing on the site.
 */
const FRAG = `
precision highp float;
uniform vec2 uRes; uniform float uCell; uniform float uTime; uniform float uScroll; uniform float uDay;
uniform vec4 uNight[3]; uniform vec3 uPtr; uniform vec3 uT[9]; uniform vec3 uG[3];
${BAYER}
const float TAU=6.2831853;
void main(){
  vec2 id=vec2(gl_FragCoord.x,uRes.y-gl_FragCoord.y), P=id*uCell; float vw=uRes.x*uCell, vh=uRes.y*uCell;
  float th=bayer(id);
  /* the great shell: it slides at a third of the page's speed and turns as the day goes by */
  float k=max(vw,vh)*.62;
  vec2 q=(P-vec2(vw*(.86-.62*uDay),vh*.42))/k;
  q.y+=.16*sin(uDay*9.);
  q+=.03*vec2(sin(q.y*2.6+uTime*.05),cos(q.x*2.2-uTime*.04));
  float r=length(q)+1e-4, g=log(1.75), f=fract(log(r)/g-atan(-q.y,q.x)/TAU-uDay*1.6-uTime*.004), n=f*2.-1.;
  float swing=mix(2.5,.5,uDay)+.35*sin(uDay*7.);                  /* where the lamp stands */
  vec2 L=vec2(cos(swing),-sin(swing)*.8);
  float tube=n*abs(n)*dot(q/r,L)*smoothstep(0.,.1,f)*smoothstep(1.,.88,f)*smoothstep(.05,.3,r);
  float drift=fbm(vec2(P.x*.7+P.y*.35,P.y-P.x*.25+uScroll*.22)/vec2(520.,210.)+vec2(uTime*.012,0.))-.47;
  vec2 lamp=vec2(vw*(.5+.46*cos(swing)),vh*(.5-.42*sin(swing)));
  float pool=exp(-dot((P-lamp)/vec2(vw*.42,vh*.5),(P-lamp)/vec2(vw*.42,vh*.5)));
  vec2 pp=(P-uPtr.xy)/210.; float hand=uPtr.z*exp(-dot(pp,pp));

  /* how dark: inside a night, with the shell's own curves bending the line where it starts */
  float dark=0.;
  for(int i=0;i<3;i++){ vec4 z=uNight[i]; if(z.y<=z.x) continue;
    float y=P.y+tube*110.+drift*200.;
    float d=smoothstep(z.x,z.y,y)*(1.-smoothstep(z.z,z.w,y)); dark=max(dark,d); }
  /* by day the shell is a watermark on the empty side of the page; the words stand on plain cream */
  float side=smoothstep(.62,1.,P.x/vw)*step(700.,vw);
  float day=7.+clamp(1.-side*(.1+max(0.,-tube*1.5-drift*.8))+side*max(0.,tube*1.1+pool*.2-.2),0.,1.999);
  float night=clamp(tube*.7+drift*.7+pool*.5-.12+hand*.8,0.,1.3);
  float lv=mix(day,night,dark);
  float i=floor(lv)+step(th,fract(lv));
  vec3 c=uT[0]; c=i<.5?uT[0]:i<1.5?uT[1]:i<2.5?uT[2]:i<3.5?uT[3]:i<4.5?uT[4]:i<5.5?uT[5]:i<6.5?uT[6]:i<7.5?uG[0]:i<8.5?uG[1]:uG[2];
  gl_FragColor=vec4(c,1.);
}`
/* night up to first light; the last three rungs are the page itself and change with the hour */
const TONES = ['#16100e', '#26130f', '#4a1812', '#8f2410', '#d8430c', '#f7862a', '#ffc078', '#f0e6dd', '#faf7f2', '#fffcf8']
const MORNING = ['#f1e9df', '#faf7f2', '#fffefc'], EVENING = ['#f7e0c4', '#faf5ec', '#fffaf2']

export default function Daylight() {
  const ref = useRef<HTMLCanvasElement>(null), { pathname } = useLocation()
  useEffect(() => {
    const c = ref.current!, gl = c.getContext('webgl', { alpha: false, antialias: false })
    const pr = gl && program(gl, FRAG)
    if (!gl || !pr) { document.documentElement.classList.add('no-gl'); return }
    const u = (n: string) => gl.getUniformLocation(pr, n), calm = matchMedia('(prefers-reduced-motion: reduce)').matches
    const U = { res: u('uRes'), cell: u('uCell'), time: u('uTime'), scroll: u('uScroll'), day: u('uDay'), night: u('uNight'), ptr: u('uPtr'), t: u('uT'), g: u('uG') }
    gl.uniform3fv(U.t, TONES.slice(0, 9).flatMap(rgb))
    const A = MORNING.map(rgb), B = EVENING.map(rgb)
    let cell = 3, zones: number[][] = [], max = 1, raf = 0, last = 0, seen = -1, warm = 0
    const ptr = { x: 0, y: 0, k: 0, tx: 0, ty: 0, tk: 0 }
    /* where the nights are, in page pixels: dusk start, full dark, first light, morning */
    const measure = () => {
      max = Math.max(1, document.documentElement.scrollHeight - innerHeight)
      zones = [...document.querySelectorAll<HTMLElement>('[data-sky="night"]')].slice(0, 3).map((e) => {
        const r = e.getBoundingClientRect(), t = r.top + scrollY, s = getComputedStyle(e), a = parseFloat(s.getPropertyValue('--dusk')) || 0, b = parseFloat(s.getPropertyValue('--dawn')) || 0
        return [t, t + Math.max(a, 1), b ? r.bottom + scrollY - b : 1e7, b ? r.bottom + scrollY : 1e7 + 1]
      })
    }
    const size = () => { cell = fitCells(c, innerWidth, window.innerHeight); gl.viewport(0, 0, c.width, c.height); measure(); seen = -1 }
    const draw = (now: number) => {
      const y = scrollY, d = y / max
      /* the light warms over the two screens before a night and cools again after it */
      let near = 0
      for (const z of zones) { const mid = y + innerHeight * 0.5, off = mid < z[0] ? z[0] - mid : mid > z[3] ? mid - z[3] : 0; near = Math.max(near, 1 - off / (innerHeight * 1.5)) }
      warm += (Math.max(0, near) - warm) * (seen < 0 || calm ? 1 : 0.08)
      gl.uniform2f(U.res, c.width, c.height); gl.uniform1f(U.cell, cell); gl.uniform1f(U.time, calm ? 20 : now / 1000)
      gl.uniform1f(U.scroll, y); gl.uniform1f(U.day, d)
      gl.uniform4fv(U.night, [0, 1, 2].flatMap((i) => (zones[i] ?? [0, 0, 0, 0]).map((v) => v - (zones[i] ? y : 0))))
      gl.uniform3f(U.ptr, ptr.x, ptr.y, ptr.k)
      gl.uniform3fv(U.g, A.flatMap((a, i) => a.map((v, n) => v + (B[i][n] - v) * warm)))
      gl.drawArrays(gl.TRIANGLES, 0, 3); seen = y
    }
    const tick = (now: number) => {
      raf = requestAnimationFrame(tick)
      ptr.x += (ptr.tx - ptr.x) * 0.12; ptr.y += (ptr.ty - ptr.y) * 0.12; ptr.k += (ptr.tk - ptr.k) * 0.06
      const moved = scrollY !== seen
      if (moved || now - last > (calm ? 1e9 : 40)) { last = now; draw(now) }
    }
    const move = (e: PointerEvent) => { if (e.pointerType === 'touch' || calm) return; if (ptr.k < 0.02) { ptr.x = e.clientX; ptr.y = e.clientY } ptr.tx = e.clientX; ptr.ty = e.clientY; ptr.tk = 1 }, out = () => { ptr.tk = 0 }
    const ro = new ResizeObserver(() => { measure(); seen = -1 })
    ro.observe(document.body); size(); raf = requestAnimationFrame(tick)
    addEventListener('resize', size); addEventListener('pointermove', move, { passive: true }); document.documentElement.addEventListener('pointerleave', out)
    const again = setTimeout(size, 60)
    return () => { clearTimeout(again); cancelAnimationFrame(raf); ro.disconnect(); removeEventListener('resize', size); removeEventListener('pointermove', move); document.documentElement.removeEventListener('pointerleave', out) }
  }, [pathname])
  return <div aria-hidden="true" className="pointer-events-none fixed inset-0 -z-10 overflow-hidden"><canvas ref={ref} className="block max-w-none" /></div>
}
