import { useSyncExternalStore } from 'react'

/** The visitor's own brand. Typed once, then worn by every app, product card and back office on the site. */
export type Mark = 'letter' | 'cut' | 'stripe' | 'rosette' | 'duo' | 'dots' | 'halves' | 'petals' | 'rays' | 'slant' | 'rings'
export type Brand = { name: string; acc: string; mark: Mark; dark?: boolean }
/** Drawn from the visitor's own initials, so no two names get the same set. */
export const OWN_MARKS: Mark[] = ['letter', 'cut', 'stripe', 'rosette', 'duo', 'dots']
/** `on` once the visitor has touched it; `next` is a look about to open, counted by `turn`. */
type Store = Brand & { on: boolean; turn: number; next?: Brand }

/**
 * The colours on offer are all gradients, built the way the shell is: a dark foot, a body, a lit edge, with the hue
 * turning as it climbs. `acc` is the one tone used where a gradient can't be read, such as small text.
 */
export const BLENDS: { name: string; acc: string; run: [string, string, string, string] }[] = [
  { name: 'Ember', acc: '#e2470f', run: ['#4d0714', '#b81f12', '#f5641a', '#ffc169'] },
  { name: 'Amber', acc: '#f07004', run: ['#451505', '#ad4204', '#f5801a', '#ffc675'] },
  { name: 'Coral', acc: '#f0503f', run: ['#4a0a2c', '#c2263f', '#ff6a4d', '#ffcf9e'] },
  { name: 'Magenta', acc: '#d92672', run: ['#3a0838', '#a81563', '#f2508a', '#ffc2a6'] },
  { name: 'Violet', acc: '#8b35e0', run: ['#20094a', '#6420b8', '#b060f5', '#ffc4dc'] },
  { name: 'Cobalt', acc: '#4340ee', run: ['#130c4d', '#3129c4', '#6f6bff', '#e3bdff'] },
  { name: 'Azure', acc: '#2070ea', run: ['#081848', '#1448b8', '#3d97ff', '#b8f0ff'] },
  { name: 'Lagoon', acc: '#0b93a5', run: ['#06253f', '#076480', '#1fb9ba', '#d0f7c8'] },
  { name: 'Emerald', acc: '#0f9a62', run: ['#03251f', '#08694d', '#2bbd72', '#d8f5a0'] },
  { name: 'Lime', acc: '#8cbf26', run: ['#0d3324', '#3a7d1e', '#a5d132', '#fbf3a2'] },
  { name: 'Gold', acc: '#f2a81d', run: ['#54200a', '#b8620c', '#f7b02c', '#ffeeb0'] },
  { name: 'Sand', acc: '#d9c8ac', run: ['#3b2b20', '#8c705a', '#d3bb9b', '#fff6e6'] },
  { name: 'Graphite', acc: '#2e2928', run: ['#0b0909', '#302a29', '#77695f', '#dccfc0'] },
]
const ch = (h: string) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16))
const far = (a: string, b: string) => { const x = ch(a), y = ch(b); return x.reduce((n, v, i) => n + (v - y[i]) ** 2, 0) }
/** The gradient a colour belongs to. */
export const blendOf = (acc: string) => BLENDS.reduce((best, b) => (far(b.acc, acc) < far(best.acc, acc) ? b : best))
const mix = (a: string, b: string, t: number) => { const x = ch(a), y = ch(b); return '#' + x.map((v, i) => Math.round(v + (y[i] - v) * t).toString(16).padStart(2, '0')).join('') }
const seen: Record<string, string[]> = {}
/** Seven even tones of a gradient, dark to light: what the dither and the shell are set in. */
export const ladder = (acc: string) => { const b = blendOf(acc); return (seen[b.name] ??= Array.from({ length: 7 }, (_, i) => { const t = i / 2, n = Math.min(2, Math.floor(t)); return mix(b.run[n], b.run[n + 1], t - n) })) }
const dusk: Record<string, string[]> = {}
/** The same seven for a dark scene: the two lowest sink into the night. */
export const night = (acc: string) => (dusk[blendOf(acc).name] ??= ladder(acc).map((c, i) => (i === 0 ? '#16100e' : i === 1 ? mix('#16100e', c, 0.45) : c)))
/** The gradient for a button: it runs toward the dark or the light end, whichever keeps its label readable. */
export const fill = (acc: string) => { const b = blendOf(acc); return inkOn(acc) === '#ffffff' ? `linear-gradient(100deg, ${mix(b.run[1], acc, 0.2)}, ${acc} 80%)` : `linear-gradient(100deg, ${acc} 10%, ${mix(acc, b.run[3], 0.6)})` }
/** Everything an app needs to wear a brand's colour. */
export const skin = (acc: string, dark: boolean) => ({ '--acc': acc, '--on': inkOn(acc), '--at': readable(acc, dark), '--fill': fill(acc) })

const KEY = 'turbo-brand'
const read = (): Partial<Store> => {
  try {
    const raw = new URLSearchParams(location.search).get('brand') ?? sessionStorage.getItem(KEY)
    if (!raw) return {}
    const [name, acc, mark, tone] = raw.split('~')
    const clean = name.replace(/[\u0000-\u001f<>]/g, '').slice(0, 18).trim()
    if (!clean || !/^[0-9a-f]{6}$/i.test(acc) || !OWN_MARKS.includes(mark as Mark)) return {}
    return { name: clean, acc: blendOf(`#${acc}`).acc, mark: mark as Mark, dark: tone !== 'light', on: true }
  } catch { return {} }
}
let brand: Store = { name: '', acc: '#e2470f', mark: 'letter', dark: true, on: false, turn: 0, ...read() }
/* a look the visitor chose by hand is never overruled by a new name */
let pinned = brand.on, wait = 0, open = 0
const subs = new Set<() => void>()
const put = (b: Partial<Store>) => {
  brand = { ...brand, ...b }
  try { if (brand.name) sessionStorage.setItem(KEY, code()); else sessionStorage.removeItem(KEY) } catch { /* private window */ }
  subs.forEach((f) => f())
}
const code = () => [brand.name.trim().replace(/~/g, ''), brand.acc.slice(1), brand.mark, brand.dark ? 'dark' : 'light'].join('~')
/* a brand that arrived in a link is kept for the rest of the visit */
if (brand.name) put({})
export const brandLink = () => `${location.origin}/?brand=${encodeURIComponent(code())}`
export const useBrand = () => useSyncExternalStore((f) => { subs.add(f); return () => subs.delete(f) }, () => brand)

/** A choice made by hand: colour, logo or theme. */
export const setBrand = (b: Partial<Brand>) => { pinned = true; clearTimeout(wait); clearTimeout(open); put({ ...b, on: true, next: undefined }) }
/** A new name. Once typing pauses it is given a look of its own, unless one was already chosen. */
export const nameBrand = (name: string) => {
  clearTimeout(wait)
  if (!OWN_MARKS.includes(brand.mark)) brand = { ...brand, mark: 'letter' }
  put({ name, on: true })
  if (!pinned && name.trim().length > 1) wait = window.setTimeout(() => reveal(lookFor(name)), 650)
}
/** Opens a look with the app's own splash: the logo fills the screen, and the new colours are there when it lifts. */
const reveal = (look: Partial<Brand>) => {
  clearTimeout(open)
  const next = { name: brand.name, acc: brand.acc, mark: brand.mark, dark: brand.dark, ...look }
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) { put({ ...look, on: true }); return }
  put({ next, turn: brand.turn + 1, on: true })
  open = window.setTimeout(() => put({ ...look, next: undefined }), 620)
}
let roll = 0
export const rollBrand = () => { pinned = true; roll += 1; reveal(lookFor(brand.name || 'Your brand', roll)) }
export const clearBrand = () => { pinned = false; roll = 0; clearTimeout(wait); clearTimeout(open); if (location.search) history.replaceState(history.state, '', location.pathname + location.hash); put({ name: '', acc: '#e2470f', mark: 'letter', dark: true, on: false, next: undefined }) }

const hash = (s: string) => { let h = 2166136261; for (const c of s) h = Math.imul(h ^ c.charCodeAt(0), 16777619); h ^= h >>> 15; h = Math.imul(h, 2246822507); return (h ^ (h >>> 13)) >>> 0 }
/* some names already say what colour they are */
const SAYS: [RegExp, string][] = [
  [/gold|crown|king|queen|sun|honey|midas|bee/, 'Gold'], [/fire|flame|ember|blaze|lava|phoenix|copper|fox/, 'Ember'], [/red|ruby|cherry|dragon|devil|crimson|rose|coral/, 'Coral'],
  [/emerald|green|clover|jade|forest|shamrock|felt|mint/, 'Emerald'], [/lime|luck|lemon/, 'Lime'], [/ocean|sea|wave|aqua|marina|harbo|lagoon|tide/, 'Lagoon'], [/blue|sky|ice|north|arctic|polar|sapphire|river/, 'Azure'],
  [/royal|violet|purple|magic|mystic|galaxy|nova|cosmo/, 'Violet'], [/star|night|moon|midnight/, 'Cobalt'], [/pink|flamingo|neon|candy|tropic|miami/, 'Magenta'], [/sand|desert|dune|ivory|pearl/, 'Sand'], [/black|noir|shadow|raven|onyx/, 'Graphite'],
]
/** Same name, same look, every time. A `turn` deals it another one, never the colour it is wearing. */
export function lookFor(name: string, turn = 0): Pick<Brand, 'acc' | 'mark' | 'dark'> {
  const n = name.toLowerCase().trim(), h = hash(n + (turn ? `#${turn}` : '')), said = turn ? undefined : SAYS.find(([r]) => r.test(n))?.[1]
  const rest = BLENDS.filter((b) => !turn || b.acc !== brand.acc)
  return { acc: (BLENDS.find((b) => b.name === said) ?? rest[h % rest.length]).acc, mark: OWN_MARKS[(h >>> 9) % OWN_MARKS.length], dark: (h >>> 14) % 5 > 1 }
}
/** Initials for a monogram: first letters of two words, or the first two letters of one. */
export const initials = (n: string) => { const w = (n.trim() || 'Your brand').split(/[\s.&-]+/).filter(Boolean); return ((w[0]?.[0] ?? 'Y') + (w[1]?.[0] ?? w[0]?.[1] ?? '')).toUpperCase() }

const lum = (hex: string) => {
  const [r, g, b] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255).map((v) => (v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4))
  return 0.2126 * r + 0.7152 * g + 0.0722 * b
}
/** Ink that stays readable on any brand colour. */
export const inkOn = (hex: string) => (lum(hex) > 0.2 ? '#14100e' : '#ffffff')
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
  cut: { font: "'Unbounded'", size: 0.8, track: '-0.04em', r: 12 },
  stripe: { font: "'Barlow Condensed'", size: 1.26, up: true, track: '0.01em', r: 0 },
  rosette: { font: "'Bricolage Grotesque'", size: 1.1, track: '-0.04em', r: 14 },
  duo: { font: "'Syne'", size: 1, track: '-0.03em', r: 4 },
  dots: { font: "'Schibsted Grotesk'", size: 1.06, track: '-0.045em', r: 10 },
  halves: { font: "'Unbounded'", size: 0.8, track: '-0.04em', r: 12 },
  petals: { font: "'Barlow Condensed'", size: 1.26, up: true, track: '0.01em', r: 0 },
  rays: { font: "'Bricolage Grotesque'", size: 1.1, track: '-0.04em', r: 14 },
  slant: { font: "'Syne'", size: 1, track: '-0.03em', r: 3 },
  rings: { font: "'Schibsted Grotesk'", size: 1.06, track: '-0.045em', r: 12 },
}

/** The visitor's brand, once they have changed anything about it; a stand-in name until they type one. */
export const worn = (b: Brand & { on?: boolean }): Brand | undefined => (b.on ? { ...b, name: b.name.trim() ? b.name : 'Your brand' } : undefined)
