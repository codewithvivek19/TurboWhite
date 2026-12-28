import { initials, KIT, type Brand, type Mark } from '../../lib/brand'

/** The logos that are drawn as shapes, on a 24 unit square. */
export const SHAPES: Partial<Record<Mark, string>> = {
  halves: 'M11 2a10 10 0 0 0 0 20V2Zm2 4.500a5.500 5.500 0 0 1 0 11v-11Z',
  petals: 'M2 2h9.200v9.200A9.200 9.200 0 0 1 2 2Zm20 0h-9.200v9.200A9.200 9.200 0 0 0 22 2ZM2 22h9.200v-9.200A9.200 9.200 0 0 0 2 22Zm20 0h-9.200v-9.200A9.200 9.200 0 0 1 22 22Z',
  slant: 'M1.500 21 6 9h5L6.500 21h-5ZM9 21l6.800-18h5L14 21H9Zm9.200 0 1.900-5h2.900l-1.900 5h-2.900Z',
  rings: 'M8.500 4.500a7.500 7.500 0 0 1 3.500.870 7.500 7.500 0 1 1 0 13.260A7.500 7.500 0 1 1 8.500 4.500ZM12 8.300a5.300 5.300 0 0 0 0 7.400 5.300 5.300 0 0 0 0-7.400Z',
}
const fam = (m: Mark) => `${m === 'duo' ? KIT.dots.font : KIT[m].font}, 'Schibsted Grotesk', sans-serif`
export const markFonts = (b: Brand) => Promise.all([document.fonts.load(`800 40px ${fam(b.mark)}`, b.name), document.fonts.load(`800 40px ${KIT[b.mark].font}`, b.name + '0123456789')]).catch(() => null)

/** The operator's logo on a canvas, in one colour, for printing on things. Same drawings as `BrandMark`. */
export function paintMark(b: Brand, px: number, ink: string) {
  const c = document.createElement('canvas'); c.width = c.height = px
  const g = c.getContext('2d')!, two = initials(b.name), k = px / 24; g.scale(k, k); g.fillStyle = ink; g.textAlign = 'center'
  /* a letter set by its own ink, so it sits in the true middle */
  const letter = (ch: string, x: number, y: number, h: number, w = 99) => {
    g.save(); g.font = `800 100px ${b.mark === 'letter' ? KIT.letter.font : fam(b.mark)}`; g.textAlign = 'left'
    const m = g.measureText(ch), W = m.actualBoundingBoxLeft + m.actualBoundingBoxRight, H = m.actualBoundingBoxAscent + m.actualBoundingBoxDescent, s = Math.min(h / H, w / W)
    g.translate(x - (W * s) / 2 + m.actualBoundingBoxLeft * s, y - (H * s) / 2 + m.actualBoundingBoxAscent * s); g.scale(s, s); g.fillText(ch, 0, 0); g.restore()
  }
  const cut = (f: () => void) => { g.globalCompositeOperation = 'destination-out'; f(); g.globalCompositeOperation = 'source-over' }
  const m = b.mark
  if (SHAPES[m]) g.fill(new Path2D(SHAPES[m]!), 'evenodd')
  else if (m === 'rays') for (let i = 0; i < 12; i++) { g.save(); g.translate(12, 12); g.rotate((i * Math.PI) / 6); g.translate(-12, -12); g.fill(new Path2D('M11 1.500h2l-.45 7h-1.100l-.45-7Z')); g.restore() }
  else if (m === 'cut') { g.beginPath(); g.arc(12, 12, 12, 0, 7); g.fill(); cut(() => letter(two[0], 12, 12, 10.6, 14)) }
  else if (m === 'stripe') { letter(two[0], 12, 12, 23, 22); cut(() => [2.2, 6.1, 9.9, 13.6, 17.2].forEach((y, i) => g.fillRect(0, y, 24, [2.1, 1.75, 1.4, 1.05, 0.7][i]))) }
  else if (m === 'rosette') for (let i = 0; i < 6; i++) { g.save(); g.translate(12, 12); g.rotate((i * Math.PI) / 3); letter(two[0], 0, -7, 7.4, 8); g.restore() }
  else if (m === 'duo') { g.fillRect(0, 3, 12, 18); cut(() => letter(two[0], 6, 12, 7.8, 9)); g.fill(new Path2D('M12 3h12v18H12zM13.300 4.300v15.400h9.400V4.300z'), 'evenodd'); letter(two[1] ?? two[0], 18, 12, 7, 7.6) }
  else letter(two[0], 12, 12, 21, 22)
  if (m === 'dots') {
    const a = g.getImageData(0, 0, px, px).data, n = 13, s0 = 24 / n; g.clearRect(0, 0, 24, 24)
    for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { const X = (x + 0.5) * s0, Y = (y + 0.5) * s0; if (a[(Math.floor(Y * k) * px + Math.floor(X * k)) * 4 + 3] < 110) continue; const s = s0 * (0.5 + 0.42 * ((X + 24 - Y) / 48)); g.fillRect(X - s / 2, Y - s / 2, s, s) }
  }
  return c
}
