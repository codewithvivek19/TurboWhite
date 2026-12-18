/**
 * The Turbo shell: the snail's coil from the logo, drawn as one log spiral of
 * satin bands with thin gaps. Dissolves into an ordered dither at its edge.
 */
export const VERT = `attribute vec2 p; void main(){ gl_Position = vec4(p,0.,1.); }`

export const FRAG = `
precision highp float;
uniform vec2 uRes; uniform float uTime; uniform vec2 uCenter; uniform float uScale;
uniform vec2 uLight; uniform float uDark; uniform float uPx; uniform float uHue; uniform vec3 uFade; uniform float uGrow;
uniform vec3 uMouse; uniform vec3 uRip; uniform float uSpin; uniform float uGround;
const float TAU = 6.2831853;
float h21(vec2 p){ p=fract(p*vec2(123.34,456.21)); p+=dot(p,p+45.32); return fract(p.x*p.y); }
float noise(vec2 p){ vec2 i=floor(p), f=fract(p); f=f*f*(3.-2.*f);
  return mix(mix(h21(i),h21(i+vec2(1,0)),f.x),mix(h21(i+vec2(0,1)),h21(i+vec2(1,1)),f.x),f.y); }
float fbm(vec2 p){ float a=.5,s=0.; for(int i=0;i<4;i++){ s+=a*noise(p); p=p*2.03+7.1; a*=.5; } return s; }
float b2(vec2 a){ a=floor(a); return fract(a.x*.5+a.y*a.y*.75); }
float bayer(vec2 a){ return b2(a*.25)*.0625+b2(a*.5)*.25+b2(a); }
vec3 ramp(float t){
  vec3 c0=mix(vec3(.40,.03,.12),vec3(.13,.015,.04),uDark), c1=mix(vec3(.72,.06,.13),vec3(.55,.04,.07),uDark), c2=vec3(.91,.16,.09), c3=vec3(.965,.36,.08), c4=vec3(1.,.62,.20), c5=vec3(1.,.89,.70);
  t=clamp(t,0.,1.)*5.;
  vec3 c=mix(c0,c1,smoothstep(0.,1.,t)); c=mix(c,c2,smoothstep(1.,2.,t)); c=mix(c,c3,smoothstep(2.,3.,t));
  c=mix(c,c4,smoothstep(3.,4.,t)); return mix(c,c5,smoothstep(4.,5.,t)); }
/* softboxes in the studio: one long strip, one square, seen in the lacquer */
float studio(vec3 R){
  float strip=smoothstep(.16,.02,abs(R.x*.8+R.y*.35-.28+uLight.x*.35))*smoothstep(.15,.7,R.z);
  float box=smoothstep(.22,.1,max(abs(R.x-uLight.x*.75),abs(R.y-uLight.y*.7)));
  return strip*.5+box; }
void main(){
  vec2 fc=gl_FragCoord.xy;
  float m=min(uRes.x,uRes.y), k=m*uScale;
  vec2 q=(fc-uCenter*uRes)/k;
  /* the pointer presses a soft lens into the coil; a press sends a ring out */
  vec2 mq=(uMouse.xy-uCenter*uRes)/k, dm=q-mq; float md=length(dm)+1e-4;
  float lens=uMouse.z*exp(-md*md*7.);
  q-=dm*lens*.24;
  float rt=uRip.z; vec2 dr=q-(uRip.xy-uCenter*uRes)/k; float rd2=length(dr)+1e-4;
  float ring=sin((rd2-rt*.75)*26.)*exp(-pow((rd2-rt*.75)*5.,2.))*exp(-rt*1.5)*step(rt,6.);
  q+=dr/rd2*ring*.035;
  q.x*=1.04; q+=.012*vec2(sin(q.y*3.+uTime*.35),cos(q.x*2.6-uTime*.3));
  float r=length(q)+1e-4, th=atan(q.y,q.x);
  float g=log(uGrow);
  float a=log(r)/g - th/TAU - uSpin;
  float f=fract(a), band=floor(a);
  float s=band+th/TAU+uSpin;                       /* runs on along the coil */
  float sc=band+th/TAU;
  float n=f*2.-1.;                                 /* each band is a rounded tube */
  float hgt=sqrt(max(0.,1.-n*n*.92));
  vec2 rd=q/r; vec2 td=vec2(-rd.y,rd.x);
  float rib=fbm(vec2(sc*9.+uTime*.05,f*1.2));
  float silk=fbm(vec2(sc*2.2-uTime*.06+n*.55,f*7.));
  float brush=noise(vec2(sc*5.,f*210.))-.5;        /* hairline strokes in the lacquer */
  vec3 N=normalize(vec3(rd*n*.95+td*(silk-.47)*.75+rd*brush*.07+dr/rd2*ring*.8,hgt+.12));
  vec3 L=normalize(vec3(uLight,.72));
  float d=clamp(dot(N,L),0.,1.);
  vec3 R=reflect(-L,N);
  float spec=pow(clamp(R.z,0.,1.),16.);
  float fres=pow(1.-clamp(N.z,0.,1.),2.4);
  float tone=.10+d*.60+(silk-.5)*.34+(rib-.5)*.08+uHue+.10*sin(s*TAU*.5+1.)+lens*.10;
  vec3 col=ramp(tone);
  /* now and then a whorl runs to plum, as in the carved pieces */
  float plum=smoothstep(.74,.97,sin(s*TAU*.335+2.2))*(1.-uDark*.6)*smoothstep(.2,.0,uHue);
  col=mix(col,mix(vec3(.13,.02,.10),vec3(.50,.10,.22),smoothstep(.1,.9,d+(silk-.5)*.5)),plum*.8);
  vec3 V=reflect(vec3(0.,0.,-1.),N);
  float st=studio(V)*(.75+.5*silk);
  col+=vec3(1.,.68,.52)*(spec*.22+st*.30);
  col+=vec3(1.,.30,.20)*fres*.16*smoothstep(.2,.8,d);
  col*=mix(mix(.60,.36,uDark),1.,smoothstep(0.,.28,f)); col*=mix(.82,1.,smoothstep(1.,.86,f));
  col*=1.+brush*.07;
  float edge=min(f,1.-f)*r*g*k;                    /* distance to the gap in px */
  float gap=smoothstep(uPx*1.1,uPx*2.3,edge);
  /* dissolve: the pointer wakes the grain near the edge */
  vec2 uv=fc/uRes;
  float dir=dot(uv-.5,uFade.xy)+.5;
  float c0=dir+(silk-.5)*.16+uMouse.z*exp(-md*md*16.)*.11*smoothstep(uFade.z-.3,uFade.z-.02,dir);
  float cover=smoothstep(uFade.z-.13,uFade.z+.13,c0);
  float cell=max(2.,floor(uPx*1.6));
  float dith=step(bayer(fc/cell)+.02,cover*1.04);
  float al=gap*mix(dith,1.,smoothstep(.93,1.,cover));
  col+=(h21(fc+fract(uTime))-.5)*.022;
  vec4 shell=vec4(clamp(col,0.,1.)*al,al);
  /* the ground: the same coil, pressed into paper */
  float slope=n*abs(n)*dot(rd,normalize(uLight+vec2(.001)))*smoothstep(.0,.06,f)*smoothstep(1.,.94,f);
  float tooth=(noise(fc/uPx*.55)-.5)+(noise(fc/uPx*vec2(.06,.9))-.5)*.5;
  float glow=uMouse.z*exp(-md*md*3.);
  float relief=slope*(.072+glow*.06)+tooth*.034+ring*.07;
  float groove=1.-smoothstep(0.,uPx*3.,edge);
  relief-=groove*.05;
  relief*=uGround*(1.-uDark*.35);
  vec4 ground=relief>0. ? vec4(vec3(1.,.985,.96),1.)*relief*mix(5.,.55,uDark) : vec4(vec3(.36,.16,.06)*(1.-uDark),1.)*(-relief)*1.15;
  ground+=vec4(1.,.62,.28,1.)*glow*uGround*.055;
  gl_FragColor=shell+clamp(ground,0.,1.)*(1.-shell.a);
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
  /** strength of the pressed relief where the shell has dissolved */
  ground: number
}
export const SHELL: ShellParams = { center: [0.5, 0.5], scale: 0.6, light: [-0.45, 0.75], dark: 0, hue: 0, fade: [0, 0, 0.1], grow: 1.9, mouse: [0, 0, 0], rip: [0, 0, 99], spin: 0.06, ground: 0 }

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

export function createShell(canvas: HTMLCanvasElement, init: Partial<ShellParams>) {
  const gl = canvas.getContext('webgl', { alpha: true, premultipliedAlpha: true, antialias: false, preserveDrawingBuffer: false })
  if (!gl) return null
  const pr = program(gl, FRAG)
  if (!pr) return null
  const u = (n: string) => gl.getUniformLocation(pr, n)
  const U = { res: u('uRes'), time: u('uTime'), center: u('uCenter'), scale: u('uScale'), light: u('uLight'), dark: u('uDark'), px: u('uPx'), hue: u('uHue'), fade: u('uFade'), grow: u('uGrow'), mouse: u('uMouse'), rip: u('uRip'), spin: u('uSpin'), ground: u('uGround') }
  const p: ShellParams = { ...SHELL, ...init }
  return {
    params: p,
    draw(time: number, px: number) {
      gl.viewport(0, 0, canvas.width, canvas.height)
      gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT)
      gl.uniform2f(U.res, canvas.width, canvas.height); gl.uniform1f(U.time, time)
      gl.uniform2f(U.center, ...p.center); gl.uniform1f(U.scale, p.scale); gl.uniform2f(U.light, ...p.light)
      gl.uniform1f(U.dark, p.dark); gl.uniform1f(U.px, px); gl.uniform1f(U.hue, p.hue); gl.uniform3f(U.fade, ...p.fade); gl.uniform1f(U.grow, p.grow)
      gl.uniform3f(U.mouse, ...p.mouse); gl.uniform3f(U.rip, ...p.rip); gl.uniform1f(U.spin, p.spin); gl.uniform1f(U.ground, p.ground)
      gl.drawArrays(gl.TRIANGLES, 0, 3)
    },
    destroy() { gl.getExtension('WEBGL_lose_context')?.loseContext() },
  }
}
