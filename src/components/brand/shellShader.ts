import { BAYER, rgb } from './dither'

/**
 * The Turbo shell: the snail's coil from the logo, one log spiral of satin bands with thin gaps, lit by a lamp and
 * set in a ladder of seven tones. Drawn at one pixel per cell; at its edge it thins out on the same grid.
 */
export const VERT = `attribute vec2 p; void main(){ gl_Position = vec4(p,0.,1.); }`

export const FRAG = `
precision highp float;
uniform vec2 uRes; uniform float uTime; uniform vec2 uCenter; uniform float uScale;
uniform vec2 uLight; uniform float uDark; uniform float uHue; uniform vec3 uFade; uniform float uGrow;
uniform vec3 uMouse; uniform vec3 uRip; uniform float uSpin; uniform float uGround; uniform vec3 uBase[4]; uniform float uFill; uniform vec2 uLean; uniform vec3 uTone[7]; uniform vec3 uNext[7]; uniform float uSwap; uniform vec2 uDisc;
#ifdef OPENING
uniform vec3 uCoat[21]; uniform vec2 uPeel;
#endif
const float TAU = 6.2831853;
${BAYER}
vec3 rung(float i,float nx){
  vec3 a=i<.5?uTone[0]:i<1.5?uTone[1]:i<2.5?uTone[2]:i<3.5?uTone[3]:i<4.5?uTone[4]:i<5.5?uTone[5]:uTone[6];
  vec3 b=i<.5?uNext[0]:i<1.5?uNext[1]:i<2.5?uNext[2]:i<3.5?uNext[3]:i<4.5?uNext[4]:i<5.5?uNext[5]:uNext[6];
  return mix(a,b,nx); }
float studio(vec3 R){
  float strip=smoothstep(.16,.02,abs(R.x*.8+R.y*.35-.28+uLight.x*.35))*smoothstep(.15,.7,R.z);
  float box=smoothstep(.26,.06,max(abs(R.x-uLight.x*.75),abs(R.y-uLight.y*.7)));
  return strip*.5+box; }
void main(){
  vec2 cc=gl_FragCoord.xy, id=vec2(cc.x,uRes.y-cc.y);
  float th=bayer(id), tb=bayer(id+vec2(5.,2.));
  float m=min(uRes.x,uRes.y), k=m*uScale;
  vec2 mp=(cc-uMouse.xy)/k;
  float dir=dot(cc/uRes-.5,uFade.xy)+.5;
  dir+=(fbm((cc-uCenter*uRes)/k*1.5+4.)-.47)*.2+uMouse.z*exp(-dot(mp,mp)*16.)*.1*smoothstep(uFade.z-.34,uFade.z,dir);
  float cover=smoothstep(0.,1.,clamp((dir-uFade.z+.19)/.38,0.,1.));
  vec2 q=(cc-uCenter*uRes)/k;
  /* a coil of a given size, crumbling at its rim; off unless asked for */
  if(uDisc.x>=0.) cover*=clamp((uDisc.x-length(q)*k)/uDisc.y+.5,0.,1.);
  /* the pointer presses a soft lens into the coil; a press sends a ring out */
  vec2 mq=(uMouse.xy-uCenter*uRes)/k, dm=q-mq; float md=length(dm)+1e-4;
  float lens=uMouse.z*exp(-md*md*7.);
  q-=dm*lens*.24;
  float rt=uRip.z; vec2 dr=q-(uRip.xy-uCenter*uRes)/k; float rd2=length(dr)+1e-4;
  float ring=sin((rd2-rt*.75)*26.)*exp(-pow((rd2-rt*.75)*5.,2.))*exp(-rt*1.5)*step(rt,6.);
  q+=dr/rd2*ring*.035;
  q.x*=1.04; q+=.012*vec2(sin(q.y*3.+uTime*.35),cos(q.x*2.6-uTime*.3));
  float r=length(q)+1e-4, ang=atan(q.y,q.x), g=log(uGrow);
  float a=log(r)/g-ang/TAU-uSpin, f=fract(a), band=floor(a);
  float s=band+ang/TAU+uSpin, sc=band+ang/TAU, n=f*2.-1.;
#ifdef OPENING
  /* the ribbon comes off from its outer end, running inward along its own groove */
  cover*=clamp((uPeel.x-s)/.9,0.,1.)*uPeel.y;
#endif
  float hgt=sqrt(max(0.,1.-n*n*.92));
  vec2 rd=q/r, td=vec2(-rd.y,rd.x);
  float silk=fbm(vec2(sc*2.2-uTime*.06+n*.55,f*5.));
  vec3 N=normalize(vec3(rd*n*.95+td*(silk-.47)*.7+dr/rd2*ring*.8,hgt+.12));
  vec3 L=normalize(vec3(uLight,.72));
  float d=clamp(dot(N,L),0.,1.);
  vec3 R=reflect(-L,N);
  float spec=pow(clamp(R.z,0.,1.),14.);
  float tone=.02+d*.66+(silk-.5)*.3+uHue+.10*sin(s*TAU*.5+1.)+lens*.12;
  vec3 V=reflect(vec3(0.,0.,-1.),N);
  tone+=spec*.14+studio(V)*(.2+.16*silk);
  tone*=mix(mix(.5,.3,uDark),1.,smoothstep(0.,.3,f))*mix(.78,1.,smoothstep(1.,.84,f));
  /* now and then a whorl runs to plum */
  float plum=smoothstep(.7,.97,sin(s*TAU*.335+2.2))*(1.-uDark*.5)*smoothstep(.2,.0,uHue);
  tone-=plum*.34;
  tone+=(1.-cover)*(.34-uDark*.2);
  float t=clamp(tone,0.,.999)*6.;
  float nx=step(tb+.001,(uSwap*3.6-r*.8)*step(.001,uSwap));
  vec3 col=rung(floor(t)+step(th,fract(t)),nx);
#ifdef OPENING
  /* past the first whorls the same ribbon wears other brands */
  float coat=min(3.,floor(max(0.,(s-.1)/.8)+(tb-.5)*.4));
  if(coat>0.){ float want=(coat-1.)*7.+floor(t)+step(th,fract(t)); for(int i=0;i<21;i++) if(abs(float(i)-want)<.5) col=uCoat[i]; }
#endif
  float al=step(tb,cover);
  /* the ground: the same coil pressed into paper, or into the card's own run of colour */
  float slope=n*abs(n)*dot(rd,normalize(uLight+vec2(.001)))*smoothstep(0.,.08,f)*smoothstep(1.,.92,f);
  float glow=uMouse.z*exp(-md*md*3.);
  float relief=slope*(.9+glow*.6)+ring*.5;
  float bt=clamp(dot(cc/uRes-.5,uLean)+.5+(fbm(cc/m*1.6+uTime*.02)-.47)*.34,0.,1.)*2.6+relief*uGround*.55+glow*.35;
  bt=clamp(bt,0.,2.999);
  float bi=floor(bt)+step(th,fract(bt));
  vec3 base=bi<.5?uBase[0]:bi<1.5?uBase[1]:bi<2.5?uBase[2]:uBase[3];
  vec4 ground=vec4(base,1.)*uFill;
  gl_FragColor=mix(ground,vec4(col,1.),al);
}`

export type ShellParams = {
  /** centre of the coil, 0–1 of the box, y up */
  center: [number, number]
  scale: number
  light: [number, number]
  dark: number
  hue: number
  /** direction the shell gets denser in, then the threshold */
  fade: [number, number, number]
  /** how much each turn grows */
  grow: number
  /** pointer in px from bottom left, then strength */
  mouse: [number, number, number]
  /** last press in px, then seconds since */
  rip: [number, number, number]
  /** turns of the coil */
  spin: number
  /** strength of the pressed relief in the card's own colour */
  ground: number
  /** radius and softness of the coil in cells; below zero it has no edge */
  disc: [number, number]
  /** seconds a change of tones takes */
  turn: number
  /** opening only: how far along the ribbon it still lies on the page, and how solid the rest is */
  peel: [number, number]
  /** four tones the card itself runs through, dark end first; without them the page shows through */
  base?: string[]
  /** seven tones, dark to light; Turbo's own unless a visitor's brand is being worn */
  tones?: string[]
  /** the way the card's colour runs */
  lean: [number, number]
}
export const SHELL: ShellParams = { center: [0.5, 0.5], scale: 0.6, light: [-0.45, 0.75], dark: 0, hue: 0, fade: [0, 0, 0.1], grow: 1.9, mouse: [0, 0, 0], rip: [0, 0, 99], spin: 0.06, ground: 0, disc: [-1, 1], turn: 1.1, peel: [99, 1], lean: [-0.8, 0.6] }

const TURBO = ['#e72e0f', '#f56b0f', '#ffa845', '#ffe6ba']
export const turboTones = (dark: number) => [...(dark > 0.5 ? ['#16100e', '#3d080d'] : ['#2b0512', '#6b081c']), '#b51217', ...TURBO]

/** Compiles a fragment shader over one full-canvas triangle and makes it current. */
export function program(gl: WebGLRenderingContext, frag: string) {
  const sh = (t: number, s: string) => { const o = gl.createShader(t)!; gl.shaderSource(o, s); gl.compileShader(o); if (!gl.getShaderParameter(o, gl.COMPILE_STATUS)) console.error(gl.getShaderInfoLog(o)); return o }
  const pr = gl.createProgram()!
  gl.attachShader(pr, sh(gl.VERTEX_SHADER, VERT)); gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, frag)); gl.linkProgram(pr)
  if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) return null
  gl.useProgram(pr)
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer())
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW)
  const loc = gl.getAttribLocation(pr, 'p'); gl.enableVertexAttribArray(loc); gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0)
  return pr
}

/** `coats` are three more ladders for the opening's outer whorls; without them that code is left out. */
export function createShell(canvas: HTMLCanvasElement, init: Partial<ShellParams>, coats?: string[][]) {
  const gl = canvas.getContext('webgl', { alpha: true, premultipliedAlpha: true, antialias: false, preserveDrawingBuffer: false })
  if (!gl) return null
  const pr = program(gl, coats ? `#define OPENING\n${FRAG}` : FRAG)
  if (!pr) return null
  const u = (n: string) => gl.getUniformLocation(pr, n)
  const U = { res: u('uRes'), time: u('uTime'), center: u('uCenter'), scale: u('uScale'), light: u('uLight'), dark: u('uDark'), hue: u('uHue'), fade: u('uFade'), grow: u('uGrow'), mouse: u('uMouse'), rip: u('uRip'), spin: u('uSpin'), ground: u('uGround'), base: u('uBase'), fill: u('uFill'), lean: u('uLean'), tone: u('uTone'), next: u('uNext'), swap: u('uSwap'), disc: u('uDisc'), peel: u('uPeel') }
  if (coats) gl.uniform3fv(u('uCoat'), coats.flat().flatMap(rgb))
  const p: ShellParams = { ...SHELL, ...init }
  const flat = (t?: string[]) => (t ?? turboTones(p.dark)).flatMap(rgb)
  let from = p.tones, to = p.tones, t0 = 0
  return {
    params: p,
    draw(time: number) {
      gl.viewport(0, 0, canvas.width, canvas.height)
      gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT)
      gl.uniform2f(U.res, canvas.width, canvas.height); gl.uniform1f(U.time, time)
      gl.uniform2f(U.center, ...p.center); gl.uniform1f(U.scale, p.scale); gl.uniform2f(U.light, ...p.light)
      gl.uniform1f(U.dark, p.dark); gl.uniform1f(U.hue, p.hue); gl.uniform3f(U.fade, ...p.fade); gl.uniform1f(U.grow, p.grow)
      gl.uniform3f(U.mouse, ...p.mouse); gl.uniform3f(U.rip, ...p.rip); gl.uniform1f(U.spin, p.spin); gl.uniform1f(U.ground, p.ground); gl.uniform2f(U.disc, ...p.disc); if (coats) gl.uniform2f(U.peel, ...p.peel); gl.uniform2f(U.lean, ...p.lean); gl.uniform1f(U.fill, p.base ? 1 : 0)
      if (p.tones !== to) { from = to; to = p.tones; t0 = time }
      const swap = Math.min(1, (time - t0) / p.turn)
      if (swap >= 1) from = to
      gl.uniform3fv(U.tone, flat(from)); gl.uniform3fv(U.next, flat(to)); gl.uniform1f(U.swap, from === to ? 0 : swap)
      if (p.base) gl.uniform3fv(U.base, p.base.flatMap(rgb))
      gl.drawArrays(gl.TRIANGLES, 0, 3)
    },
    destroy() { gl.getExtension('WEBGL_lose_context')?.loseContext() },
  }
}
