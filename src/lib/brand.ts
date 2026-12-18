import { useSyncExternalStore } from 'react'

/** The visitor's own brand. Typed once in the hero, then worn by the rest of the page. */
export type Mark = 'letter' | 'halves' | 'petals' | 'rays' | 'slant' | 'rings'
export type Brand = { name: string; acc: string; mark: Mark; dark?: boolean }

let brand: Brand = { name: '', acc: '#e2470f', mark: 'letter', dark: true }
const subs = new Set<() => void>()
export const setBrand = (b: Partial<Brand>) => { brand = { ...brand, ...b }; subs.forEach((f) => f()) }
export const useBrand = () => useSyncExternalStore((f) => { subs.add(f); return () => subs.delete(f) }, () => brand)

const lum = (hex: string) => {
  const [r, g, b] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255).map((v) => (v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4))
  return 0.2126 * r + 0.7152 * g + 0.0722 * b
}
/** Ink that stays readable on any brand colour. */
export const inkOn = (hex: string) => (lum(hex) > 0.36 ? '#14100e' : '#ffffff')
/** A version of the colour that can be read as text on a dark or light surface. */
export const readable = (hex: string, dark: boolean) => {
  const l = lum(hex)
  if (dark) return l < 0.22 ? `color-mix(in oklab, ${hex} ${Math.round(28 + l * 200)}%, white)` : hex
  return l > 0.19 ? `color-mix(in oklab, ${hex} 62%, #14100e)` : hex
}
export const domain = (n: string) => `${n.toLowerCase().replace(/[^a-z0-9]+/g, '') || 'yourbrand'}.com`

/** Each logo comes with its own lettering and corner radius, as a real brand kit would. */
export const KIT: Record<Mark, { font: string; size: number; up?: boolean; track?: string; r: number }> = {
  letter: { font: "'Turbo Display'", size: 1, up: true, r: 6 },
  halves: { font: "'Unbounded'", size: 0.8, track: '-0.04em', r: 999 },
  petals: { font: "'Barlow Condensed'", size: 1.26, up: true, track: '0.01em', r: 0 },
  rays: { font: "'Bricolage Grotesque'", size: 1.1, track: '-0.04em', r: 14 },
  slant: { font: "'Syne'", size: 1, track: '-0.03em', r: 3 },
  rings: { font: "'Schibsted Grotesk'", size: 1.06, track: '-0.045em', r: 999 },
}

/** Even steps around the colour wheel at matched strength, then ink. */
const toHex = (L: number, C: number, h: number) => {
  const a = C * Math.cos((h * Math.PI) / 180), b = C * Math.sin((h * Math.PI) / 180)
  const l = (L + 0.3963377774 * a + 0.2158037573 * b) ** 3, m = (L - 0.1055613458 * a - 0.0638541728 * b) ** 3, s = (L - 0.0894841775 * a - 1.291485548 * b) ** 3
  const rgb = [4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s, -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s, -0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s]
  return '#' + rgb.map((v) => Math.round(255 * Math.min(1, Math.max(0, v <= 0.0031308 ? 12.92 * v : 1.055 * v ** (1 / 2.4) - 0.055))).toString(16).padStart(2, '0')).join('')
}
export const HUES = [...Array.from({ length: 41 }, (_, i) => { const h = 28 + i * 8.4; return toHex(0.6 + 0.21 * Math.exp(-(((h - 98) / 34) ** 2)), 0.2, h) }), '#e8e1d6', '#8a7d72', '#14100e']
