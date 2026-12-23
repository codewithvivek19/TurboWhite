/**
 * The site's one dither. A fixed grid of cells, each a single tone from a short ladder; an ordered 8x8 threshold
 * decides which of the two nearest tones a cell takes. Canvases are drawn at one pixel per cell and enlarged by a
 * whole number of device pixels, so every cell is a crisp square and the whole thing costs very little to draw.
 */
export const CELL = 2

export const BAYER = `
float b2(vec2 a){ a=floor(a); return fract(a.x/2.+a.y*a.y*.75); }
float bayer(vec2 a){ a=mod(floor(a),8.); return b2(a*.25)/16.+b2(a*.5)*.25+b2(a)+.0078; }
float h21(vec2 p){ p=fract(p*vec2(123.34,456.21)); p+=dot(p,p+45.32); return fract(p.x*p.y); }
float noise(vec2 p){ vec2 i=floor(p), f=fract(p); f=f*f*(3.-2.*f);
  return mix(mix(h21(i),h21(i+vec2(1,0)),f.x),mix(h21(i+vec2(0,1)),h21(i+vec2(1,1)),f.x),f.y); }
float fbm(vec2 p){ float a=.5,s=0.; for(int i=0;i<4;i++){ s+=a*noise(p); p=mat2(1.62,1.18,-1.18,1.62)*p+7.1; a*=.5; } return s; }`

/** Sizes a canvas to its box in whole cells. Returns the size of a cell in CSS pixels. */
export function fitCells(c: HTMLCanvasElement, w: number, h: number, cell = CELL) {
  const dpr = window.devicePixelRatio || 1, side = Math.max(2, Math.round(cell * dpr)) / dpr
  const cols = Math.max(1, Math.ceil(w / side)), rows = Math.max(1, Math.ceil(h / side))
  if (c.width !== cols) c.width = cols
  if (c.height !== rows) c.height = rows
  c.style.width = `${cols * side}px`; c.style.height = `${rows * side}px`; c.style.imageRendering = 'pixelated'
  return side
}
export const rgb = (hex: string): [number, number, number] => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255) as [number, number, number]
