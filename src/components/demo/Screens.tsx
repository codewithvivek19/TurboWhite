import { useMemo, useState, type ReactNode } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import clsx from 'clsx'
import { ArrowDownRight, ArrowUpRight, X } from 'lucide-react'
import { AppBar, Crest, Main, money, PlayingCard, Tabs, useFollow, useTick } from './kit'
export { BRANDS, type Brand } from './kit'

/** Illustrative player apps, one per product. Every control works; all data is invented. */
const ease = [0.22, 1, 0.36, 1] as const

/* ── casino: photography leads, names sit under the pictures ── */
type Game = { t: string; d: string; min: string; a: string; pos?: string }
const G = {
  roulette: { t: 'Live roulette', d: 'Dealer on now', min: '$1', a: 'roulette' }, reels: { t: 'Sevens', d: 'Classic three reel', min: '$0.10', a: 'reels' },
  cards: { t: 'Blackjack', d: 'Seven seats', min: '$5', a: 'cards' }, dice: { t: 'High dice', d: 'Roll over or under', min: '$0.50', a: 'dice' },
  pins: { t: 'Brass drop', d: 'Pick your own risk', min: '$0.20', a: 'pins' }, balls: { t: 'Keno', d: 'Draw every four minutes', min: '$1', a: 'balls' },
  chips: { t: 'Baccarat', d: 'Low stakes table', min: '$2', a: 'chips' },
} satisfies Record<string, Game>
const LOBBY: Record<'Live' | 'Slots' | 'Tables' | 'Instant', (keyof typeof G)[]> = {
  Live: ['roulette', 'cards', 'chips', 'balls'], Slots: ['reels', 'pins', 'dice', 'balls'], Tables: ['cards', 'chips', 'roulette', 'dice'], Instant: ['dice', 'pins', 'balls', 'reels'],
}
export function CasinoScreen() {
  const [cat, setCat] = useState<keyof typeof LOBBY>('Live')
  const [game, setGame] = useState<keyof typeof G | null>(null)
  const [lead, ...rest] = LOBBY[cat], L = G[lead]
  return (
    <div className="relative h-full">
      <div data-over="" className="absolute inset-x-0 -top-[50px] h-[326px] overflow-hidden">
        <AnimatePresence initial={false}><motion.img key={lead} src={`/art/${L.a}.webp`} alt="" initial={{ opacity: 0, scale: 1.12 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.8, ease }} className="absolute inset-0 h-full w-full object-cover" draggable={false} /></AnimatePresence>
        <span className="absolute inset-0 bg-[linear-gradient(180deg,rgba(0,0,0,.62),rgba(0,0,0,.08)_34%,rgba(0,0,0,.12)_50%,rgba(0,0,0,.82))]" />
      </div>
      <AppBar over />
      <div className="relative flex h-[234px] items-end justify-between gap-3 px-[18px] pb-4 text-white">
        <div><p className="text-[31px] font-semibold leading-[1] tracking-[-0.045em]">{L.t}</p><p className="mt-1.5 text-[14px] text-white/85">{L.d}, from {L.min}</p></div>
        <button type="button" onClick={() => setGame(lead)} className="h-11 shrink-0 rounded-[var(--r)] [background:var(--fill)] px-5 text-[15px] font-semibold text-[var(--on)] transition-colors duration-500">Play</button>
      </div>
      <Tabs items={Object.keys(LOBBY) as (keyof typeof LOBBY)[]} on={cat} set={setCat} className="px-[18px]" />
      <ul className="mt-3.5 flex gap-2.5 px-[18px]">
        {rest.map((k, i) => (
          <motion.li key={`${cat}${k}`} initial={{ opacity: 0, x: 26 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: i * 0.06, duration: 0.5, ease }} className="w-[136px] shrink-0">
            <button type="button" onClick={() => setGame(k)} className="block w-full text-left"><span className="relative block"><img src={`/art/${G[k].a}.webp`} alt="" className="h-[136px] w-full rounded-[var(--rs)] object-cover" draggable={false} />{cat === 'Live' && <span className="absolute left-2 top-2 flex items-center gap-1.5 rounded-[5px] bg-black/60 px-1.5 py-0.5 text-[11.500px] font-semibold text-white"><span className="h-1.5 w-1.5 rounded-full bg-[#ff4d42]" />Live</span>}</span><span className="mt-2 block truncate text-[14px] font-semibold leading-tight tracking-[-0.02em]">{G[k].t}</span><span className="block text-[12.500px] text-[var(--mu)]">from {G[k].min}</span></button>
          </motion.li>
        ))}
      </ul>
      <AnimatePresence>
        {game && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="absolute inset-x-0 -top-[50px] bottom-0 z-20 flex items-end bg-black/60" onClick={() => setGame(null)}>
            <motion.div initial={{ y: 300 }} animate={{ y: 0 }} exit={{ y: 300 }} transition={{ duration: 0.45, ease }} className="w-full bg-[var(--bg)] p-[18px]" onClick={(e) => e.stopPropagation()}>
              <div className="flex items-start justify-between"><p className="text-[26px] font-semibold leading-none tracking-[-0.045em]">{G[game].t}</p><button type="button" aria-label="Close" onClick={() => setGame(null)} className="-mr-2 -mt-2 grid h-11 w-11 place-items-center"><X className="h-5 w-5" /></button></div>
              <dl className="mt-3 text-[14px]">{[['Bets from', G[game].min], ['Returns to players', '96.2%'], ['Balance', '$240.00']].map(([x, y]) => <div key={x} className="flex justify-between border-t border-[var(--ln)] py-2.5"><dt className="text-[var(--mu)]">{x}</dt><dd className="font-semibold">{y}</dd></div>)}</dl>
              <Main className="mt-2" onClick={() => setGame(null)}>Start playing</Main>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}

/* ── sportsbook ── */
const NEXT = [{ a: 'Northfield', b: 'Old Mill', t: '20:45', o: [2.1, 3.1, 3.4] }, { a: 'Riverside', b: 'Highmoor', t: '21:00', o: [1.55, 4.2, 5.8] }]
export function SportsScreen() {
  const [odds, setOdds] = useState([1.72, 3.6, 4.8])
  const [dir, setDir] = useState([0, 0, 0])
  const [sec, setSec] = useState(67 * 60 + 12)
  const [sport, setSport] = useState<'Football' | 'Tennis' | 'Basketball'>('Football')
  const [pick, setPick] = useState<Record<string, number>>({ live: 0 })
  const [placed, setPlaced] = useState(false)
  const ref = useTick(1000, () => {
    setSec((s) => s + 1)
    if (sec % 3 === 0) {
      const i = Math.floor(Math.random() * 3), up = Math.random() > 0.5
      setOdds((o) => o.map((v, k) => (k === i ? Math.max(1.2, +(v + (up ? 0.03 : -0.03)).toFixed(2)) : v)))
      setDir([0, 1, 2].map((k) => (k === i ? (up ? 1 : -1) : 0)))
    }
  })
  const total = Object.entries(pick).reduce((n, [k, i]) => n * (k === 'live' ? odds[i] : NEXT[+k].o[i]), 1)
  const n = Object.keys(pick).length
  const toggle = (k: string, i: number) => { setPlaced(false); setPick((p) => { const q = { ...p }; if (q[k] === i) delete q[k]; else q[k] = i; return q }) }
  const cell = (k: string, i: number, l: string, v: number, label: string) => {
    const on = pick[k] === i
    return (
      <button key={i} type="button" aria-pressed={on} aria-label={`${label} at ${v.toFixed(2)}`} onClick={() => toggle(k, i)} className={clsx('flex flex-1 items-center justify-between px-3 tabular-nums transition-colors duration-300', k === 'live' ? 'h-[46px]' : 'h-10', i && 'border-l', k === 'live' ? 'border-white/25' : 'border-[var(--ln)]', on && '[background:var(--fill)] text-[var(--on)]')}>
        <span className="text-[12.500px] opacity-75">{l}</span>
        <span className="flex items-center gap-0.5 text-[14.500px] font-semibold">{k === 'live' && dir[i] !== 0 && !on && (dir[i] > 0 ? <ArrowUpRight className="h-3 w-3 text-[#59e6a5]" strokeWidth={3} /> : <ArrowDownRight className="h-3 w-3 text-[#ff8f86]" strokeWidth={3} />)}{v.toFixed(2)}</span>
      </button>
    )
  }
  return (
    <div ref={ref} className="relative h-full">
      <div data-over="" className="absolute inset-x-0 -top-[50px] h-[330px]"><img src="/art/match.webp" alt="" className="h-full w-full object-cover object-[60%_62%]" draggable={false} /><span className="absolute inset-0 bg-[linear-gradient(180deg,rgba(0,0,0,.55),rgba(0,0,0,.15)_30%,rgba(0,0,0,.35)_55%,rgba(0,0,0,.9))]" /></div>
      <AppBar over />
      <div className="relative flex h-[238px] flex-col justify-end px-[18px] pb-4 text-white">
        <p className="flex items-center gap-2 text-[13.500px] font-medium tabular-nums"><span className="h-2 w-2 rounded-full bg-[#ff4d42]" />{Math.floor(sec / 60)}:{String(sec % 60).padStart(2, '0')}, second half</p>
        {[['Harbour', 2], ['Eastgate', 1]].map(([t, g]) => <p key={t} className="mt-1.5 flex items-center gap-2.5 text-[27px] font-semibold leading-[1.05] tracking-[-0.045em]"><Crest team={t as string} className="h-[25px] w-[25px]" />{t}<span className="ml-auto tabular-nums">{g}</span></p>)}
        <div className="mt-3.5 flex overflow-hidden rounded-[var(--rs)] border border-white/25 bg-black/45">{['1', 'X', '2'].map((l, i) => cell('live', i, l, odds[i], ['Harbour', 'Draw', 'Eastgate'][i]))}</div>
      </div>
      <Tabs items={['Football', 'Tennis', 'Basketball'] as const} on={sport} set={setSport} className="px-[18px]" />
      <div className="px-[18px]">
        {NEXT.map((g, k) => (
          <div key={g.a} className="border-b border-[var(--ln)] py-3">
            <div className="flex items-center justify-between text-[14.500px] font-semibold tracking-[-0.02em]"><span>{g.a} v {g.b}</span><span className="text-[13px] font-medium text-[var(--mu)]">{g.t}</span></div>
            <div className="mt-2 flex overflow-hidden rounded-[var(--rs)] border border-[var(--ln)]">{['1', 'X', '2'].map((l, i) => cell(String(k), i, l, g.o[i], [g.a, 'Draw', g.b][i]))}</div>
          </div>
        ))}
      </div>
      <AnimatePresence>
        {n > 0 && (
          <motion.div initial={{ y: 100 }} animate={{ y: 0 }} exit={{ y: 100 }} transition={{ duration: 0.45, ease }} className="absolute inset-x-0 bottom-0 z-10 flex items-center gap-3 border-t border-[var(--ln)] bg-[var(--bg)] px-[18px] pb-7 pt-3">
            <span className="flex-1 text-[13px] leading-tight text-[var(--mu)]">{placed ? 'Bet placed' : `${n} pick${n > 1 ? 's' : ''}, $20 returns`}<span className="mt-0.5 block text-[21px] font-semibold tracking-[-0.04em] text-[var(--tx)] tabular-nums">{money(20 * total)}</span></span>
            <button type="button" onClick={() => setPlaced((x) => !x)} className="h-[46px] rounded-[var(--r)] [background:var(--fill)] px-6 text-[15px] font-semibold text-[var(--on)]">{placed ? 'Undo' : 'Place bet'}</button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}

/* ── prediction market ── */
const walk = (seed: number, from: number, to: number, n = 48) => {
  let s = seed
  const r = () => ((s = (s * 16807) % 2147483647) / 2147483647)
  let w = 0
  const pts = Array.from({ length: n }, (_, i) => { w = w * 0.82 + (r() - 0.5) * 5.500; return from + (to - from) * (i / (n - 1)) ** 0.85 + w * (1 - i / (n - 1)) })
  pts[n - 1] = to
  return pts
}
const RANGE: Record<string, number[]> = { '1D': walk(71, 58, 62), '1W': walk(193, 51, 62), '1M': walk(1187, 38, 62), All: walk(4021, 24, 62) }
export function MarketScreen() {
  const [yes, setYes] = useState(true)
  const [amt, setAmt] = useState(25)
  const [bought, setBought] = useState(false)
  const [range, setRange] = useState('1M')
  const [at, setAt] = useState<number | null>(null)
  const pts = RANGE[range], lo = Math.min(...pts) - 4, hi = Math.max(...pts) + 4
  const X = (i: number) => (i / (pts.length - 1)) * 266, Y = (v: number) => 112 - ((v - lo) / (hi - lo)) * 108
  const path = pts.map((p, i) => `${i ? 'L' : 'M'}${X(i).toFixed(1)} ${Y(p).toFixed(1)}`).join('')
  const i = at ?? pts.length - 1, v = Math.round(pts[i]), price = yes ? 0.62 : 0.38
  return (
    <div className="flex h-full flex-col">
      <AppBar />
      <div className="flex min-h-0 flex-1 flex-col px-[18px] pb-6 pt-1.5">
        <p className="mt-2 text-[25px] font-semibold leading-[1.06] tracking-[-0.045em]">Will the new metro line open by June?</p>
        <div className="mt-3 flex items-end gap-2.5">
          <p className="text-[46px] font-semibold leading-[.85] tracking-[-0.065em] tabular-nums">{v}%</p>
          <p className="text-[12.500px] font-semibold text-[var(--up)]">{at === null ? `Up ${Math.round(62 - pts[0])} points` : 'chance of yes'}</p>
        </div>
        <div className="relative mt-2 min-h-[76px] flex-1 touch-pan-y" onPointerMove={(e) => { const r = e.currentTarget.getBoundingClientRect(); setAt(Math.max(0, Math.min(pts.length - 1, Math.round(((e.clientX - r.left) / r.width) * (pts.length - 1))))) }} onPointerLeave={() => setAt(null)}>
          <svg viewBox="0 0 266 116" preserveAspectRatio="none" className="absolute inset-0 h-full w-full" role="img" aria-label={`Example price history, now ${62}%`}>
            <defs><linearGradient id="mkf" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="var(--acc)" stopOpacity=".24" /><stop offset="1" stopColor="var(--acc)" stopOpacity="0" /></linearGradient></defs>
            {[0.25, 0.5, 0.75].map((k) => <path key={k} d={`M0 ${116 * k}H266`} stroke="var(--ln)" strokeDasharray="2 4" vectorEffect="non-scaling-stroke" />)}
            <path d={`${path}L266 116L0 116Z`} fill="url(#mkf)" />
            <path d={path} fill="none" stroke="var(--at)" strokeWidth="2.200" strokeLinejoin="round" vectorEffect="non-scaling-stroke" />
            {at !== null && <path d={`M${X(i)} 0V116`} stroke="var(--mu)" vectorEffect="non-scaling-stroke" />}
          </svg>
          <span className="absolute h-3 w-3 -translate-x-1/2 -translate-y-1/2 rounded-full border-[2.500px] border-[var(--bg)] bg-[var(--at)] shadow-[0_0_0_5px_color-mix(in_srgb,var(--acc)_22%,transparent)]" style={{ left: `${(X(i) / 266) * 100}%`, top: `${(Y(pts[i]) / 116) * 100}%` }} />
        </div>
        <Tabs items={Object.keys(RANGE)} on={range} set={setRange} className="mt-1 justify-between !gap-0 [&>button]:px-2" />
        <div className="mt-3.5">
          <div className="grid grid-cols-2 gap-1.5">
            {([[true, 'Yes', 62], [false, 'No', 38]] as const).map(([b, l, c]) => (
              <button key={l} type="button" aria-pressed={yes === b} onClick={() => { setYes(b); setBought(false) }} className={clsx('flex h-[46px] items-center justify-between rounded-[var(--rs)] border px-3.5 text-[15px] font-semibold transition-colors', yes === b ? 'border-[var(--tx)]' : 'border-[var(--ln)] text-[var(--mu)]')}><span>{l}</span><span className="tabular-nums">{c}¢</span></button>
            ))}
          </div>
          <div className="mt-2 flex items-center justify-between gap-1.5">
            <span className="text-[24px] font-semibold tracking-[-0.04em] tabular-nums">${amt}</span>
            <span className="flex gap-1">{[10, 25, 100].map((a) => <button key={a} type="button" aria-pressed={amt === a} onClick={() => { setAmt(a); setBought(false) }} className={clsx('h-9 rounded-[var(--rs)] px-3 text-[13px] font-semibold', amt === a ? 'bg-[var(--sf2)]' : 'text-[var(--mu)]')}>${a}</button>)}</span>
          </div>
          <Main className="mt-2" onClick={() => setBought((b) => !b)}>{bought ? 'Position open' : `Buy ${yes ? 'yes' : 'no'}, pays ${money(amt / price)}`}</Main>
        </div>
        <p className="mt-2.5 flex items-center justify-between text-[12px] text-[var(--mu)]"><span>Closes 30 Jun</span><span>Settled by the city notice</span></p>
      </div>
    </div>
  )
}

/* ── packs ── */
const PULLS = [{ n: 'Mist Heron', t: 'Rare', v: 22, a: 'mist-heron', c: '#b9cfe0' }, { n: 'Sun Lion', t: 'Grail', v: 180, a: 'sun-lion', c: '#f2c14e' }, { n: 'Moss Tortoise', t: 'Common', v: 4, a: 'moss-tortoise', c: '#a9b89a' }]
export function PackScreen() {
  const [open, setOpen] = useState(true)
  const [act, setAct] = useState('Vault')
  const [top, setTop] = useState(1)
  const { p, on } = useFollow()
  const c = PULLS[top]
  return (
    <div className="flex h-full flex-col" {...on}>
      <AppBar />
      <div className="flex min-h-0 flex-1 flex-col px-[18px] pb-6">
        <div className="pt-1.5 text-center"><p className="text-[25px] font-semibold tracking-[-0.045em]">{open ? c.n : 'Founders pack'}</p><p className="mt-0.5 text-[13px] text-[var(--mu)]">{open ? <>{c.t}, worth <span className="font-semibold text-[var(--tx)]">{money(c.v, 0)}</span></> : '3 cards, 1 in 40 packs holds a grail'}</p></div>
        <div className="relative my-auto h-[276px] shrink-0 [perspective:1000px]">
          <span className="absolute left-1/2 top-1/2 h-[230px] w-[230px] -translate-x-1/2 -translate-y-1/2 rounded-full opacity-45 blur-[46px] transition-colors duration-700" style={{ background: open ? c.c : 'var(--acc)' }} />
          {PULLS.map((x, i) => {
            const off = ((i - top + 4) % 3) - 1, front = off === 0
            return (
              <button key={x.n} type="button" aria-label={open ? `Show ${x.n}` : 'Open pack'} onClick={() => (open ? setTop(i) : setOpen(true))} className="absolute left-1/2 top-0 h-[266px] w-[180px] transition-transform duration-700 ease-[cubic-bezier(.22,1,.36,1)] [transform-style:preserve-3d]" style={{ zIndex: front ? 3 : 1, transform: open ? `translateX(calc(-50% + ${off * 82}px)) translateY(${front ? 0 : 18}px) translateZ(${front ? 30 : -40}px) rotateZ(${off * 7}deg) rotateY(${front ? (p.x - 0.5) * 26 : 0}deg) rotateX(${front ? (0.5 - p.y) * 18 : 0}deg) scale(${front ? 1 : 0.82})` : `translateX(-50%) translateY(${i * 4}px) rotateY(180deg)` }}>
                <span className="absolute inset-0 flex flex-col overflow-hidden rounded-[13px] p-[6px] shadow-[0_24px_40px_-16px_rgba(0,0,0,.75)] [backface-visibility:hidden]" style={{ background: `linear-gradient(145deg, color-mix(in oklab, ${x.c} 60%, white), ${x.c} 40%, color-mix(in oklab, ${x.c} 60%, black))` }}>
                  <span className="relative flex-1 overflow-hidden rounded-[8px]"><img src={`/art/${x.a}.webp`} alt="" className="absolute inset-0 h-full w-full object-cover" draggable={false} />
                    {front && i !== 2 && <span className="holo absolute inset-0" style={{ backgroundPosition: `${p.x * 100}% ${p.y * 100}%` }} />}
                  </span>
                  <span className="flex items-center justify-between px-1 pb-0.5 pt-[7px] text-[12px] font-bold leading-none text-[#17120d]"><span>{x.n}</span><span className="tabular-nums">{['014', '001', '088'][i]}/120</span></span>
                </span>
                <span className="absolute inset-0 grid place-items-center overflow-hidden rounded-[13px] bg-[url(/brand/shell-coil.webp)] bg-cover bg-center shadow-[0_24px_40px_-16px_rgba(0,0,0,.75),inset_0_0_0_6px_rgba(255,255,255,.9)] [backface-visibility:hidden] [transform:rotateY(180deg)]" />
              </button>
            )
          })}
        </div>
        {open ? (
          <Tabs items={['Vault', 'Ship', 'Sell'] as const} on={act as 'Vault'} set={setAct} className="mb-1 !gap-0 [&>button]:flex-1" />
        ) : <p className="flex h-[45px] items-center justify-center text-[13px] text-[var(--mu)]">Odds shown before you buy</p>}
        <Main className="mt-2.5" onClick={() => { setOpen((o) => !o); setTop(1) }}>{!open ? 'Open pack' : act === 'Vault' ? 'Keep in vault, open another' : act === 'Ship' ? 'Ship it, open another' : `Sell for ${money(c.v * 0.9)}`}</Main>
      </div>
    </div>
  )
}

/* ── poker ── */
const SEATS = [['50%', 4, 'Ada', 1240, '#f2a65a', '#c2410c'], ['13%', 62, 'Moss', 860, '#7dd3a8', '#0f766e'], ['87%', 62, 'Finn', 2110, '#a5b4fc', '#4338ca'], ['13%', 186, 'Juno', 540, '#f9a8d4', '#be185d'], ['87%', 186, 'Ravi', 990, '#fcd34d', '#b45309']] as const
const Chips = ({ c }: { c: string }) => <svg viewBox="0 0 20 22" className="h-[18px] w-[16px]" aria-hidden="true">{[0, 1, 2].map((i) => <g key={i} transform={`translate(0 ${12 - i * 4})`}><ellipse cx="10" cy="6" rx="9" ry="4" fill="#000" opacity=".35" /><ellipse cx="10" cy="4.500" rx="9" ry="4" fill={c} /><ellipse cx="10" cy="4.500" rx="5.500" ry="2.300" fill="none" stroke="#fff" strokeWidth="1" strokeDasharray="2.500 1.800" /></g>)}</svg>
export function PokerScreen() {
  const [bet, setBet] = useState(36)
  const [move, setMove] = useState<string | null>(null)
  const pot = 86 + (move === 'Call' ? 12 : move === 'Raise' ? bet : 0)
  return (
    <div className="flex h-full flex-col">
      <AppBar balance={468} />
      <div className="flex min-h-0 flex-1 flex-col px-[18px] pb-6">
        <div className="flex items-center justify-between pt-1 text-[13px]"><span className="font-bold">Table 4</span><span className="text-[var(--mu)]">Hold’em, $1 / $2</span></div>
        <div className="relative mx-auto my-auto h-[256px] w-full shrink-0">
          <div className="absolute inset-x-[18px] inset-y-[18px] rounded-[120px] bg-[linear-gradient(180deg,#6b4226,#3a2110_45%,#26150a)] p-[9px] shadow-[0_24px_40px_-18px_rgba(0,0,0,.8),inset_0_1px_0_rgba(255,220,180,.45)]">
            <div className="h-full rounded-[112px] transition-colors duration-500" style={{ background: 'radial-gradient(90% 70% at 50% 30%, color-mix(in oklab, var(--acc) 62%, #0a3a28), color-mix(in oklab, var(--acc) 22%, #05150f))', boxShadow: 'inset 0 6px 18px rgba(0,0,0,.6), inset 0 0 0 1px rgba(0,0,0,.5)' }}><span className="absolute inset-[26px] rounded-[100px] border border-white/15" /></div>
          </div>
          {SEATS.map(([x, y, n, s, c1, c2], i) => (
            <span key={n} className="absolute flex w-[66px] -translate-x-1/2 flex-col items-center" style={{ left: x, top: y }}>
              <span className="grid h-[34px] w-[34px] place-items-center rounded-full text-[13px] font-bold text-white shadow-[0_0_0_2px_var(--bg),0_4px_10px_rgba(0,0,0,.5)]" style={{ background: `linear-gradient(150deg, ${c1}, ${c2})` }}>{n[0]}</span>
              <span className="-mt-1 rounded-[3px] bg-[var(--bg)] px-2 py-[2.500px] text-center text-[11px] font-semibold leading-[1.2] shadow-[0_3px_8px_rgba(0,0,0,.35)]">{n}<span className="block font-medium tabular-nums text-[var(--mu)]">${s.toLocaleString('en-US')}</span></span>
              {i === 2 && <span className="absolute -left-1.5 top-5 grid h-[17px] w-[17px] place-items-center rounded-full bg-white text-[10px] font-extrabold text-black shadow">D</span>}
            </span>
          ))}
          <span className="absolute inset-x-0 top-[78px] flex items-center justify-center gap-1.5 text-[13px] font-bold tabular-nums text-white"><Chips c="#d92d3a" />${pot}</span>
          <span className="absolute left-1/2 top-[108px] flex -translate-x-1/2 gap-[3px]">{([['K', 's'], ['9', 'h'], ['4', 'c']] as const).map(([r, s]) => <PlayingCard key={r} r={r} s={s} className="!h-[48px] !w-[34px]" />)}<span className="h-[48px] w-[34px] rounded-[6px] border border-dashed border-white/35" /></span>
        </div>
        <div className="flex items-end justify-between">
          <span className="flex"><PlayingCard r="K" s="h" className="!h-[68px] !w-[48px] -rotate-6" /><PlayingCard r="A" s="s" className="!h-[68px] !w-[48px] -ml-4 rotate-6" /></span>
          <span className="pb-1 text-right text-[12.500px] text-[var(--mu)]">{move ? `You ${move === 'Fold' ? 'folded' : move === 'Call' ? 'called $12' : `raised to $${bet}`}` : 'Your turn'}<span className="block text-[15px] font-bold tracking-[-0.02em] text-[var(--tx)]">Pair of kings</span></span>
        </div>
        <label className="mt-2 flex items-center gap-3 text-[12.500px] font-semibold"><span className="sr-only">Raise amount</span><input type="range" min={24} max={200} step={4} value={bet} onChange={(e) => { setBet(+e.target.value); setMove(null) }} className="slider w-full" /><span className="w-10 text-right tabular-nums">${bet}</span></label>
        <div className="mt-1.5 grid grid-cols-3 gap-1.5">{['Fold', 'Call', 'Raise'].map((m) => <button key={m} type="button" aria-pressed={move === m} onClick={() => setMove(move === m ? null : m)} className={clsx('h-[48px] rounded-[var(--r)] text-[14.500px] font-semibold transition-[background-color,box-shadow] duration-300', m === 'Raise' ? '[background:var(--fill)] text-[var(--on)]' : 'border border-[var(--ln)]', move === m && 'shadow-[0_0_0_2px_var(--bg),0_0_0_4px_var(--tx)]')}>{m === 'Call' ? 'Call $12' : m}</button>)}</div>
      </div>
    </div>
  )
}

/* ── lottery ── */
export function LotteryScreen() {
  const [sel, setSel] = useState<number[]>([4, 11, 17, 23, 28, 33])
  const [left, setLeft] = useState(2 * 3600 + 14 * 60 + 36)
  const [bought, setBought] = useState(false)
  const ref = useTick(1000, () => setLeft((l) => (l ? l - 1 : 8000)))
  const toggle = (n: number) => { setBought(false); setSel((s) => (s.includes(n) ? s.filter((x) => x !== n) : s.length < 6 ? [...s, n] : s)) }
  const quick = () => { setBought(false); setSel(Array.from({ length: 35 }, (_, i) => i + 1).sort(() => Math.random() - 0.5).slice(0, 6)) }
  const line = useMemo(() => [...sel].sort((a, b) => a - b), [sel])
  const hms = [Math.floor(left / 3600), Math.floor(left / 60) % 60, left % 60].map((x) => String(x).padStart(2, '0'))
  return (
    <div ref={ref} className="flex h-full flex-col">
      <AppBar over />
      <div className="flex min-h-0 flex-1 flex-col px-[18px] pb-6 pt-1">
        <div className="relative -mx-[18px] -mt-[96px] h-[254px] overflow-hidden text-white"><img src="/art/balls.webp" alt="" className="absolute inset-0 h-full w-full object-cover object-[50%_60%]" draggable={false} /><span className="absolute inset-0 bg-[linear-gradient(180deg,rgba(0,0,0,.6),rgba(0,0,0,.1)_40%,rgba(0,0,0,.85))]" />
          <div className="absolute inset-x-[18px] bottom-4 flex items-end justify-between"><p className="text-[40px] font-semibold leading-[.85] tracking-[-0.06em] tabular-nums">$50,000</p><p className="text-right text-[13px] leading-tight text-white/85">Closes in<span className="block text-[16px] font-semibold text-white tabular-nums">{hms.join(':')}</span></p></div>
        </div>
        <div className="mt-3.5 flex items-center justify-between"><p className="text-[17px] font-semibold tracking-[-0.03em]">Pick six numbers</p><button type="button" onClick={quick} className="h-9 text-[14px] font-semibold text-[var(--at)]">Quick pick</button></div>
        <div className="mt-1 grid grid-cols-7 justify-items-stretch gap-x-1 gap-y-[3px]">
          {Array.from({ length: 35 }, (_, i) => i + 1).map((n) => {
            const on = sel.includes(n)
            return <button key={n} type="button" aria-pressed={on} onClick={() => toggle(n)} className={clsx('h-[34px] rounded-full text-[14px] font-semibold tabular-nums transition-colors duration-300', on ? '[background:var(--fill)] text-[var(--on)]' : 'text-[var(--tx)]')}>{n}</button>
          })}
        </div>
        <div className="mt-auto flex h-10 items-center justify-between border-t border-[var(--ln)] text-[13.500px]"><span className="text-[var(--mu)]">{line.length === 6 ? 'Your line' : `${6 - line.length} to go`}</span><span className="font-bold tracking-[0.01em] tabular-nums">{line.join('  ') || 'None yet'}</span></div>
        <Main className="mt-2" disabled={line.length < 6} onClick={() => setBought((b) => !b)}>{bought ? 'Ticket saved' : 'Buy ticket, $2'}</Main>
      </div>
    </div>
  )
}

export const SCREENS: Record<string, () => JSX.Element> = {
  'prediction-markets': MarketScreen, 'online-casino': CasinoScreen, sportsbook: SportsScreen, 'pack-ripping': PackScreen, poker: PokerScreen, lottery: LotteryScreen,
}
