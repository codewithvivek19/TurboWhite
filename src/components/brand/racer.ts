import { BAYER } from './dither'
import { program } from './shellShader'

/**
 * The Turbo logo as something that can move. The snail and the letters are the real artwork; while they travel they
 * are set in the site's cells, with a smear of their own colour behind them, and each cell turns sharp as they settle.
 */
const FRAG = `
precision highp float;
uniform vec2 uRes; uniform float uCell;
uniform sampler2D uSnail, uInk;
uniform vec4 uS; uniform vec4 uPose; uniform vec2 uOut; uniform float uSharp; uniform float uWind; uniform float uBlink;
uniform vec3 uL; uniform vec4 uFront; uniform vec4 uZoom; uniform float uFade; uniform float uBig; uniform vec4 uCam;
${BAYER}
const float SA=.8243, LA=.3264;
/* the snail at a point, standing on its foot: lean, squash, then the artwork */
vec4 snail(vec2 p){
  vec2 v=(p-uS.xy)/uS.z; v.y+=SA*.5; v.y=SA-(SA-v.y)/uPose.y; v.x=v.x/uPose.z+(SA-v.y)*uPose.x*-1.; v.x+=.5;
  vec2 t=vec2(v.x,v.y/SA);
  if(t.x<.004||t.x>.996||t.y<.004||t.y>.996) return vec4(0.);
  vec4 c=texture2D(uSnail,t);
  /* the body comes out from behind the shell, eyes last */
  float hid=length((v-vec2(.335,.412))*vec2(1.,1.05));
  c*=step(hid,uOut.x);
  vec2 e1=v-vec2(.866,.056), e2=v-vec2(.958,.138); float lid=min(length(e1)/.05,length(e2)/.041);
  if(lid<1.){ float y=length(e1)<.05?e1.y/.05:e2.y/.041; if(y<uBlink*2.2-1.1) c=vec4(.95,.42,.12,1.)*c.a; }
  return c; }
/* the four letters before the O, and the O itself as a shape: whole, once the snail that sat in its corner has gone */
float cut(vec2 p){ vec2 t=(p-uL.xy)/uL.z; t.y/=LA; if(t.x<0.||t.x>.6925||t.y<0.||t.y>.74) return 0.; return texture2D(uInk,t).a; }
float rbox(vec2 p, vec2 b, float r){ vec2 d=abs(p)-b+r; return length(max(d,0.))+min(max(d.x,d.y),0.)-r; }
vec2 unit(vec2 p){ return (p-uL.xy)/uL.z*1207.; }
float hole(vec2 p){ return rbox(unit(p)-vec2(979.,138.),vec2(71.,74.),23.); }
float rim(vec2 p){ return rbox(unit(p)-vec2(981.,138.),vec2(139.,138.),37.); }
float ink(vec2 p){ vec2 t=(p-uL.xy)/uL.z; t.y/=LA; if(t.x<.0||t.x>1.||t.y<0.||t.y>1.) return 0.; return texture2D(uInk,t).a; }
void main(){
  vec2 s=vec2(gl_FragCoord.x,uRes.y-gl_FragCoord.y), id=floor(s/uCell);
  float b=bayer(id+vec2(3.,1.)), b2_=bayer(id+vec2(6.,5.));
  if(b<uFade){ gl_FragColor=vec4(0.); return; }
  if(uCam.y>0.){
    /* the way out: a camera dollies through the hollow of the O. The letters are solid now, uCam.y deep, and the page at
       the far end lights their walls. uCam.x is how far in we are, .z the speed (for the blur), .w the glint on the face */
    float g=h21(gl_FragCoord.xy*.37+fract(uCam.x*7.)), face=1.-uCam.x, D=uCam.y, px=1207./uL.z;
    vec2 C=uZoom.xy, v=s-uZoom.zw;
    /* faces, blurred along the way they travel */
    float a=0., o=0.; for(int k=0;k<7;k++){ float z=face-((float(k)+g)/7.-.5)*uCam.z; if(z<.004) continue; vec2 q=C+v*z; float e=px*max(z,.02);
      a+=cut(q); float ring=clamp(.5-rim(q)/e,0.,1.)*clamp(.5+hole(q)/e,0.,1.); o+=mix(ink(q)*step(.6925,(q.x-uL.x)/uL.z)*step(q.y,uL.y+uL.z*.235),ring,smoothstep(0.,uL.z*.05,uS.x-uS.z*.35-q.x)); }
    a/=7.; o/=7.;
    vec3 ground=vec3(.98,.969,.949); vec4 far=vec4(ground,1.); float zf=max(face,.004);
    /* the near letters turn and show a little of their sides */
    float dl=D*.3; if(a<.99) for(int i=0;i<40;i++){ float f=(float(i)+g)/40.; if(cut(C+v*(zf+f*dl))>.5){ far.rgb=mix(vec3(.20,.03,.03),vec3(.93,.40,.09),f); break; } }
    /* inside the O: follow the sight line until it meets the wall, or gets out at the far end */
    float in0=hole(C+v*zf);
    if(in0<0.||face<.004) far=vec4(0.); else if(in0<34.) far.rgb=vec3(.14,.015,.03);
    if(in0<0.||face<.004){
      float zb=max(face+D,.0005), end=hole(C+v*zb), lo=0., hi=1.; for(int k=0;k<14;k++){ float h=(lo+hi)*.5; if(hole(C+v*max(face+h*D,.0005))>0.) hi=h; else lo=h; }
      float f=hi; vec2 q=C+v*max(face+f*D,.0005); vec2 n=normalize(vec2(hole(q+vec2(.5,0.))-hole(q-vec2(.5,0.)),hole(q+vec2(0.,.5))-hole(q-vec2(0.,.5)))+1e-5);
      vec3 c=mix(vec3(.14,.015,.03),vec3(.74,.10,.04),smoothstep(0.,.42,f)); c=mix(c,vec3(.97,.42,.08),smoothstep(.34,.72,f)); c=mix(c,vec3(1.,.90,.72),smoothstep(.66,1.,f));
      c*=mix(.84+.2*dot(n,vec2(.35,.94)),1.,smoothstep(.45,.95,f)); c+=vec3(1.,.62,.3)*.12*exp(-pow((f-.62)*9.,2.));
      float open=clamp(.5-end/(px*zb),0.,1.); far=vec4(c,1.)*(1.-open)*smoothstep(.0,.05,1.+D-uCam.x-.03);
    }
    float sheen=exp(-pow(((C+v*face).x-uL.x-uL.z*uCam.w-(s.y-uL.y)*.35)/(uL.z*.07),2.));
    float all=clamp(a+o,0.,1.); vec4 res=vec4(mix(vec3(.086,.063,.055),vec3(1.,.72,.42),sheen*.85),1.)*all+far*(1.-all);
    if(uWind>1.){ vec4 n=snail(s)*uOut.y, acc=vec4(0.); float m=0.; for(int i=0;i<14;i++){ float f=(float(i)+g)/14., w=(1.-f)*(1.-f); acc+=snail(s+vec2(f*uWind,0.))*w; m+=w; } acc/=m; n=n*.35+acc*(1.-n.a*.35); res=n+res*(1.-n.a); }
    gl_FragColor=res; return; }
  vec2 mid=(id+.5)*uCell;
  vec2 P=uZoom.xy+(s-uZoom.zw)/uBig;
  vec2 Q=uZoom.xy+(mid-uZoom.zw)/uBig;
  vec4 col=vec4(0.);
  /* letters: pulled out of the slipstream hot, cooling to ink behind it */
  float gap=uFront.x-Q.x, wake=uFront.y, near=1.-clamp(gap/wake,0.,1.);
  float row=h21(vec2(id.y,3.)), amp=near*near*uFront.z;
  float crisp=step(near*1.3,b+.02);
  vec2 at=mix(Q,P,crisp); at.x-=amp*(row-.35);
  float sub=step(uL.y+uL.z*LA*.82,at.y);
  float li=ink(at);
  float seen=mix(step(b,clamp(gap/wake*2.6,0.,1.)),step(b,clamp((uFront.w*1.3-(at.x-uL.x)/uL.z)*5.,0.,1.)),sub);
  li*=seen; if(crisp<.5) li=step(.5,li);
  float heat=(1.-sub)*near*1.15, hb=heat*3.+b2_-.5;
  vec3 tone=hb<.5?vec3(.086,.063,.055):hb<1.3?vec3(.71,.07,.09):hb<2.1?vec3(.91,.22,.06):vec3(.98,.54,.13);
  col=vec4(tone,1.)*li;
  /* the smear behind the snail: its own colours, row by row */
  if(uWind>1.&&Q.y>uS.y-uS.z*.5&&Q.y<uS.y+uS.z*.5&&Q.x<uS.x+uS.z*.5){
    float len=uWind*(.35+.65*h21(vec2(floor(id.y*.5),9.))); vec4 acc=vec4(0.); float n=0.;
    for(int i=0;i<14;i++){ float f=(float(i)+b2_)/14.; float w=(1.-f)*(1.-f); vec4 c=snail(Q+vec2(f*len,0.)); acc+=c*w; n+=w; }
    float a=acc.a/n*2.1;
    if(a>b+.08){ vec3 c=acc.rgb/max(acc.a,.001); c=floor(c*4.+b2_)/4.; col=vec4(c,1.); }
  }
  float sharp=step(b,uSharp);
  vec4 sn=snail(mix(Q,P,sharp));
  if(sharp<.5){ sn.rgb=floor(sn.rgb/max(sn.a,.001)*5.+b2_*.98)/5.; sn.a=step(.5,sn.a); sn.rgb*=sn.a; }
  sn*=step(b,uOut.y);
  col=sn+col*(1.-sn.a);
  gl_FragColor=col;
}`

export type Racer = {
  /** centre and width of the snail, px */
  x: number; y: number; w: number
  /** forward lean, height, length */
  lean: number; tall: number; long: number
  /** how far the body is out of the shell, and how solid it is */
  out: number; solid: number
  sharp: number; wind: number; blink: number
  /** wordmark: left, top, width */
  logo: [number, number, number]
  /** how far the letters have been laid, the length of the hot wake, its pull, and the second line */
  front: number; wake: number; pull: number; sub: number
  /** a point on the logo, where it sits on screen, and how big everything is */
  from: [number, number]; to: [number, number]; big: number
  fade: number
  /** the way out: how far the camera is in, how deep the letters are, its speed, where the glint is */
  cam: [number, number, number, number]
}
const load = (src: string) => new Promise<HTMLImageElement>((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = no; i.src = src })

export async function createRacer(canvas: HTMLCanvasElement) {
  const art = await Promise.all([load('/brand/snail.png'), load('/brand/turbo-ink.png')])
  const gl = canvas.getContext('webgl', { alpha: true, premultipliedAlpha: true, antialias: false })
  const pr = gl && program(gl, FRAG)
  if (!gl || !pr) return null
  gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true)
  art.forEach((img, i) => {
    gl.activeTexture(gl.TEXTURE0 + i); gl.bindTexture(gl.TEXTURE_2D, gl.createTexture())
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, img)
    for (const k of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T]) gl.texParameteri(gl.TEXTURE_2D, k, gl.CLAMP_TO_EDGE)
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR)
  })
  const u = Object.fromEntries(['uRes', 'uCell', 'uSnail', 'uInk', 'uS', 'uPose', 'uOut', 'uSharp', 'uWind', 'uBlink', 'uL', 'uFront', 'uZoom', 'uFade', 'uBig', 'uCam'].map((n) => [n, gl.getUniformLocation(pr, n)]))
  gl.uniform1i(u.uSnail, 0); gl.uniform1i(u.uInk, 1)
  return {
    /** `d` is device pixels per CSS pixel, `cell` a cell in CSS pixels */
    draw(r: Racer, d: number, cell: number) {
      gl.viewport(0, 0, canvas.width, canvas.height)
      gl.uniform2f(u.uRes, canvas.width, canvas.height); gl.uniform1f(u.uCell, Math.round(cell * d))
      gl.uniform4f(u.uS, r.x * d, r.y * d, r.w * d, 0); gl.uniform4f(u.uPose, r.lean, r.tall, r.long, 0)
      gl.uniform2f(u.uOut, r.out, r.solid); gl.uniform1f(u.uSharp, r.sharp); gl.uniform1f(u.uWind, r.wind * d); gl.uniform1f(u.uBlink, r.blink)
      gl.uniform3f(u.uL, r.logo[0] * d, r.logo[1] * d, r.logo[2] * d); gl.uniform4f(u.uFront, r.front * d, r.wake * d, r.pull * d, r.sub)
      gl.uniform4f(u.uZoom, r.from[0] * d, r.from[1] * d, r.to[0] * d, r.to[1] * d); gl.uniform1f(u.uBig, r.big); gl.uniform1f(u.uFade, r.fade); gl.uniform4f(u.uCam, ...r.cam)
      gl.drawArrays(gl.TRIANGLES, 0, 3)
    },
    destroy() { gl.getExtension('WEBGL_lose_context')?.loseContext() },
  }
}
