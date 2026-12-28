import { Vector3 } from 'three'

/**
 * Paints the surfaces of the objects in `src/components/brand/things3d.ts`: print, seams, grain and wear, all drawn in code. Run once by
 * `scripts/things/bake.mjs`, which saves them to `public/things`, so a visitor's phone never has to.
 */
const canvas = (w: number, h = w) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return [c, c.getContext('2d', { willReadFrequently: true })!] as const }
const rnd = (s: number) => () => ((s = (s * 16807) % 2147483647) - 1) / 2147483646
/** Fine, uneven grain over a flat tone: the base of every surface that isn't polished. */
function grain(g: CanvasRenderingContext2D, w: number, h: number, amount: number, seed = 7) {
  const d = g.getImageData(0, 0, w, h), r = rnd(seed)
  for (let i = 0; i < d.data.length; i += 4) { const n = (r() + r() - 1) * amount; d.data[i] += n; d.data[i + 1] += n; d.data[i + 2] += n }
  g.putImageData(d, 0, 0)
}
/** Hairline scratches and tiny knocks, as anything handled for a year has. */
function wear(g: CanvasRenderingContext2D, w: number, h: number, n: number, ink: string, seed = 3) {
  const r = rnd(seed); g.save(); g.strokeStyle = ink; g.fillStyle = ink; g.lineCap = 'round'
  for (let i = 0; i < n; i++) {
    const x = r() * w, y = r() * h, a = r() * 6.3, l = (0.01 + r() * r() * 0.12) * w
    g.globalAlpha = 0.1 + r() * 0.35; g.lineWidth = 0.4 + r() * 1.1
    g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + Math.cos(a) * l * 0.5 + r() * 6, y + Math.sin(a) * l * 0.5, x + Math.cos(a) * l, y + Math.sin(a) * l); g.stroke()
    if (i % 3 === 0) { g.beginPath(); g.arc(r() * w, r() * h, 0.5 + r() * 1.6, 0, 7); g.fill() }
  }
  g.restore()
}

type Print = { name: string; acc: string; font?: string; draw?: (g: CanvasRenderingContext2D, size: number, ink: string) => void }
const SPOTS = 6, SPOT = 0.235
function chipMaps(p?: Print) {
  const S = 1024, R = S / 2, [c, g] = canvas(S), [b, h] = canvas(S), body = '#1c1918', spot = p?.acc ?? '#e8660c', inlay = 0.6
  g.fillStyle = body; g.fillRect(0, 0, S, S)
  h.fillStyle = '#808080'; h.fillRect(0, 0, S, S)
  for (let i = 0; i < SPOTS; i++) {
    const a = (i / SPOTS) * Math.PI * 2
    g.save(); g.translate(R, R); g.rotate(a); g.fillStyle = spot; g.beginPath(); g.moveTo(R * 0.8, -R * SPOT * 0.8); g.lineTo(R * 1.1, -R * SPOT); g.lineTo(R * 1.1, R * SPOT); g.lineTo(R * 0.8, R * SPOT * 0.8); g.closePath(); g.fill()
    g.fillStyle = '#efe6d8'; g.fillRect(R * 0.8, -R * 0.034, R * 0.3, R * 0.068); g.restore()
  }
  /* a moulded ring with a row of short bars, pressed in */
  for (const [r0, w] of [[0.765, 0.012], [0.64, 0.014]]) { h.strokeStyle = '#383838'; h.lineWidth = R * w; h.beginPath(); h.arc(R, R, R * r0, 0, 7); h.stroke(); h.strokeStyle = '#b4b4b4'; h.lineWidth = R * 0.006; h.beginPath(); h.arc(R, R, R * (r0 - 0.012), 0, 7); h.stroke() }
  for (let i = 0; i < 60; i++) { h.save(); h.translate(R, R); h.rotate((i / 60) * Math.PI * 2); h.fillStyle = '#5a5a5a'; h.fillRect(R * 0.68, -R * 0.008, R * 0.05, R * 0.016); h.restore() }
  grain(g, S, S, 16, 11)
  /* the inlay: laid paper with the print on it, set a hair below the clay */
  g.save(); g.beginPath(); g.arc(R, R, R * inlay, 0, 7); g.clip(); g.fillStyle = '#f1e9dc'; g.fillRect(0, 0, S, S)
  g.strokeStyle = spot; g.lineWidth = R * 0.03; g.beginPath(); g.arc(R, R, R * 0.555, 0, 7); g.stroke(); g.lineWidth = R * 0.006; g.beginPath(); g.arc(R, R, R * 0.52, 0, 7); g.stroke()
  g.translate(R, R)
  if (p) {
    if (p.draw) { g.save(); g.translate(0, -R * 0.15); p.draw(g, R * 0.4, '#1c1614'); g.restore() }
    g.fillStyle = '#1c1614'; g.textAlign = 'center'; g.textBaseline = 'middle'
    let px = R * 0.24; g.font = `800 ${px}px ${p.font ?? 'Turbo Display'}`; px *= Math.min(1, (R * 0.86) / g.measureText(p.name).width); g.font = `800 ${px}px ${p.font ?? 'Turbo Display'}`
    g.fillText(p.name, 0, p.draw ? R * 0.19 : 0)
  } else { g.fillStyle = '#1c1614'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = `800 ${R * 0.4}px 'Turbo Display'`; g.fillText('100', 0, R * 0.02) }
  g.restore()
  h.fillStyle = '#6e6e6e'; h.beginPath(); h.arc(R, R, R * inlay, 0, 7); h.fill(); h.strokeStyle = '#2a2a2a'; h.lineWidth = R * 0.012; h.beginPath(); h.arc(R, R, R * inlay, 0, 7); h.stroke()
  grain(h, S, S, 26, 5); wear(g, S, S, 90, '#c9bdb0'); wear(h, S, S, 120, '#303030', 9)
  const [q, k] = canvas(512); k.fillStyle = '#b4b4b4'; k.fillRect(0, 0, 512, 512); k.fillStyle = '#6c6c6c'; k.beginPath(); k.arc(256, 256, 256 * inlay, 0, 7); k.fill(); grain(k, 512, 512, 40, 21); wear(k, 512, 512, 70, '#e6e6e6', 13)
  /* the edge carries the same spots right through the clay */
  const [e, f] = canvas(2048, 64); f.fillStyle = body; f.fillRect(0, 0, 2048, 64)
  for (let i = 0; i < SPOTS; i++) for (const o of [0, 2048]) { const x = (i / SPOTS) * 2048 + o, w = (SPOT / Math.PI) * 1024; f.fillStyle = spot; f.fillRect(x - w, 0, w * 2, 64); f.fillStyle = '#efe6d8'; f.fillRect(x - 11, 0, 22, 64) }
  for (let i = 0; i < SPOTS; i++) { const w = (SPOT / Math.PI) * 1024; if (!i) { f.fillStyle = spot; f.fillRect(0, 0, w, 64); f.fillStyle = '#efe6d8'; f.fillRect(0, 0, 11, 64) } }
  grain(f, 2048, 64, 18, 4)
  return { c: c, b: b, q: q, e: e }
}
function ballMaps(W: number) {
  const H = W / 2, f = (1 + Math.sqrt(5)) / 2, pent: Vector3[] = [], hex: Vector3[] = []
  for (const a of [-1, 1]) for (const b of [-f, f]) pent.push(new Vector3(0, a, b), new Vector3(a, b, 0), new Vector3(b, 0, a))
  for (let i = 0; i < 12; i++) for (let j = i + 1; j < 12; j++) for (let k = j + 1; k < 12; k++) if (pent[i].distanceTo(pent[j]) < 2.1 && pent[j].distanceTo(pent[k]) < 2.1 && pent[i].distanceTo(pent[k]) < 2.1) hex.push(pent[i].clone().add(pent[j]).add(pent[k]).normalize())
  const F = [...pent.map((v) => ({ n: v.clone().normalize(), d: 2.32744, p: 1 })), ...hex.map((n) => ({ n, d: 2.26728, p: 0 }))]
  const [c, g] = canvas(W, H), [b, h] = canvas(W, H), [q, k] = canvas(W, H), I = g.createImageData(W, H), J = h.createImageData(W, H), K = k.createImageData(W, H), r = rnd(5)
  const cells = Array.from({ length: 64 * 64 }, () => [r(), r()])
  for (let y = 0; y < H; y++) {
    const th = (y + 0.5) / H * Math.PI, sy = Math.sin(th), cy = Math.cos(th)
    for (let x = 0; x < W; x++) {
      const ph = (x + 0.5) / W * Math.PI * 2, X = -Math.cos(ph) * sy, Z = Math.sin(ph) * sy
      let a = 0, s = 0, who = 0, who2 = 0
      for (let i = 0; i < 32; i++) { const n = F[i].n, v = (X * n.x + cy * n.y + Z * n.z) / F[i].d; if (v > a) { s = a; who2 = who; a = v; who = i } else if (v > s) { s = v; who2 = i } }
      void who2
      const edge = (a - s) * 6.2, seam = Math.min(1, edge / 0.052), puff = Math.min(1, edge / 0.36)
      /* pebbled synthetic leather */
      const px = X * 46 + 80, py = cy * 46 + 80, pz = Z * 46, ux = px + pz * 0.7, uy = py - pz * 0.7, ix = Math.floor(ux), iy = Math.floor(uy); let near = 9
      for (let i = -1; i < 2; i++) for (let j = -1; j < 2; j++) { const q0 = cells[(((ix + i) & 63) << 6) | ((iy + j) & 63)], dx = ix + i + q0[0] - ux, dy = iy + j + q0[1] - uy; near = Math.min(near, dx * dx + dy * dy) }
      const peb = Math.min(1, near * 1.6), dirt = 0.5 + 0.5 * Math.sin(X * 3.1 + 1) * Math.sin(cy * 4.3 + Z * 2.2), n = (r() - 0.5) * 5, o = (y * W + x) * 4, black = F[who].p
      const tone = black ? [27, 26, 27] : [233, 229, 221], shade = (0.42 + 0.58 * seam) * (black ? 1 : 1 - 0.1 * dirt * (1 - puff * 0.6) - 0.05 * dirt)
      for (let i = 0; i < 3; i++) I.data[o + i] = tone[i] * shade * (i === 2 && !black ? 1 - 0.05 * dirt : 1) + n
      const hgt = 30 + 150 * Math.pow(seam, 0.7) + 48 * Math.sqrt(puff) - (black ? 20 : 15) * peb
      J.data[o] = J.data[o + 1] = J.data[o + 2] = hgt; const ro = (black ? 128 : 116) + dirt * 26 + peb * 16 + n * 2; K.data[o] = K.data[o + 1] = K.data[o + 2] = ro
      I.data[o + 3] = J.data[o + 3] = K.data[o + 3] = 255
    }
  }
  g.putImageData(I, 0, 0); h.putImageData(J, 0, 0); k.putImageData(K, 0, 0)
  wear(g, W, H, 60, '#7d7468', 8)
  return { c: c, b: b, q: q }
}
function lottoMaps(n = '24') {
  const W = 1024, H = 512, [c, g] = canvas(W, H), [q, k] = canvas(W, H)
  g.fillStyle = '#efe9dd'; g.fillRect(0, 0, W, H); grain(g, W, H, 5, 3)
  for (const x of [W * 0.25, W * 0.75]) {
    g.save(); g.translate(x, H / 2); g.strokeStyle = '#d9590b'; g.lineWidth = 9; g.beginPath(); g.arc(0, 0, 92, 0, 7); g.stroke()
    g.fillStyle = '#1b1614'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = "700 118px 'Schibsted Grotesk', sans-serif"; g.fillText(n, 0, 6); g.fillRect(-26, 56, 52, 7); g.restore()
  }
  wear(g, W, H, 60, '#b3a797', 17)
  k.fillStyle = '#4c4c4c'; k.fillRect(0, 0, W, H); grain(k, W, H, 14, 9); wear(k, W, H, 130, '#a8a8a8', 23)
  return { c, b: null, q }
}

const spade = (g: CanvasRenderingContext2D, x: number, y: number, s: number) => {
  g.save(); g.translate(x, y); g.scale(s, s); g.beginPath(); g.moveTo(0, -1)
  g.bezierCurveTo(0.12, -0.62, 0.86, -0.22, 0.86, 0.26); g.bezierCurveTo(0.86, 0.72, 0.26, 0.82, 0.07, 0.42); g.bezierCurveTo(0.1, 0.74, 0.2, 0.9, 0.38, 0.98)
  g.lineTo(-0.38, 0.98); g.bezierCurveTo(-0.2, 0.9, -0.1, 0.74, -0.07, 0.42); g.bezierCurveTo(-0.26, 0.82, -0.86, 0.72, -0.86, 0.26); g.bezierCurveTo(-0.86, -0.22, -0.12, -0.62, 0, -1); g.fill(); g.restore()
}
function cardMaps(p?: Print) {
  const W = 716, H = 1000, [f, g] = canvas(W, H), [k, h] = canvas(W, H), [b, q] = canvas(256), acc = p?.acc ?? '#d9590b'
  g.fillStyle = '#f6f1e7'; g.fillRect(0, 0, W, H); g.fillStyle = '#17120f'
  spade(g, W / 2, H / 2, 178)
  for (const turn of [0, Math.PI]) { g.save(); g.translate(W / 2, H / 2); g.rotate(turn); g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = '700 118px Georgia, serif'; g.fillText('A', -W / 2 + 74, -H / 2 + 88); spade(g, -W / 2 + 74, -H / 2 + 196, 36); g.restore() }
  grain(g, W, H, 5)
  /* the back: a woven field of fine lines, a clear border, the house's name in the middle */
  h.fillStyle = '#f6f1e7'; h.fillRect(0, 0, W, H); h.save(); h.beginPath(); h.roundRect(44, 44, W - 88, H - 88, 22); h.clip(); h.fillStyle = acc; h.fillRect(0, 0, W, H)
  h.strokeStyle = '#f6f1e7'; h.globalAlpha = 0.5; h.lineWidth = 2.4; for (let i = -H; i < W + H; i += 22) { h.beginPath(); h.moveTo(i, 0); h.lineTo(i + H, H); h.moveTo(i + H, 0); h.lineTo(i, H); h.stroke() }
  h.globalAlpha = 1; h.fillStyle = '#f6f1e7'; for (let y = 0, r = 0; y < H + 22; y += 11, r++) for (let x = (r % 2) * 11; x < W + 22; x += 22) { h.beginPath(); h.arc(x, y, 2.5, 0, 7); h.fill() }
  h.restore()
  h.lineWidth = 3; h.strokeStyle = acc; h.beginPath(); h.roundRect(32, 32, W - 64, H - 64, 28); h.stroke()
  h.fillStyle = '#f6f1e7'; h.beginPath(); h.ellipse(W / 2, H / 2, 232, 232, 0, 0, 7); h.fill(); h.strokeStyle = acc; h.lineWidth = 5; h.beginPath(); h.arc(W / 2, H / 2, 216, 0, 7); h.stroke()
  h.save(); h.translate(W / 2, H / 2); h.fillStyle = '#17120f'; h.textAlign = 'center'; h.textBaseline = 'middle'
  if (p) { if (p.draw) { h.save(); h.translate(0, -58); p.draw(h, 150, '#17120f'); h.restore() } let px = 86; h.font = `800 ${px}px ${p.font ?? 'Turbo Display'}`; px *= Math.min(1, 350 / h.measureText(p.name).width); h.font = `800 ${px}px ${p.font ?? 'Turbo Display'}`; h.fillText(p.name, 0, p.draw ? 74 : 4) } else spade(h, 0, -6, 104)
  h.restore(); grain(h, W, H, 6, 12)
  q.fillStyle = '#808080'; q.fillRect(0, 0, 256, 256); for (let y = 0; y < 256; y += 8) for (let x = 0; x < 256; x += 8) { q.fillStyle = (x + y) % 16 ? '#8a8a8a' : '#767676'; q.fillRect(x, y, 7, 7) }
  return { f: f, k: k, t: b }
}

/** Height in red and roughness in green, so one picture does both jobs. */
function pack(b: HTMLCanvasElement | null, q: HTMLCanvasElement, w: number, h: number) {
  const [o, g] = canvas(w, h), [x, y] = canvas(w, h), [z, v] = canvas(w, h), d = g.createImageData(w, h)
  y.fillStyle = '#808080'; y.fillRect(0, 0, w, h); if (b) y.drawImage(b, 0, 0, w, h); v.drawImage(q, 0, 0, w, h); void x; void z
  const B = y.getImageData(0, 0, w, h).data, Q = v.getImageData(0, 0, w, h).data
  for (let i = 0; i < d.data.length; i += 4) { d.data[i] = B[i]; d.data[i + 1] = Q[i]; d.data[i + 2] = 128; d.data[i + 3] = 255 }
  g.putImageData(d, 0, 0); return o
}
const fit = (c: HTMLCanvasElement, w: number, h: number) => { const [o, g] = canvas(w, h); g.imageSmoothingQuality = 'high'; g.drawImage(c, 0, 0, w, h); return o }
export function all(): Record<string, HTMLCanvasElement> {
  const a = chipMaps(), b = ballMaps(2048), l = lottoMaps(), k = cardMaps()
  return { 'chip-c': a.c, 'chip-m': pack(a.b, a.q, 1024, 1024), 'chip-e': a.e, 'ball-c': fit(b.c, 1792, 896), 'ball-m': pack(b.b, b.q, 1792, 896), 'lotto-c': l.c, 'lotto-m': pack(null, l.q, 512, 256), 'card-f': fit(k.f, 573, 800), 'card-k': fit(k.k, 573, 800) }
}
