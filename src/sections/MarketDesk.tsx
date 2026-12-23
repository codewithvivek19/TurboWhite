import { useEffect, useRef, useState, type CSSProperties } from 'react'
import { useInView, useReducedMotion } from 'motion/react'
import clsx from 'clsx'
import { Check } from 'lucide-react'
import ShellStill from '../components/brand/ShellStill'
import { fitCells } from '../components/brand/dither'
import { BRANDS, BrandMark, Wordmark } from '../components/demo/kit'
import { readable, skin, useBrand } from '../lib/brand'
import { lit } from '../lib/lit'
import type { Item } from '../products'
import { B, LINE } from './backoffice/parts'

/**
 * A market you can trade and settle. The sums are real: an order walks the book level by level, the average price is
 * what those fills cost, and each winning share pays a dollar. The numbers themselves are example data, and labelled so.
 */
const FEE = 0.02, START = 61.5, PAST = 72
const size = (c: number, n: number) => Math.round((260 + ((c * 7919 + n * 31) % 97) * 13) / 10) * 10
/* a believable month: one wave on another, ending at the opening price */
const history = () => Array.from({ length: PAST }, (_, i) => { const k = i / (PAST - 1); return 36 + 25.5 * k + Math.sin(i * 0.42) * 2.6 * (1 - k) + Math.sin(i * 0.13 + 2) * 4 * (1 - k) + Math.sin(i * 1.7) * 0.8 * (1 - k) })
type Book = { mid: number; n: number; line: number[] }
type Hold = { yes: number; no: number; cost: number }
const asks = (b: Book) => Array.from({ length: 6 }, (_, i) => Math.floor(b.mid) + 1 + i).filter((c) => c < 100).map((c) => ({ c, s: size(c, b.n) }))
const bids = (b: Book) => Array.from({ length: 6 }, (_, i) => Math.ceil(b.mid) - 1 - i).filter((c) => c > 0).map((c) => ({ c, s: size(c, b.n + 5) }))
/** Walks the book with a budget: shares bought, money spent, last price touched. */
const walk = (b: Book, side: 'yes' | 'no', money: number) => {
  let left = money, shares = 0, last = b.mid
  for (let i = 0; i < 60 && left > 0.004; i++) {
    const c = side === 'yes' ? Math.floor(b.mid) + 1 + i : Math.ceil(b.mid) - 1 - i
    if (c < 1 || c > 99) break
    const each = (side === 'yes' ? c : 100 - c) / 100, take = Math.min(size(c, side === 'yes' ? b.n : b.n + 5), left / each)
    shares += take; left -= take * each; last = c
  }
  return { shares, spent: money - left, last }
}
const money = (n: number) => `$${n.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`
const BAY = [0, 32, 8, 40, 2, 34, 10, 42, 48, 16, 56, 24, 50, 18, 58, 26, 12, 44, 4, 36, 14, 46, 6, 38, 60, 28, 52, 20, 62, 30, 54, 22, 3, 35, 11, 43, 1, 33, 9, 41, 51, 19, 59, 27, 49, 17, 57, 25, 15, 47, 7, 39, 13, 45, 5, 37, 63, 31, 55, 23, 61, 29, 53, 21]

/** The price, with the area under it set in the same dither as the sky. */
function Chart({ line, tone, done }: { line: number[]; tone: string; done?: 'yes' | 'no' }) {
  const box = useRef<HTMLDivElement>(null), cv = useRef<HTMLCanvasElement>(null), [wh, setWh] = useState([600, 300])
  useEffect(() => { const ro = new ResizeObserver(([e]) => setWh([e.contentRect.width, e.contentRect.height])); ro.observe(box.current!); return () => ro.disconnect() }, [])
  const [w, h] = wh, lo = Math.max(0, Math.min(...line) - 8), hi = Math.min(100, Math.max(...line) + 8)
  const X = (i: number) => (i / (line.length - 1)) * (w - 12), Y = (v: number) => h - ((v - lo) / (hi - lo)) * h
  useEffect(() => {
    const c = cv.current!, g = c.getContext('2d')!, cell = fitCells(c, w, h)
    g.clearRect(0, 0, c.width, c.height); g.fillStyle = getComputedStyle(c).color
    for (let x = 0; x < c.width; x++) {
      const at = Math.min(line.length - 1.001, Math.max(0, ((x * cell) / (w - 12)) * (line.length - 1))), i = Math.floor(at), top = Y(line[i] + (line[i + 1] - line[i]) * (at - i)) / cell
      if (x * cell > w - 12) break
      for (let y = Math.ceil(top); y < c.height; y++) if (0.72 * (1 - (y - top) / (c.height - top + 1)) ** 1.15 > (BAY[(y & 7) * 8 + (x & 7)] + 0.5) / 64) g.fillRect(x, y, 1, 1)
    }
    // the drawing depends on exactly these
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [line, w, h, tone])
  const last = line[line.length - 1]
  const marks = [0.25, 0.5, 0.75].map((k) => Math.round(lo + (hi - lo) * k))
  return (
    <div ref={box} className="relative h-full min-h-[220px] w-full overflow-hidden" role="img" aria-label={`Price history, now ${Math.round(last)} cents`}>
      <canvas ref={cv} className="absolute left-0 top-0 max-w-none" style={{ color: tone }} />
      <svg className="absolute inset-0 h-full w-full overflow-visible text-[13px]" aria-hidden="true">
        {marks.map((m) => <g key={m}><path d={`M0 ${Y(m)}H${w}`} stroke="var(--ln2)" /><text x={0} y={Y(m) - 6} fill="var(--c2)">{m}¢</text></g>)}
        <path d={line.map((v, i) => `${i ? 'L' : 'M'}${X(i).toFixed(1)} ${Y(v).toFixed(1)}`).join('')} fill="none" stroke={tone} strokeWidth="2.500" strokeLinejoin="round" />
        {!done && <><circle cx={X(line.length - 1)} cy={Y(last)} r="11" fill={tone} opacity=".22" /><circle cx={X(line.length - 1)} cy={Y(last)} r="5" fill={tone} /></>}
      </svg>
    </div>
  )
}

export default function MarketDesk() {
  const own = useBrand(), brand = own.name.trim() ? own : BRANDS[2], calm = useReducedMotion()
  const ref = useRef<HTMLDivElement>(null), seen = useInView(ref, { amount: 0.25 })
  const fresh = (): Book => ({ mid: START, n: 0, line: history() })
  const [b, setB] = useState<Book>(fresh), [hold, setHold] = useState<Hold>({ yes: 0, no: 0, cost: 0 })
  const [side, setSide] = useState<'yes' | 'no'>('yes'), [amt, setAmt] = useState(100), [vol, setVol] = useState(184200), [end, setEnd] = useState<'yes' | 'no'>(), [say, setSay] = useState('')
  /* other people trade too, a little at a time, around where the price is */
  useEffect(() => {
    if (!seen || end || calm) return
    const id = setInterval(() => {
      setB((x) => { const mid = Math.min(95.5, Math.max(4.5, x.mid + [0, 0, 1, -1, 1, -1, 0][Math.floor(Math.random() * 7)])); return { mid, n: x.n + 1, line: [...x.line.slice(1), mid] } })
      setVol((v) => v + Math.round(20 + Math.random() * 240))
    }, 1700)
    return () => clearInterval(id)
  }, [seen, end, calm])
  const q = walk(b, side, amt), avg = q.shares ? q.spent / q.shares : 0, tone = readable(brand.acc, true), red = '#ff9a8a'
  const A = asks(b), D = bids(b), big = Math.max(...A.map((x) => x.s), ...D.map((x) => x.s))
  const held = hold.yes + hold.no > 0, worth = (hold.yes * (D[0]?.c ?? 0) + hold.no * (100 - (A[0]?.c ?? 100))) / 100, pays = end === 'yes' ? hold.yes : hold.no
  const buy = () => {
    setHold((p) => ({ ...p, [side]: p[side] + q.shares, cost: p.cost + q.spent })); setVol((v) => v + Math.round(q.spent))
    setB((x) => { const mid = Math.min(98.5, Math.max(1.5, side === 'yes' ? q.last - 0.5 : q.last + 0.5)); return { mid, n: x.n + 1, line: [...x.line.slice(1), mid] } })
    setSay(`Bought ${q.shares.toFixed(0)} ${side === 'yes' ? 'Yes' : 'No'} at ${(avg * 100).toFixed(1)}¢`)
  }
  const settle = (r: 'yes' | 'no') => { setEnd(r); setB((x) => ({ ...x, mid: r === 'yes' ? 99.5 : 0.5, line: [...x.line.slice(1), r === 'yes' ? 100 : 0] })); setSay('') }
  const reset = () => { setB(fresh()); setHold({ yes: 0, no: 0, cost: 0 }); setEnd(undefined); setSay(''); setVol(184200) }
  const Level = ({ c, s, up }: { c: number; s: number; up?: boolean }) => (
    <li className="relative grid h-8 grid-cols-2 items-center px-5 text-[14.500px] tabular-nums sm:px-6"><span className="absolute inset-y-[3px] right-0 transition-[width] duration-500" style={{ width: `${(s / big) * 78}%`, background: up ? red : tone, opacity: 0.16 }} /><span className="relative font-semibold" style={{ color: up ? red : tone }}>{c}¢</span><span className="relative text-right text-[var(--c2)]">{s.toLocaleString('en-US')}</span></li>
  )

  return (
    <section id="try" data-sky="night" className="relative scroll-mt-0 pb-[420px] pt-[400px] text-bone [--dawn:340] [--dusk:340] lg:pb-[540px] lg:pt-[560px] lg:[--dawn:470] lg:[--dusk:470]">
      <div className="wrap">
        <div className="grid gap-6 lg:grid-cols-[1.25fr_1fr] lg:items-end lg:gap-16">
          <h2 className="t-section max-w-[13ch]">Trade one yourself.</h2>
          <p className="copy-lg max-w-[32rem] !text-bone/80"><strong className="!text-bone">Buy a side and the price moves.</strong> Then settle the market and see who gets paid.</p>
        </div>
      </div>
      <div ref={ref} className="mt-10 px-3 sm:px-8 lg:mt-16 lg:px-[3.250rem]">
        <div {...lit} className="edge relative mx-auto max-w-[1256px] rounded-[18px] bg-[#050302] p-[6px] shadow-[0_0_0_1px_rgba(255,236,220,.16),0_80px_120px_-40px_rgba(0,0,0,.9),0_24px_50px_-20px_rgba(0,0,0,.7)] lg:rounded-[22px] lg:p-[9px]">
          <div className="app console overflow-hidden rounded-[13px] bg-[#14100e] text-[var(--c1)]" style={{ ...skin(brand.acc, true) } as CSSProperties}>
            <header className={clsx('flex flex-wrap items-center gap-x-10 gap-y-5 border-b px-5 py-6 sm:px-7', LINE)}>
              <div className="min-w-0 flex-1 basis-[320px]">
                <p className="flex items-center gap-2 text-[15px] text-[var(--c2)]"><BrandMark brand={{ ...brand, dark: true }} className="h-5 w-5" /><Wordmark brand={{ ...brand, dark: true }} px={14} /></p>
                <h3 className="mt-3 text-[clamp(1.400rem,2.200vw,1.850rem)] font-semibold leading-[1.15] tracking-[-0.035em]">Will the new metro line open by June?</h3>
              </div>
              <dl className="flex gap-8 tabular-nums [&_dt]:whitespace-nowrap max-[379px]:gap-4 max-[379px]:[&_dd]:text-[18px]">{[['Yes', end ? (end === 'yes' ? '$1.00' : '$0.00') : `${Math.round(b.mid)}¢`], ['Traded', `$${vol.toLocaleString('en-US')}`], ['Your 2% fee', `$${Math.round(vol * FEE).toLocaleString('en-US')}`]].map(([t, v]) => <div key={t}><dt className="text-[14px] text-[var(--c2)]">{t}</dt><dd className="mt-1.5 text-[22px] font-semibold leading-none tracking-[-0.04em] sm:text-[26px]">{v}</dd></div>)}</dl>
            </header>
            <div className="grid lg:grid-cols-[minmax(0,1fr)_230px_316px]">
              <div className="flex h-[300px] flex-col p-5 sm:p-7 lg:h-[500px]"><Chart line={b.line} tone={tone} done={end} /></div>
              <div className={clsx('border-t py-5 max-lg:order-3 lg:border-l lg:border-t-0', LINE)}>
                <p className="grid grid-cols-2 px-5 pb-2 text-[14px] text-[var(--c2)] sm:px-6"><span>Price</span><span className="text-right">Shares</span></p>
                <ul aria-label="People selling Yes" className={clsx('transition-opacity', end && 'opacity-30')}>{[...A].reverse().map((x) => <Level key={x.c} {...x} up />)}</ul>
                <p className={clsx('my-2 flex items-baseline justify-between border-y px-5 py-3 sm:px-6', LINE)}><span className="text-[22px] font-semibold leading-none tracking-[-0.04em] tabular-nums">{b.mid.toFixed(1)}¢</span><span className="text-[14px] text-[var(--c2)]">midpoint</span></p>
                <ul aria-label="People buying Yes" className={clsx('transition-opacity', end && 'opacity-30')}>{D.map((x) => <Level key={x.c} {...x} />)}</ul>
              </div>
              <div className={clsx('flex flex-col border-t bg-[var(--s1)] p-5 sm:p-7 lg:border-l lg:border-t-0', LINE)}>
                {end ? (
                  <div className="flex flex-1 flex-col" aria-live="polite">
                    <p className="text-[15px] text-[var(--c2)]">Settled as {end === 'yes' ? 'Yes' : 'No'}</p>
                    <p className="mt-2 text-[44px] font-semibold leading-none tracking-[-0.055em] tabular-nums">{money(pays)}</p>
                    <p className="mt-3 text-[15.500px] leading-snug text-[var(--c2)]">{held ? `${pays.toFixed(0)} winning shares at $1 each. You paid ${money(hold.cost)}.` : 'You held no shares in this one.'}</p>
                    <ul className="mt-7 space-y-3 text-[15px]">{['Source checked', 'Winning shares paid', 'Written to the ledger'].map((t) => <li key={t} className="flex items-center gap-2.5"><Check className="h-[18px] w-[18px] text-[#4fd39a]" strokeWidth={3} />{t}</li>)}</ul>
                    <B className="mt-auto !h-[52px] w-full !flex-none max-lg:mt-8" onClick={reset}>Open it again</B>
                  </div>
                ) : (
                  <>
                    <div className="grid grid-cols-2 gap-1 rounded-[10px] bg-[var(--s2)] p-1" role="group" aria-label="Side">{(['yes', 'no'] as const).map((k) => <button key={k} type="button" aria-pressed={side === k} onClick={() => setSide(k)} className={clsx('flex h-11 items-center justify-between rounded-[7px] px-3.5 text-[15.500px] font-semibold tabular-nums transition-colors', side === k ? 'bg-[#f7f1ec] text-[#16100e]' : 'text-[var(--c2)] hover:text-[var(--c1)]')}><span>{k === 'yes' ? 'Yes' : 'No'}</span>{k === 'yes' ? A[0]?.c ?? 100 : 100 - (D[0]?.c ?? 0)}¢</button>)}</div>
                    <p className="mt-6 text-[52px] font-semibold leading-none tracking-[-0.06em] tabular-nums">${amt.toLocaleString('en-US')}</p>
                    <div className="mt-4 grid grid-cols-4 gap-1.5" role="group" aria-label="Amount">{[25, 100, 500, 2500].map((n) => <button key={n} type="button" aria-pressed={amt === n} onClick={() => setAmt(n)} className={clsx('h-11 rounded-[7px] text-[14.500px] font-semibold tabular-nums transition-colors', amt === n ? 'bg-[var(--s3)] shadow-[inset_0_0_0_1px_var(--at)]' : 'bg-[var(--s2)] text-[var(--c2)] hover:text-[var(--c1)]')}>${n.toLocaleString('en-US')}</button>)}</div>
                    <dl className="mt-6 space-y-2.5 text-[15px] tabular-nums">{[['Average price', `${(avg * 100).toFixed(1)}¢`], ['Shares', q.shares.toFixed(0)], [`Pays if ${side === 'yes' ? 'Yes' : 'No'}`, money(q.shares)]].map(([t, v]) => <div key={t} className="flex justify-between"><dt className="text-[var(--c2)]">{t}</dt><dd className="font-semibold">{v}</dd></div>)}</dl>
                    <B className="mt-6 !h-[52px] w-full !flex-none" onClick={buy}>Buy {side === 'yes' ? 'Yes' : 'No'}</B>
                    <div className={clsx('mt-auto border-t pt-5 text-[15px] max-lg:mt-6', LINE)} aria-live="polite">
                      <p className="flex justify-between tabular-nums"><span className="text-[var(--c2)]">Your position</span><span className="font-semibold">{held ? money(worth) : 'None yet'}</span></p>
                      <p className="mt-1 min-h-[21px] text-[14px] text-[var(--c2)]">{say}</p>
                      <div className="mt-3 grid grid-cols-2 gap-1.5"><B ghost className="!px-2" onClick={() => settle('yes')}>Settle as Yes</B><B ghost className="!px-2" onClick={() => settle('no')}>Settle as No</B></div>
                    </div>
                  </>
                )}
              </div>
            </div>
          </div>
        </div>
        <p className="relative mx-auto mt-6 max-w-[34ch] text-balance text-center text-[15px] sm:max-w-none text-bone/75">Illustrative market with example data. No real money.</p>
      </div>
    </section>
  )
}

/** The three reasons to run one, each with the piece of the product that makes it true. */
const TONE = [['#e6c9ab', '#efdac4', '#f4e6d7', '#faf3ec'], ['#f58a24', '#ffab4c', '#ffc584', '#ffdcb2'], ['#5a1a0e', '#2f130d', '#1f120e', '#16100e']]
const SHELL = [{ hue: 0.12, light: [0.5, 0.7], spin: 0.4 }, { hue: 0, light: [-0.5, 0.7], spin: 0.1 }, { dark: 0.7, light: [0.3, 0.9], spin: 0.7 }] as const
export function Reasons({ items }: { items: Item[] }) {
  const row = 'flex items-center justify-between gap-3 whitespace-nowrap py-3 text-[clamp(14px,3.9vw,15.500px)] max-[359px]:flex-wrap max-[359px]:gap-y-0'
  const art = [
    <div key="a"><p className="text-[19px] font-semibold leading-[1.2] tracking-[-0.03em]">Will the new metro line open by June?</p><dl className="mt-4 divide-y divide-[#eadfd5]">{[['Settled by', 'City transport notice'], ['Closes', '30 June, 18:00'], ['Opens at', '50¢']].map(([t, v]) => <div key={t} className={row}><dt className="text-[#6a5d54]">{t}</dt><dd className="font-semibold">{v}</dd></div>)}</dl></div>,
    <dl key="b" className="divide-y divide-[#eadfd5]">{[['Most per player', '$500'], ['Most per market', '$50,000'], ['Open in', '12 regions'], ['Trading fee', '2%']].map(([t, v], i) => <div key={t} className={row}><dt className="text-[#6a5d54]">{t}</dt><dd className="flex items-center gap-3 font-semibold"><span className="hidden h-1.5 w-16 bg-[#efe3d8] sm:block lg:hidden xl:block"><span className="block h-full bg-[#f07004]" style={{ width: `${[40, 72, 55, 34][i]}%` }} /></span><span className="min-w-[84px] text-right">{v}</span></dd></div>)}</dl>,
    <ol key="c" className="relative space-y-4 before:absolute before:bottom-3 before:left-[4px] before:top-3 before:w-px before:bg-[#d9c8ba]">{[['Market closed', '30 June, 18:00'], ['Source recorded', 'City transport notice'], ['Result confirmed', 'Two people signed it off'], ['Winners paid', 'Four minutes later']].map(([t, d]) => <li key={t} className="relative pl-7"><span className="absolute left-0 top-[7px] h-[9px] w-[9px] bg-[#f07004]" /><p className="text-[16px] font-semibold leading-tight">{t}</p><p className="mt-0.5 text-[15px] text-[#6a5d54]">{d}</p></li>)}</ol>,
  ]
  return (
    <div className="grid gap-2.5 lg:grid-cols-3">
      {items.map((h, i) => (
        <div key={h.t} className={clsx('group relative isolate flex flex-col overflow-hidden rounded-[6px] p-6 sm:p-8', i === 2 ? 'text-bone' : 'text-coal')}>
          <ShellStill className="absolute inset-0 -z-10 h-full w-full" narrow={{ ...(SHELL[i] as object), center: [[0.95, 0.05], [0.1, 0.02], [0.8, 0]][i] as [number, number], scale: 1, ground: 0.6, base: TONE[i], lean: [0, 1], fade: [0, -1, 0.74] }} />
          <h3 className="t-card">{h.t}</h3>
          <p className={clsx('mt-4 pb-2 text-[17.500px] leading-[1.5] lg:pb-12', i === 2 ? 'text-bone/85' : 'text-[#3d302a]')}>{h.d}</p>
          <div className="mt-10 rounded-[14px] lg:mt-auto bg-[#fffdfb] p-5 text-coal shadow-[0_30px_40px_-24px_rgba(50,14,4,.6),0_0_0_1px_rgba(60,20,6,.06)] transition-transform duration-700 ease-[cubic-bezier(.22,1,.36,1)] group-hover:-translate-y-1.5 lg:flex lg:min-h-[268px] lg:flex-col lg:justify-center lg:[&>*]:w-full" aria-hidden="true">{art[i]}</div>
        </div>
      ))}
    </div>
  )
}
