/**
 * Stands the app where the phone's display will be, without waiting for the phone: the same camera as `phone3d.ts`,
 * worked out by hand, so the picture is right on the first frame and the metal only has to appear around it.
 */
const DIST = 3.3, rad = Math.PI / 180
/** The display in the model's own units (one unit is the phone's height). Measured from the model by `phone3d.ts`. */
const OLED = { x0: -0.22268, x1: 0.22265, y0: -0.48303, y1: 0.48303, z: 0.03802 }

export function placeScreen(el: HTMLElement, stage: HTMLElement, v: { size: number; rx: number; ry: number; rz: number }) {
  const [a, b, c] = [-v.rx * rad, v.ry * rad, -v.rz * rad], [ca, sa, cb, sb, cc, sc] = [Math.cos(a), Math.sin(a), Math.cos(b), Math.sin(b), Math.cos(c), Math.sin(c)]
  /* turned about x, then y, then z, as three.js does it */
  const R = [[cb * cc, -cb * sc, sb], [ca * sc + sa * sb * cc, ca * cc - sa * sb * sc, -sa * cb], [sa * sc - ca * sb * cc, sa * cc + ca * sb * sc, ca * cb]]
  const sx = (OLED.x1 - OLED.x0) / 300, sy = (OLED.y1 - OLED.y0) / 649, w = stage.clientWidth / 2, h = stage.clientHeight / 2, k = v.size * DIST
  const col = (p: number[], one: number) => {
    const [x, y, z] = R.map((r) => r[0] * p[0] + r[1] * p[1] + r[2] * p[2]), far = DIST * one - z
    return [w * far + k * x, h * far - k * y, 0, far]
  }
  const U = col([sx, 0, 0], 0), V = col([0, -sy, 0], 0), O = col([OLED.x0, OLED.y1, OLED.z], 1)
  el.style.transform = `matrix3d(${[...U, ...V, 0, 0, 1, 0, ...O].map((n) => +(n / O[3]).toFixed(9)).join()})`
}
