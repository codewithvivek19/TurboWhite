/* The pieces of the games as flat grey shapes, 200 x 200, one hard shadow each. They are only ever seen as small type (Letters.tsx), so there is no
   fine detail: white becomes the densest mark, black the thinnest. */
type G = CanvasRenderingContext2D
const g = (v: number) => { const n = Math.round(v * 255); return `rgb(${n},${n},${n})` }
const disc = (x: G, cx: number, cy: number, r: number, v: number) => { x.fillStyle = g(v); x.beginPath(); x.arc(cx, cy, r, 0, 7); x.fill() }
const poly = (x: G, pts: number[][], v: number) => { x.fillStyle = g(v); x.beginPath(); pts.forEach(([a, b], i) => (i ? x.lineTo(a, b) : x.moveTo(a, b))); x.closePath(); x.fill() }
const word = (x: G, t: string, cx: number, cy: number, px: number, v: number, wide?: number) => { x.fillStyle = g(v); x.font = `800 ${px}px 'Schibsted Grotesk', Arial, sans-serif`; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(t, cx, cy, wide) }
const spade = (x: G, cx: number, cy: number, s: number, v: number) => {
  x.save(); x.translate(cx, cy); x.scale(s, s); x.fillStyle = g(v); x.beginPath(); x.moveTo(0, -1); x.bezierCurveTo(0.2, -0.55, 0.92, -0.2, 0.92, 0.28); x.bezierCurveTo(0.92, 0.78, 0.3, 0.8, 0.14, 0.42); x.lineTo(0.36, 1); x.lineTo(-0.36, 1); x.lineTo(-0.14, 0.42); x.bezierCurveTo(-0.3, 0.8, -0.92, 0.78, -0.92, 0.28); x.bezierCurveTo(-0.92, -0.2, -0.2, -0.55, 0, -1); x.fill(); x.restore()
}
/* the side away from the light, kept to one clean crescent */
const shade = (x: G, r: number, a: number) => { x.save(); x.globalCompositeOperation = 'source-atop'; x.fillStyle = `rgba(0,0,0,${a})`; x.beginPath(); x.rect(0, 0, 200, 200); x.arc(100 - r * 0.24, 100 - r * 0.2, r, 0, 7); x.fill('evenodd'); x.restore() }

const DRAW: Record<string, (x: G) => void> = {
  chip(x) {
    disc(x, 100, 100, 97, 0.42)
    for (let i = 0; i < 6; i++) { const a = (i / 6) * Math.PI * 2; x.fillStyle = g(1); x.beginPath(); x.arc(100, 100, 97, a - 0.24, a + 0.24); x.arc(100, 100, 70, a + 0.24, a - 0.24, true); x.fill() }
    disc(x, 100, 100, 68, 0.04); disc(x, 100, 100, 61, 0.92); word(x, '100', 100, 104, 62, 0.04, 96); shade(x, 97, 0.42)
  },
  ace(x) {
    x.fillStyle = g(1); x.beginPath(); x.roundRect(34, 6, 132, 188, 15); x.fill()
    spade(x, 100, 104, 43, 0.04); word(x, 'A', 57, 36, 42, 0.04)
    x.save(); x.translate(143, 166); x.rotate(Math.PI); word(x, 'A', 0, 0, 42, 0.04); x.restore()
    x.save(); x.globalCompositeOperation = 'source-atop'; x.fillStyle = 'rgba(0,0,0,.4)'; x.beginPath(); x.moveTo(200, 40); x.lineTo(200, 200); x.lineTo(62, 200); x.closePath(); x.globalAlpha = 0.6; x.fill(); x.restore()
  },
  football(x) {
    const P = (r: number, a: number) => [100 + r * Math.cos(a), 100 + r * Math.sin(a)], T = Math.PI * 2, o = -Math.PI / 2
    disc(x, 100, 100, 97, 1); x.save(); x.beginPath(); x.arc(100, 100, 97, 0, 7); x.clip()
    x.strokeStyle = g(0.1); x.lineWidth = 6
    for (let i = 0; i < 5; i++) {
      const a = o + (i / 5) * T
      x.beginPath(); x.moveTo(...(P(30, a) as [number, number])); x.lineTo(...(P(66, a) as [number, number])); x.stroke()
      poly(x, [P(64, a), P(80, a + 0.36), P(112, a + 0.3), P(112, a - 0.3), P(80, a - 0.36)], 0.06)
      x.beginPath(); x.moveTo(...(P(80, a + 0.36) as [number, number])); x.lineTo(...(P(70, a + T / 10) as [number, number])); x.lineTo(...(P(80, a + T / 5 - 0.36) as [number, number])); x.stroke()
    }
    poly(x, [0, 1, 2, 3, 4].map((i) => P(34, o + (i / 5) * T)), 0.06); x.restore(); shade(x, 97, 0.44)
  },
  lotto(x) { disc(x, 100, 100, 97, 0.62); disc(x, 92, 92, 58, 0.04); disc(x, 92, 92, 52, 1); word(x, '7', 92, 97, 84, 0.04); shade(x, 97, 0.5) },
  pack(x) {
    const z: number[][] = []; for (let i = 0; i <= 12; i++) z.push([38 + i * 10.4, i % 2 ? 4 : 12]); for (let i = 12; i >= 0; i--) z.push([38 + i * 10.4, i % 2 ? 196 : 188])
    poly(x, z, 0.34); x.fillStyle = g(0.96); x.fillRect(38, 12, 125, 15); x.fillRect(38, 173, 125, 15); x.fillStyle = g(0.04); x.fillRect(38, 27, 125, 4); x.fillRect(38, 169, 125, 4)
    const s: number[][] = []; for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + (i / 10) * Math.PI * 2, r = i % 2 ? 24 : 52; s.push([100 + r * Math.cos(a), 102 + r * Math.sin(a)]) }
    poly(x, s, 1); x.save(); x.globalCompositeOperation = 'source-atop'; x.fillStyle = 'rgba(0,0,0,.42)'; x.fillRect(138, 0, 60, 200); x.restore()
  },
  yes(x) {
    x.fillStyle = g(0.4); x.beginPath(); x.roundRect(2, 38, 196, 126, 12); x.fill(); x.fillStyle = g(0.04); x.fillRect(13, 49, 174, 104); x.fillStyle = g(1); x.fillRect(18, 54, 164, 94)
    word(x, 'YES', 100, 105, 84, 0.03, 146); x.fillStyle = g(0.4); x.fillRect(30, 164, 16, 36); x.fillRect(154, 164, 16, 36)
  },
  dice(x) {
    const top = [[100, 6], [184, 50], [100, 94], [16, 50]], left = [[14, 56], [97, 100], [97, 196], [14, 150]], right = [[186, 56], [103, 100], [103, 196], [186, 150]]
    poly(x, top, 1); poly(x, left, 0.68); poly(x, right, 0.3)
    const pip = (cx: number, cy: number, a: number, b: number, t: number, v: number) => { x.fillStyle = g(v); x.beginPath(); x.ellipse(cx, cy, a, b, t, 0, 7); x.fill() }
    pip(100, 50, 15, 9, 0, 0.03); for (const [u, w] of [[0.26, 0.24], [0.5, 0.5], [0.74, 0.76]]) pip(14 + 83 * u, 56 + 44 * u + 95 * w, 8, 12, -0.35, 0.03)
    for (const [u, w] of [[0.27, 0.25], [0.73, 0.25], [0.27, 0.75], [0.73, 0.75]]) pip(186 - 83 * u, 56 + 44 * u + 95 * w, 8, 12, 0.35, 0.95)
  },
}
export const drawPieces = () => Object.fromEntries(Object.entries(DRAW).map(([k, draw]) => { const c = document.createElement('canvas'); c.width = c.height = 200; draw(c.getContext('2d')!); return [k, c] }))
