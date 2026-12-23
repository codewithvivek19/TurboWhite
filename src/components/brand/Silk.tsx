import { useEffect, useRef } from 'react'
import { rgb } from './dither'
import { program } from './shellShader'

/**
 * Light studies. Each product stands in a scene made of nothing but light on one material, taken from the thing itself:
 * rising ground for markets, turned brass for the casino, floodlights, foil, a fan of cards, glass balls. `shell` is the
 * inside of the Turbo shell. All of them are smooth, share one lamp, and go still under words.
 */
const FRAG = `
precision highp float;
uniform vec2 uRes, uCenter, uLean; uniform float uScale, uKind, uTime, uCalm; uniform vec3 uQuiet, uPool; uniform vec3 uC[5];
const float PI=3.14159265;
float h(vec2 p){ p=fract(p*vec2(123.34,456.21)); p+=dot(p,p+45.32); return fract(p.x*p.y); }
float noise(vec2 p){ vec2 i=floor(p), f=fract(p); f=f*f*f*(f*(f*6.-15.)+10.); return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y); }
float fbm(vec2 p){ float a=.5,s=0.; for(int i=0;i<4;i++){ s+=a*noise(p); p=mat2(1.62,1.18,-1.18,1.62)*p+7.1; a*=.5; } return s; }
mat2 rot(float a){ float c=cos(a), s=sin(a); return mat2(c,-s,s,c); }
float box(vec2 p, vec2 b, float r){ vec2 d=abs(p)-b+r; return length(max(d,0.))+min(max(d.x,d.y),0.)-r; }
float ball(vec2 q, vec2 c, float r, float soft, inout float t){
  vec2 d=(q-c)/r; float l=length(d);
  t-=.16*exp(-max(0.,length((q-c-vec2(.05,-.16)*r)/r)-.92)*5.)*step(1.,l);
  float z=sqrt(max(0.,1.-l*l)); vec3 N=vec3(d,z);
  float lit=clamp(dot(N,normalize(vec3(-.5,.72,.55))),0.,1.), rim=pow(1.-z,2.6), hot=pow(clamp(dot(N,normalize(vec3(-.36,.5,.8))),0.,1.),60.);
  float bounce=clamp(dot(N,normalize(vec3(.5,-.8,.2))),0.,1.);
  float b=.12+lit*.66+rim*.24+hot*.6+bounce*.26, a=smoothstep(1.+soft,1.-soft,l); t=mix(t,b,a); return a; }
vec3 lin(vec3 c){ return pow(c,vec3(2.2)); }
void main(){
  vec2 cc=gl_FragCoord.xy, uv=cc/uRes; float m=min(uRes.x,uRes.y), px=1.5/(m*uScale);
  vec2 q=(cc-uCenter*uRes)/(m*uScale); float r=length(q)+1e-4, ang=atan(q.y,q.x), T=uTime;
  float base=.5+dot(uv-.5,uLean), t=base;
  if(uKind<.5){
    /* markets: ranges climbing to the right, each catching the sun along its ridge */
    float sun=exp(-dot(q-vec2(.1,.34),q-vec2(.1,.34))*4.); t=.62+sun*.36;
    for(int i=0;i<6;i++){ float f=float(i), y=.36-f*.15+(.34-f*.03)*q.x+.055*sin(q.x*(3.1+f*.35)+f*2.1+T*.5)+.03*sin(q.x*7.3-f*1.3-T*.4), d=y-q.y;
      float s=.62-f*.06+.42*exp(-max(d,0.)*(9.+f*2.))*(.55+.45*smoothstep(-.6,.5,q.x))-.34*(1.-exp(-max(d,0.)*3.4)); t=mix(t,s,smoothstep(-px,px,d)); }
  } else if(uKind<1.5){
    /* casino: a roulette wheel turned in brass. Rings on a lathe, one ring of frets, light lying on it in two lobes */
    float a=ang-T*.1, lobe=pow(abs(cos(ang-1.0)),7.), lobe2=pow(abs(cos(ang+.42)),22.), rr=r/.98;
    t=.62-.12*rr+lobe*.3+lobe2*.14;
    float R=rr*5., fr=fract(R), bev=smoothstep(0.,.07,fr)*smoothstep(1.,.9,fr);
    t+=-(1.-bev)*.2+.2*exp(-pow((fr-.12)/.05,2.))*(.35+lobe)+.05*fr;
    t+=.022*sin(r*330.)*(.3+lobe);
    /* the pocket ring, between the third and fourth groove */
    float ring=smoothstep(.0,.03,rr-.6)*smoothstep(.0,.03,.8-rr), k=a/(2.*PI)*36., kf=abs(fract(k)-.5), odd=mod(floor(k),2.);
    t=mix(t,t-.16-.13*odd+.34*smoothstep(.43,.475,kf)*(.6+lobe),ring);
    t-=.2*exp(-pow((rr-1.)/.05,2.)); t=mix(t,.66+.1*uv.y,smoothstep(1.02,1.05,rr));
  } else if(uKind<2.5){
    /* sportsbook: floodlights going up through night air */
    vec2 v=q-vec2(0.,-.42); float a=atan(v.x,v.y), l=length(v), haze=.5+.9*fbm(q*2.6+vec2(T*.14,-T*.06)); t=.06;
    for(int i=0;i<6;i++){ float f=float(i), c=(f-2.5)*.44+.05*sin(f*2.3+T*.6), w=.05+.035*fract(f*.618), d=(a-c)/w; t+=haze*(.62*exp(-d*d)+.2*exp(-d*d*.07))*exp(-l*.7)*1.35; }
    t+=.5*exp(-l*l*2.6);
  } else if(uKind<3.5){
    /* packs: foil, pulled tight and bursting from the tear */
    float a=ang+.1*sin(r*3.+T*.3); vec2 dr=vec2(cos(a),sin(a)); float f1=noise(dr*7.+vec2(20.,r*.6+T*.1)), f2=noise(dr*19.+vec2(50.,r*1.4)), f3=noise(dr*41.+3.);
    float ray=pow(f1,1.6)*.62+f2*.2+f3*.08, fall=exp(-r*1.15);
    t=.2+ray*(.36+.55*fall)+.42*exp(-r*r*5.);
    t+=.16*pow(f2,5.)*2.*smoothstep(.1,.5,r);
  } else if(uKind<4.5){
    /* poker: a hand of cards fanned under a low lamp */
    t=.13+.2*exp(-r*r*2.2);
    for(int i=0;i<7;i++){ float f=float(i); vec2 p=q-vec2(.02,-.72); p=rot((f-3.)*.265+.02*sin(T*.6+f))*p; p.y-=.86; float d=box(p,vec2(.27,.385),.05);
      t*=1.-.55*exp(-max(d,0.)*11.)*step(0.,d);
      float s=.2+.035*f+.26*smoothstep(-.4,.42,p.y)*smoothstep(.34,-.3,p.x)+.34*exp(-abs(d)*95.)*smoothstep(-.3,.4,p.y)+.1*exp(-abs(d+.035)*150.); 
      /* the back of the card: a fine lattice inside a border */
      vec2 g2=abs(fract(mat2(.7071,.7071,-.7071,.7071)*p*13.)-.5); float lat=smoothstep(.42,.49,max(g2.x,g2.y)), dot2=smoothstep(.2,.13,length(g2)), in2=smoothstep(-.038,-.044,d);
      s+=in2*(lat*.11+dot2*.09)*(.55+.9*smoothstep(-.35,.4,p.y)); t=mix(t,s,smoothstep(px,-px,d)); }
  } else if(uKind<5.5){
    /* lottery: glass balls, the near ones out of focus */
    t=.52+.3*exp(-r*r*2.4)+.12*uv.y; float k=sin(T*.5)*.012;
    ball(q,vec2(.02,.60-k),.15,.02,t); ball(q,vec2(-.27,.36+k),.12,.03,t); ball(q,vec2(.42,.37-k),.24,.012,t); ball(q,vec2(-.33,.02-k),.19,.014,t); ball(q,vec2(.56,-.09+k),.2,.014,t);
    ball(q,vec2(-.27,-.39+k),.24,.02,t); ball(q,vec2(.44,-.46-k),.26,.03,t); ball(q,vec2(-.54,-.2),.15,.016,t); ball(q,vec2(-.66,-.52),.13,.04,t);
  } else {
    /* the inside of the shell: one wall behind another, each lit from within */
    float w=0.; t=base*.6; float R=log(r*3.4+1.)*2.6-T*.05, fr=fract(R), id=floor(R), aa=clamp(px*2.6*3.4/(r*3.4+1.),0.,.3);
    float up=.5+.5*dot(q/r,normalize(vec2(-.45,.9)));
    t=.36+.3*up+.34*pow(fr,3.)*up-.24*smoothstep(.34,0.,fr)+.12*exp(-pow((fr-.93)/.05,2.))*up;
    t=mix(t,.36+.3*up-.24,smoothstep(1.-aa,1.,fr));
  }
  vec2 pd=(uv-uPool.xy)*uRes/m; t+=exp(-dot(pd,pd)*uPool.z)*.12;
  float quiet=smoothstep(uQuiet.z+.24,uQuiet.z-.1,dot(uv-.5,uQuiet.xy)+.5);
  t=mix(t,uCalm+(base-.5)*.5,quiet);
  /* highlights roll off instead of clipping, so the brightest part still has a shape */
  t=t>.66?.66+.34*(1.-exp(-(t-.66)/.36)):t; t=clamp(t,0.,1.)*4.;
  vec3 c=mix(lin(uC[0]),lin(uC[1]),smoothstep(0.,1.,t)); c=mix(c,lin(uC[2]),smoothstep(1.,2.,t)); c=mix(c,lin(uC[3]),smoothstep(2.,3.,t)); c=mix(c,lin(uC[4]),smoothstep(3.,4.,t));
  gl_FragColor=vec4(pow(c,vec3(1./2.2))+(h(cc+.5)-.5)*.012,1.);
}`

const KIND = { market: 0, casino: 1, sport: 2, packs: 3, cards: 4, balls: 5, shell: 6 }
export type SilkLook = {
  kind: keyof typeof KIND
  /** five colours, dark to light */
  tones: string[]
  center?: [number, number]; scale?: number
  /** the way the whole run leans */
  lean?: [number, number]
  /** where the lamp behind the subject stands, then how tight it is */
  pool?: [number, number, number]
  /** direction away from the words and where they end; `calm` is the tone held there */
  quiet?: [number, number, number]; calm?: number
}
const PLAIN = { center: [0.7, 0.5], scale: 1, lean: [0.1, 0.25], pool: [0.7, 0.5, 5], quiet: [1, 0, 0.4], calm: 0.6 }

let press: { c: HTMLCanvasElement; gl: WebGLRenderingContext; u: (n: string) => WebGLUniformLocation | null } | null | undefined
function shared() {
  if (press === undefined) {
    const c = document.createElement('canvas'), gl = c.getContext('webgl', { alpha: false, antialias: false }), pr = gl && program(gl, FRAG), at: Record<string, WebGLUniformLocation | null> = {}
    press = gl && pr ? { c, gl, u: (n) => (at[n] ??= gl.getUniformLocation(pr, n)) } : null
  }
  return press
}

/** Drawn once at its own size by one shared context; it moves only while a mouse is over the card. `wide` takes over from 1280px. */
export default function Silk({ look, wide, className = 'absolute inset-0 h-full w-full' }: { look: SilkLook; wide?: SilkLook; className?: string }) {
  const ref = useRef<HTMLCanvasElement>(null)
  useEffect(() => {
    const c = ref.current!, box = c.parentElement!, card = c.closest('li') ?? box, g = c.getContext('2d')!
    const calm = matchMedia('(prefers-reduced-motion: reduce)').matches || matchMedia('(hover: none)').matches
    let raf = 0, over = false, v = 0, time = 0, last = 0, seen = false
    const draw = () => {
      const p = shared(), k = Math.min(1.5, devicePixelRatio || 1), w = Math.round(box.clientWidth * k), h = Math.round(box.clientHeight * k)
      if (!p || !w || !h) return
      const s = { ...PLAIN, ...(wide && innerWidth >= 1280 ? wide : look) }, { gl, u } = p
      if (p.c.width !== w || p.c.height !== h) { p.c.width = w; p.c.height = h }
      if (c.width !== w || c.height !== h) { c.width = w; c.height = h }
      gl.viewport(0, 0, w, h)
      gl.uniform2f(u('uRes'), w, h); gl.uniform2fv(u('uCenter'), s.center); gl.uniform2fv(u('uLean'), s.lean); gl.uniform1f(u('uKind'), KIND[s.kind])
      gl.uniform1f(u('uScale'), s.scale); gl.uniform1f(u('uTime'), time); gl.uniform1f(u('uCalm'), s.calm)
      gl.uniform3fv(u('uQuiet'), s.quiet); gl.uniform3fv(u('uPool'), s.pool); gl.uniform3fv(u('uC'), s.tones.flatMap(rgb))
      gl.drawArrays(gl.TRIANGLES, 0, 3); g.drawImage(p.c, 0, 0)
    }
    const tick = (now: number) => { const dt = Math.min(0.05, (now - last) / 1000); last = now; v += ((over ? 1 : 0) - v) * (1 - Math.exp(-dt * 3)); time += v * dt; draw(); raf = over || v > 0.01 ? requestAnimationFrame(tick) : 0 }
    const enter = () => { over = true; if (!raf && !calm) { last = performance.now(); raf = requestAnimationFrame(tick) } }, leave = () => { over = false }
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting && !seen) { seen = true; draw() } else if (!e.isIntersecting) over = false }, { rootMargin: '700px' })
    const ro = new ResizeObserver(() => { if (seen) draw() })
    io.observe(box); ro.observe(box); card.addEventListener('pointerenter', enter); card.addEventListener('pointerleave', leave)
    return () => { cancelAnimationFrame(raf); io.disconnect(); ro.disconnect(); card.removeEventListener('pointerenter', enter); card.removeEventListener('pointerleave', leave) }
    // a look is fixed per place
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])
  const t = look.tones
  return <span aria-hidden="true" className={`pointer-events-none block overflow-hidden ${className}`} style={{ background: `linear-gradient(20deg, ${t[1]}, ${t[2]} 45%, ${t[3]})` }}><canvas ref={ref} className="block h-full w-full" /></span>
}
