import { createContext, useContext, useEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react'
import clsx from 'clsx'
import Monogram from '../brand/Monogram'
import { KIT, OWN_MARKS, readable, type Brand, type Mark } from '../../lib/brand'

export type { Brand }
/** Fictional operators used across the site. Each has its own mark, lettering, corners, colour and theme. */
export const BRANDS: Brand[] = [
  { name: 'Your brand', acc: '#e2470f', mark: 'letter', dark: true },
  { name: 'Nordhall', acc: '#0f9a62', mark: 'petals', dark: true },
  { name: 'Ostra', acc: '#3b46f1', mark: 'halves' },
  { name: 'Solenne', acc: '#f2b632', mark: 'rays', dark: true },
  { name: 'Parlor Nine', acc: '#ff5a36', mark: 'slant', dark: true },
]
export const BrandScope = createContext<Brand>(BRANDS[0])
export const money = (n: number, d = 2) => `$${n.toLocaleString('en-US', { minimumFractionDigits: d, maximumFractionDigits: d })}`

const MARKS: Partial<Record<Mark, ReactNode>> = {
  halves: <path d="M11 2a10 10 0 0 0 0 20V2Zm2 4.500a5.500 5.500 0 0 1 0 11v-11Z" />,
  petals: <path d="M2 2h9.200v9.200A9.200 9.200 0 0 1 2 2Zm20 0h-9.200v9.200A9.200 9.200 0 0 0 22 2ZM2 22h9.200v-9.200A9.200 9.200 0 0 0 2 22Zm20 0h-9.200v-9.200A9.200 9.200 0 0 1 22 22Z" />,
  rays: <g>{Array.from({ length: 12 }, (_, i) => <path key={i} d="M11 1.500h2l-.45 7h-1.100l-.45-7Z" transform={`rotate(${i * 30} 12 12)`} />)}</g>,
  slant: <path d="M1.500 21 6 9h5L6.500 21h-5ZM9 21l6.800-18h5L14 21H9Zm9.200 0 1.900-5h2.900l-1.900 5h-2.900Z" />,
  rings: <path fillRule="evenodd" d="M8.500 4.500a7.500 7.500 0 0 1 3.500.870 7.500 7.500 0 1 1 0 13.260A7.500 7.500 0 1 1 8.500 4.500ZM12 8.300a5.300 5.300 0 0 0 0 7.400 5.300 5.300 0 0 0 0-7.400Z" />,
}
/** The logo on its own: no tile behind it. `ink` overrides the colour when the surface is not an app screen. */
export function BrandMark({ brand, className = 'h-8 w-8', ink }: { brand: Brand; className?: string; ink?: string }) {
  return (
    <span className={clsx('grid shrink-0 place-items-center transition-colors duration-500', className)} style={{ color: ink ?? readable(brand.acc, !!brand.dark), containerType: 'size' }}>
      {brand.mark === 'letter'
        ? <span className="font-brand leading-none" style={{ fontSize: '104cqh' }}>{(brand.name.trim()[0] || 'Y').toUpperCase()}</span>
        : OWN_MARKS.includes(brand.mark) ? <Monogram name={brand.name} mark={brand.mark} />
        : <svg viewBox="0 0 24 24" fill="currentColor" className="h-full w-full" aria-hidden="true">{MARKS[brand.mark]}</svg>}
    </span>
  )
}
/** The name in that brand's own lettering. */
export const typeOf = (b: Brand, px: number): CSSProperties => { const k = KIT[b.mark]; return { fontFamily: `${k.font}, 'Schibsted Grotesk', sans-serif`, fontSize: px * k.size, fontWeight: 800, textTransform: k.up ? 'uppercase' : undefined, letterSpacing: k.track, lineHeight: 1.1 } }
export const Wordmark = ({ brand, px = 17, className }: { brand: Brand; px?: number; className?: string }) => <span className={clsx('truncate', className)} style={typeOf(brand, px)}>{brand.name.trim() || 'Your brand'}</span>

export const themeVars = (b: Brand) => {
  const mix = (p: number, c: string) => `color-mix(in oklab, ${b.acc} ${p}%, ${c})`
  const r = KIT[b.mark].r
  return {
    ...(b.dark
      ? { '--bg': mix(3, '#0a0a0b'), '--sf': mix(5, '#19191b'), '--sf2': mix(7, '#29292c'), '--tx': '#f6f5f3', '--mu': '#a3a2a4', '--ln': 'rgba(255,255,255,.13)', '--up': '#3ddc91', '--dn': '#ff7a70' }
      : { '--bg': '#fbfaf8', '--sf': '#f0eeea', '--sf2': '#e3e0da', '--tx': '#121110', '--mu': '#605d59', '--ln': '#dedad3', '--up': '#087a4b', '--dn': '#c02a20' }),
    '--r': `${r}px`, '--rs': `${Math.min(r, 14)}px`,
  }
}

export function AppBar({ balance = 240, over }: { balance?: number; over?: boolean }) {
  const b = useContext(BrandScope)
  return (
    <div className={clsx('relative z-10 flex h-[46px] items-center justify-between gap-2 px-[18px]', over && 'text-white')}>
      <span className="flex min-w-0 items-center gap-2"><BrandMark brand={b} ink={over ? '#fff' : undefined} className="h-[20px] w-[20px]" /><Wordmark brand={b} px={b.name.length > 12 ? 13.5 : 16} /></span>
      <span className="shrink-0 text-[15px] font-semibold tabular-nums tracking-[-0.02em]">{money(balance)}</span>
    </div>
  )
}

export const Main = ({ children, className, ...r }: React.ButtonHTMLAttributes<HTMLButtonElement>) => (
  <button type="button" {...r} className={clsx('h-[50px] w-full shrink-0 rounded-[var(--r)] [background:var(--fill)] text-[15.500px] font-semibold tracking-[-0.01em] text-[var(--on)] transition-[background-color,transform,opacity] duration-300 active:scale-[.98] disabled:opacity-45', className)}>{children}</button>
)
/** Text tabs with a rule under the chosen one. */
export const Tabs = <T extends string>({ items, on, set, className }: { items: readonly T[]; on: T; set: (t: T) => void; className?: string }) => (
  <div className={clsx('flex gap-5 border-b border-[var(--ln)]', className)}>{items.map((t) => <button key={t} type="button" aria-pressed={t === on} onClick={() => set(t)} className={clsx('-mb-px h-10 whitespace-nowrap border-b-2 text-[14.500px] font-semibold tracking-[-0.015em] transition-colors', t === on ? 'border-[var(--tx)]' : 'border-transparent text-[var(--mu)]')}>{t}</button>)}</div>
)

/** Runs while the element is on screen and motion is allowed. */
export function useTick(ms: number, fn: () => void) {
  const ref = useRef<HTMLDivElement>(null), cb = useRef(fn)
  cb.current = fn
  useEffect(() => {
    if (!ref.current || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    let id = 0
    const io = new IntersectionObserver((all) => { const e = all[all.length - 1];  clearInterval(id); if (e.isIntersecting) id = window.setInterval(() => cb.current(), ms) })
    io.observe(ref.current)
    return () => { io.disconnect(); clearInterval(id) }
  }, [ms])
  return ref
}

export const CREST: Record<string, [string, string, number]> = {
  Harbour: ['#1d4ed8', '#ffffff', 0], Eastgate: ['#c81e3a', '#ffd34d', 1], Northfield: ['#0f7a4c', '#ffffff', 2], 'Old Mill': ['#26262c', '#f59e0b', 3], Riverside: ['#6d28d9', '#f5d0fe', 1], Highmoor: ['#0e7490', '#e0f2fe', 0],
}
export function Crest({ team, className = 'h-10 w-10' }: { team: string; className?: string }) {
  const [a, b, k] = CREST[team]
  const id = `c${team.replace(/\W/g, '')}`
  return (
    <svg viewBox="0 0 40 44" className={className} aria-hidden="true">
      <defs><clipPath id={id}><path d="M4 5.500C10 6 15 4.500 20 1.500c5 3 10 4.500 16 4V22c0 10-7 16-16 20.500C11 38 4 32 4 22V5.500Z" /></clipPath><linearGradient id={`${id}g`} x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#fff" stopOpacity=".38" /><stop offset=".5" stopColor="#fff" stopOpacity="0" /><stop offset="1" stopOpacity=".28" /></linearGradient></defs>
      <g clipPath={`url(#${id})`}>
        <rect width="40" height="44" fill={a} />
        {k === 0 && <path d="M9 0h6v44H9zM25 0h6v44h-6z" fill={b} />}
        {k === 1 && <path d="M-4 34 34-4l8 8L4 42z" fill={b} />}
        {k === 2 && <path d="M20 0h20v22H20zM0 22h20v22H0z" fill={b} />}
        {k === 3 && <path d="M0 14h40v6H0zM0 26h40v6H0z" fill={b} />}
        <circle cx="20" cy="22" r="7.500" fill={a} stroke={b} strokeWidth="1.800" /><path d="m20 17 1.500 3.200 3.500.4-2.600 2.400.7 3.500L20 24.700l-3.100 1.800.7-3.500-2.600-2.400 3.500-.4L20 17Z" fill={b} />
        <rect width="40" height="44" fill={`url(#${id}g)`} />
      </g>
      <path d="M4 5.500C10 6 15 4.500 20 1.500c5 3 10 4.500 16 4V22c0 10-7 16-16 20.500C11 38 4 32 4 22V5.500Z" fill="none" stroke="#fff" strokeWidth="2" /><path d="M4 5.500C10 6 15 4.500 20 1.500c5 3 10 4.500 16 4V22c0 10-7 16-16 20.500C11 38 4 32 4 22V5.500Z" fill="none" stroke="rgba(0,0,0,.28)" strokeWidth=".7" />
    </svg>
  )
}

const SUITS: Record<string, string> = {
  s: 'M12 2c1 3.300 8.500 6.200 8.500 11.200 0 2.600-1.900 4.300-4.200 4.300-1.200 0-2.100-.4-2.700-1.100.2 2.200 1 3.800 2.400 5.100H8c1.400-1.300 2.200-2.900 2.400-5.100-.6.7-1.500 1.100-2.700 1.100-2.300 0-4.200-1.700-4.200-4.300C3.500 8.200 11 5.300 12 2Z',
  h: 'M12 21.500C5 16 2.500 12.500 2.500 8.500A5 5 0 0 1 12 6a5 5 0 0 1 9.500 2.500c0 4-2.500 7.500-9.500 13Z',
  d: 'M12 1.500 20 12l-8 10.500L4 12 12 1.500Z',
  c: 'M12 2a4.600 4.600 0 0 1 4 7 4.700 4.700 0 1 1-2.600 7.300c.2 2.200 1 3.800 2.400 5.200H8.200c1.400-1.400 2.200-3 2.400-5.200A4.700 4.700 0 1 1 8 9a4.600 4.600 0 0 1 4-7Z',
}
export function PlayingCard({ r, s, className }: { r: string; s: keyof typeof SUITS | string; className?: string }) {
  const red = s === 'h' || s === 'd'
  return (
    <span className={clsx('relative block h-[54px] w-[38px] rounded-[6px] bg-[linear-gradient(165deg,#fff,#f1efec)] shadow-[0_1px_0_#fff_inset,0_3px_8px_rgba(0,0,0,.4)]', red ? 'text-[#d01f2b]' : 'text-[#15161a]', className)}>
      <span className="absolute left-[5px] top-[4px] text-[16px] font-bold leading-none tracking-[-0.04em]">{r}</span>
      <svg viewBox="0 0 24 24" className="absolute left-[5px] top-[21px] h-[9px] w-[9px]" fill="currentColor" aria-hidden="true"><path d={SUITS[s]} /></svg>
      <svg viewBox="0 0 24 24" className="absolute bottom-[4px] right-[4px] h-[19px] w-[19px]" fill="currentColor" aria-hidden="true"><path d={SUITS[s]} /></svg>
    </span>
  )
}
export function useFollow() {
  const [p, setP] = useState({ x: 0.3, y: 0.2 })
  return { p, on: { onPointerMove: (e: React.PointerEvent) => { const r = e.currentTarget.getBoundingClientRect(); setP({ x: (e.clientX - r.left) / r.width, y: (e.clientY - r.top) / r.height }) } } }
}
