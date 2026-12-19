import { useContext, useState } from 'react'
import { motion } from 'motion/react'
import clsx from 'clsx'
import { BadgeCheck, Check, CircleAlert, Fingerprint, Landmark, MonitorSmartphone, ShieldCheck, type LucideIcon } from 'lucide-react'
import Glyph from '../../components/brand/Glyph'
import Blend from '../../components/brand/Blend'
import { BrandMark, BrandScope } from '../../components/demo/kit'
import { products } from '../../products'
import { inkOn } from '../../lib/brand'
import { B, Face, field, Lab, LINE, Pane, Pick, Slide, State, Stats, Title, Toggle, usd, useLog } from './parts'

const spring = { type: 'spring', stiffness: 240, damping: 30 } as const

/* ── open a market ── the market maker's real arithmetic (a logarithmic scoring rule), so every slider has a true consequence */
const Q = 'Will it snow in the capital on New Year’s Eve?'
const TRADES = [100, 1000, 5000]
export function OpenMarket() {
  const log = useLog(), brand = useContext(BrandScope)
  const [q, setQ] = useState(Q), [fee, setFee] = useState(2), [open, setOpen] = useState(50), [depth, setDepth] = useState(8000), [live, setLive] = useState(false)
  const p = open / 100, ok = q.trim().endsWith('?') && q.trim().length > 12
  const after = (spend: number) => 1 - (1 - p) * Math.exp(-spend / depth)
  const risk = depth * Math.log(1 / Math.min(p, 1 - p))
  const X = (s: number) => (s / 6000) * 262, Y = (v: number) => 148 - v * 140
  const curve = Array.from({ length: 41 }, (_, i) => `${i ? 'L' : 'M'}${X(i * 150).toFixed(1)} ${Y(after(i * 150)).toFixed(1)}`).join('')
  const checks: [string, boolean][] = [['Asks one clear question', ok], ['Result comes from a public source', true], ['Closes before the result is known', true]]
  return (
    <>
      <Title t="New market" state={<State tone={live ? 'ok' : 'wait'}>{live ? 'Live' : 'Draft'}</State>}>
        <B ghost onClick={() => { setQ(Q); setFee(2); setOpen(50); setDepth(8000); setLive(false) }}>Reset</B>
        <B disabled={!ok} onClick={() => { log(live ? 'Paused the snow market' : `Published a market at ${open}%`); setLive((l) => !l) }}>{live ? 'Pause market' : 'Publish market'}</B>
      </Title>
      <Stats items={[['Open markets', '48', [.4, .45, .5, .5, .6, .55, .62, .7, .72, .8, .84, .9]], ['Traded today', '$182,400', [.2, .3, .28, .4, .5, .45, .6, .7, .66, .8, .92, 1]], ['Closing this week', '11', [.6, .5, .4, .7, .5, .6, .3, .5, .6, .7, .5, .6]], ['Waiting for a result', '3']]} />
      <div className="grid grid-cols-[minmax(0,1fr)] lg:grid-cols-[minmax(0,1fr)_290px]">
        <div className="min-w-0">
          <Pane>
            <label className="block"><Lab>Question</Lab><textarea rows={2} className={clsx(field, '!h-auto resize-none py-2.5 !text-[19px] !font-semibold leading-snug tracking-[-0.025em]')} value={q} onChange={(e) => { setQ(e.target.value); setLive(false) }} /></label>
            <div className="mt-4 grid gap-4 sm:grid-cols-2"><Pick label="Settled by" items={['Weather service', 'Official results page']} /><Pick label="Closes" items={['31 Dec, 18:00', '30 Dec, 18:00']} /></div>
            <div className="mt-5 grid gap-x-7 gap-y-3 sm:grid-cols-3">
              <Slide label="Opens at" v={`${open}%`} min={5} max={95} value={open} onChange={(e) => setOpen(+e.target.value)} done={(n) => log(`Set the opening price to ${n}%`)} />
              <Slide label="Depth" v={usd(depth)} min={2000} max={20000} step={500} value={depth} onChange={(e) => setDepth(+e.target.value)} done={(n) => log(`Set market depth to ${usd(n)}`)} />
              <Slide label="Trading fee" v={`${fee}%`} min={0} max={5} step={0.5} value={fee} onChange={(e) => setFee(+e.target.value)} done={(n) => log(`Set the trading fee to ${n}%`)} />
            </div>
          </Pane>
          <div className={clsx('grid border-t sm:grid-cols-[minmax(0,1fr)_196px] lg:grid-cols-1 xl:grid-cols-[minmax(0,1fr)_196px]', LINE)}>
            <Pane className="!pb-4">
              <p className="text-[15.500px] font-semibold tracking-[-0.015em]">How far one Yes trade moves the price</p>
              <svg viewBox="-38 -4 304 178" className="mt-3 w-full overflow-visible text-[13px] sm:text-[9px] lg:text-[12px] xl:text-[13px]" role="img" aria-label={`A $1,000 trade moves the price from ${open}% to ${Math.round(after(1000) * 100)}%`}>
                {[0, 0.5, 1].map((v) => <g key={v}><path d={`M0 ${Y(v)}H262`} stroke="var(--ln2)" strokeWidth="1" /><text x="-8" y={Y(v) + 4} textAnchor="end" fill="var(--c2)">{v * 100}%</text></g>)}
                <path d={`${curve}L262 ${Y(0)}L0 ${Y(0)}Z`} fill="var(--at)" opacity=".1" /><path d={curve} fill="none" stroke="var(--at)" strokeWidth="2.500" strokeLinejoin="round" />
                {TRADES.map((t) => <g key={t}><path d={`M${X(t)} ${Y(after(t))}V${Y(0)}`} stroke="var(--at)" strokeDasharray="2 4" /><rect x={X(t) - 4.5} y={Y(after(t)) - 4.5} width="9" height="9" fill="#16100e" stroke="var(--at)" strokeWidth="2.500" /><text x={X(t)} y="168" textAnchor={t === 100 ? 'end' : 'middle'} dx={t === 100 ? 12 : t === 1000 ? 10 : 0} fill="var(--c2)">{usd(t)}</text></g>)}
              </svg>
            </Pane>
            <dl className={clsx('grid grid-cols-3 border-t sm:max-lg:grid-cols-1 sm:max-lg:border-l sm:max-lg:border-t-0 xl:grid-cols-1 xl:border-l xl:border-t-0', LINE)}>
              {TRADES.map((t, i) => <div key={t} className={clsx('flex flex-col justify-center px-4 py-3 sm:px-5', LINE, i && 'border-l sm:max-lg:border-l-0 sm:max-lg:border-t xl:border-l-0 xl:border-t')}><dt className="text-[14px] text-[var(--c2)]">After {usd(t)}</dt><dd className="mt-0.5 text-[21px] font-bold leading-none tracking-[-0.04em] tabular-nums">{Math.round(after(t) * 100)}%</dd></div>)}
            </dl>
          </div>
        </div>
        <div className={clsx('flex min-w-0 flex-col bg-[var(--s1)] max-lg:border-t lg:border-l', LINE)}>
          <Pane className="!p-5">
            <p className="text-[14.500px] font-medium text-[var(--c2)]">What players see</p>
            <div className="mt-3 rounded-[10px] bg-[#fff] p-4 text-[#17130f] shadow-[0_14px_26px_-16px_rgba(60,30,10,.45),0_0_0_1px_rgba(60,30,10,.07)]">
              <p className="flex items-center gap-2 text-[13.500px] font-semibold"><BrandMark brand={{ ...brand, dark: false }} className="h-4 w-4" /><span className="truncate">{brand.name}</span></p>
              <p className="mt-3 line-clamp-3 text-[17px] font-bold leading-[1.22] tracking-[-0.03em]">{q || 'Your question'}</p>
              <p className="mt-3 text-[38px] font-semibold leading-none tracking-[-0.055em] tabular-nums">{open}%</p>
              <div className="mt-4 grid grid-cols-2 gap-2 text-[15px] font-bold tabular-nums"><span className="flex h-11 items-center justify-between rounded-[7px] [background:var(--fill)] px-3 text-[var(--on)]"><span>Yes</span>{open}¢</span><span className="flex h-11 items-center justify-between rounded-[7px] bg-[#f1ede7] px-3"><span>No</span>{100 - open}¢</span></div>
            </div>
          </Pane>
          <dl className={clsx('border-t px-5 text-[15px]', LINE)}>
            <div className={clsx('flex items-baseline justify-between gap-3 border-b py-3', LINE)}><dt className="text-[var(--c2)]">Most the house can lose</dt><dd className="font-bold tabular-nums">{usd(risk)}</dd></div>
            <div className={clsx('flex items-baseline justify-between gap-3 border-b py-3', LINE)}><dt className="text-[var(--c2)]">Fees on $10,000 traded</dt><dd className="font-bold tabular-nums">{usd(10000 * fee / 100)}</dd></div>
          </dl>
          <ul className="space-y-3 p-5 text-[14.500px] font-medium leading-tight">{checks.map(([t, y]) => <li key={t} className="flex items-center gap-2.5">{y ? <Check className="h-[18px] w-[18px] shrink-0 text-[#4fd39a]" strokeWidth={3} /> : <CircleAlert className="h-[18px] w-[18px] shrink-0 text-[#ffa24d]" strokeWidth={2.400} />}{t}</li>)}</ul>
        </div>
      </div>
    </>
  )
}

/* ── approve a withdrawal ── */
type Proof = [string, string, 0 | 1, LucideIcon]
const WHY = ['Amount', 'Device', 'Speed', 'Account'] as const
const PAY: { n: string; k: string; c: string; a: number; m: string; ago: string; w: string; s: number[]; e: Proof[]; f: number[] }[] = [
  { n: 'Jonas Reed', k: 'JR', c: '#b8480f', a: 2400, m: 'Bank transfer', ago: '4 min', w: 'Larger than this player’s usual payout', s: [18, 16, 7, 5], f: [60, 80, -40, 120, 90, -70, 100, 60, -90, 140, 80, -160], e: [['Identity', 'Verified in March', 1, Fingerprint], ['Bank account', 'Same name, used before', 1, Landmark], ['Play pattern', 'One large sportsbook win', 1, BadgeCheck], ['Device', 'New phone, first seen today', 0, MonitorSmartphone]] },
  { n: 'Priya Nair', k: 'PN', c: '#0b7a55', a: 310, m: 'Card', ago: '9 min', w: 'First withdrawal on the account', s: [2, 2, 6, 2], f: [0, 0, 0, 0, 0, 40, 60, 0, 50, 40, 60, -90], e: [['Identity', 'Verified today', 1, Fingerprint], ['Card', 'Matches the deposit card', 1, Landmark], ['Play pattern', 'Poker, steady stakes', 1, BadgeCheck], ['Device', 'Known laptop', 1, MonitorSmartphone]] },
  { n: 'Theo Lund', k: 'TL', c: '#4f3fd0', a: 5150, m: 'Stablecoin', ago: '12 min', w: 'New wallet address and a fast deposit cycle', s: [20, 4, 31, 26], f: [0, 20, 0, 30, 0, 0, 20, 0, 160, 150, 160, -160], e: [['Identity', 'Verified in June', 1, Fingerprint], ['Wallet', 'Address added an hour ago', 0, Landmark], ['Play pattern', 'Deposited and withdrew, few bets', 0, BadgeCheck], ['Device', 'Known phone', 1, MonitorSmartphone]] },
  { n: 'Ana Costa', k: 'AC', c: '#b32a5e', a: 780, m: 'Bank transfer', ago: '21 min', w: 'Address changed this week', s: [4, 3, 3, 10], f: [50, 40, -60, 50, 60, -50, 40, 60, -80, 50, 40, -100], e: [['Identity', 'Verified in January', 1, Fingerprint], ['Bank account', 'Used eleven times', 1, Landmark], ['Play pattern', 'Lottery and casino', 1, BadgeCheck], ['Address', 'New, proof uploaded', 0, MonitorSmartphone]] },
]
const sum = (a: number[]) => a.reduce((x, y) => x + y, 0)
const heat = (r: number) => (r > 65 ? '#ff6a55' : r > 35 ? '#ffa63f' : '#4fd39a')
export function Withdrawal({ set, done }: { set: (n: number) => void; done: Record<number, 'ok' | 'no' | undefined>; }) {
  const log = useLog()
  const [s, setS] = useState(done), [i, setI] = useState(0)
  const p = PAY[i], st = s[i], r = sum(p.s)
  const mark = (v: 'ok' | 'no' | undefined) => { const n = { ...s, [i]: v }; setS(n); Object.assign(done, n); set(PAY.filter((_, k) => !n[k]).length); log(v === 'ok' ? `Approved ${usd(p.a)} to ${p.n}` : v === 'no' ? `Held ${usd(p.a)} and asked ${p.n}` : `Reopened the payout to ${p.n}`) }
  const left = PAY.filter((_, n) => !s[n]).length
  return (
    <>
      <Title t="Payouts to review" state={<State tone={left ? 'wait' : 'ok'}>{left ? `${left} waiting` : 'All clear'}</State>} />
      <Stats items={[['Waiting now', usd(sum(PAY.filter((_, n) => !s[n]).map((x) => x.a)))], ['Paid today', usd(41870 + sum(PAY.filter((_, n) => s[n] === 'ok').map((x) => x.a))), [.3, .4, .35, .5, .6, .5, .7, .65, .8, .75, .9, 1]], ['Usual wait', '6 min', [.9, .8, .85, .7, .6, .65, .5, .5, .45, .4, .42, .36]], ['Paid without review', '93%', [.8, .82, .81, .85, .86, .88, .87, .9, .9, .92, .92, .93]]]} />
      <div className="grid grid-cols-[minmax(0,1fr)] lg:grid-cols-[minmax(0,.86fr)_minmax(0,1fr)]">
        <ul className={clsx('max-lg:border-b lg:border-r', LINE)}>
          {PAY.map((x, n) => { const risk = sum(x.s); return (
            <li key={x.n} className={clsx('border-b last:max-lg:border-b-0', LINE)}><button type="button" aria-pressed={i === n} onClick={() => setI(n)} className={clsx('relative grid w-full grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-3.5 px-4 py-3.5 text-left transition-colors sm:px-7', i === n ? 'bg-[var(--s1)]' : 'hover:bg-[var(--s0)]')}>
              {i === n && <motion.span layoutId="payrow" transition={spring} className="absolute inset-y-0 left-0 w-[3px] bg-[var(--at)]" />}
              <Face n={x.k} c={x.c} className="h-9 w-9 text-[12.500px]" />
              <span className="min-w-0"><span className="block truncate text-[15.500px] font-semibold leading-tight">{x.n}</span><span className="mt-0.5 block truncate text-[14px] text-[var(--c2)]">{x.m}, {x.ago} ago</span></span>
              <span className="text-right"><span className="block text-[16px] font-bold leading-tight tabular-nums">{usd(x.a)}</span>
                {s[n] ? <span className={clsx('mt-0.5 block text-[14px] font-semibold', s[n] === 'ok' ? 'text-[#6fdcae]' : 'text-[#ff9a8a]')}>{s[n] === 'ok' ? 'Approved' : 'On hold'}</span>
                  : <span className="mt-1.5 flex items-center justify-end gap-2 text-[13.500px] font-semibold tabular-nums text-[var(--c2)]">Risk {risk}<span className="h-[5px] w-10 bg-[var(--s3)]"><span className="block h-full" style={{ width: `${risk}%`, background: heat(risk) }} /></span></span>}</span>
            </button></li>
          ) })}
          <li className="hidden px-6 py-5 text-[14.500px] leading-snug text-[var(--c2)] lg:block">Payouts under your own limit and risk score go out on their own. Only these need a person.</li>
        </ul>
        <Pane>
          <div className="flex flex-wrap items-start justify-between gap-x-6 gap-y-2"><p className="text-[40px] font-semibold leading-none tracking-[-0.055em] tabular-nums">{usd(p.a)}</p><p className="text-right text-[15px] font-semibold" style={{ color: heat(r) }}><span className="text-[26px] font-semibold tracking-[-0.04em] tabular-nums">{r}</span> risk score</p></div>
          <p className="mt-1.5 text-[15.500px] text-[var(--c2)]">{p.w}</p>

          {/* what the score is made of, on the scale it is read against */}
          <div className="mt-5 flex h-3 w-full gap-[2px] overflow-hidden bg-[var(--s2)]" aria-hidden="true">{p.s.map((v, n) => <motion.span key={WHY[n]} initial={false} animate={{ width: `${v}%` }} transition={spring} className="h-full" style={{ background: heat(r), opacity: 1 - n * 0.2 }} />)}</div>
          <dl className="mt-2.5 grid grid-cols-4 gap-2 text-[14px]">{p.s.map((v, n) => <div key={WHY[n]}><dt className="flex items-center gap-1.5 text-[var(--c2)]"><span className="h-2 w-2 shrink-0" style={{ background: heat(r), opacity: 1 - n * 0.2 }} />{WHY[n]}</dt><dd className="font-bold tabular-nums">{v}</dd></div>)}</dl>

          <p className="mt-6 flex justify-between text-[14.500px] font-medium text-[var(--c2)]">Money in and out, twelve weeks</p>
          <div className="relative mt-2 flex h-[68px] items-center gap-[3px]" aria-hidden="true"><span className="absolute inset-x-0 top-1/2 border-t border-[var(--s4)]" />{p.f.map((v, n) => <span key={n} className="relative h-full flex-1"><motion.span initial={false} animate={{ height: `${Math.abs(v) / 160 * 48}%` }} transition={spring} className={clsx('absolute inset-x-0', v < 0 ? 'top-1/2' : 'bottom-1/2')} style={{ background: v < 0 ? 'var(--at)' : 'var(--s4)' }} /></span>)}</div>
          <p className="mt-1 flex gap-4 text-[14px] text-[var(--c2)]"><span className="flex items-center gap-1.5"><span className="h-2 w-2 bg-[var(--s4)]" />Deposits</span><span className="flex items-center gap-1.5"><span className="h-2 w-2 bg-[var(--at)]" />Withdrawals</span></p>

          <ul className="mt-5 grid sm:grid-cols-2 sm:gap-x-6">{p.e.map(([a, b, y, I]) => <li key={a} className={clsx('flex items-center gap-3 border-t py-3 text-[15px]', LINE)}><I className="h-[19px] w-[19px] shrink-0 text-[var(--c2)]" strokeWidth={1.800} /><span className="min-w-0 flex-1 font-semibold leading-tight">{a}<span className="mt-0.5 block text-[14px] font-normal leading-snug text-[var(--c2)]">{b}</span></span>{y ? <Check className="h-[18px] w-[18px] shrink-0 text-[#4fd39a]" strokeWidth={3} /> : <CircleAlert className="h-[18px] w-[18px] shrink-0 text-[#ffa24d]" strokeWidth={2.400} />}</li>)}</ul>
          <div className={clsx('flex flex-wrap gap-2 border-t pt-4', LINE)}>{!st ? <><B onClick={() => mark('ok')}>Approve payout</B><B ghost onClick={() => mark('no')}>Hold and ask</B></> : <B ghost onClick={() => mark(undefined)}>{st === 'ok' ? 'Approved. Undo' : 'On hold. Undo'}</B>}</div>
        </Pane>
      </div>
    </>
  )
}

/* ── protect a player ── */
const WK = [[60, 20, 10], [80, 30, 10], [40, 10, 10], [120, 40, 20], [160, 60, 20], [100, 30, 20], [210, 80, 20], [90, 40, 10]]
const DAY = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']
/* play by hour: evenings, later at the weekend */
const hours = (d: number, h: number) => { const late = d > 3 ? 22.5 : 20.5, g = Math.exp(-((h - late) ** 2) / (d > 3 ? 9 : 5)), noon = d > 4 ? 0.45 * Math.exp(-((h - 15) ** 2) / 6) : 0; return Math.min(1, (g * (0.55 + ((d * 37) % 5) / 10) + noon)) }
const SHADE = ['var(--at)', 'color-mix(in oklab, var(--at) 58%, #16100e)', 'color-mix(in oklab, var(--at) 30%, #16100e)']
export function Protect() {
  const log = useLog()
  const [lim, setLim] = useState(200), [brk, setBrk] = useState(false), [mk, setMk] = useState(true)
  const over = WK.filter((w) => sum(w) > lim).length
  return (
    <>
      <Title t="Sam Bello" state={<State tone={brk ? 'no' : 'ok'}>{brk ? 'On a break' : 'Active'}</State>}><B ghost onClick={() => { setBrk(false); setMk(true); setLim(200) }}>Reset</B></Title>
      <Stats items={[['Playing since', 'Feb 2024'], ['This week', '$140 in'], ['Usual session', '48 min', [.4, .5, .45, .5, .6, .55, .7, .6, .75, .7, .8, .82]], ['Limits set by', 'Player']]} />
      <div className="grid grid-cols-[minmax(0,1fr)] lg:grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)]">
        <div className="min-w-0">
          <Pane>
            <p className="flex flex-wrap items-baseline justify-between gap-x-4 text-[15.500px] font-semibold tracking-[-0.015em]">Deposits by week<span className="text-[14.500px] font-medium text-[var(--c2)]">{over ? `${over} of 8 over this limit` : 'All within this limit'}</span></p>
            <div className="relative mt-5 h-[168px]" role="img" aria-label={`Weekly deposits against a limit of $${lim}. ${over} of 8 weeks are over it.`}>
              <div className="absolute inset-0 flex items-end gap-2 sm:gap-3">{WK.map((w, i) => { const o = sum(w) > lim; return <span key={i} className="flex flex-1 flex-col-reverse gap-[2px] transition-opacity duration-300" style={{ height: `${(sum(w) / 400) * 100}%`, opacity: o ? 1 : 0.42 }}>{w.map((v, k) => <span key={k} style={{ flex: v, background: SHADE[k] }} />)}</span> })}</div>
              <motion.span className="absolute inset-x-0 border-t-2 border-dashed border-[var(--c1)]" animate={{ bottom: `${(lim / 400) * 100}%` }} initial={false} transition={spring}><span className="absolute -top-[14px] right-0 bg-[var(--c1)] px-2 py-[2px] text-[13.500px] font-semibold tabular-nums text-[#16100e]">${lim}</span></motion.span>
            </div>
            <p className={clsx('mt-3 flex gap-5 border-t pt-3 text-[14px] text-[var(--c2)]', LINE)}>{['Sportsbook', 'Poker', 'Lottery'].map((t, k) => <span key={t} className="flex items-center gap-1.5"><span className="h-2.5 w-2.5" style={{ background: SHADE[k] }} />{t}</span>)}</p>
          </Pane>
          <Pane className={clsx('border-t', LINE)}>
            <p className="text-[15.500px] font-semibold tracking-[-0.015em]">When Sam plays</p>
            <div className="mt-3 grid grid-cols-[34px_minmax(0,1fr)] items-center gap-y-[3px] text-[13.500px] text-[var(--c2)]" role="img" aria-label="Play by hour of the week. Most of it falls in the evening, later on Friday and Saturday.">
              {DAY.map((d, n) => <div key={d} className="contents"><span>{d}</span><svg viewBox="0 0 240 10" className="w-full" aria-hidden="true">{Array.from({ length: 24 }, (_, h) => { const v = hours(n, h), z = 1.6 + v * 6.8; return <rect key={h} x={h * 10 + 5 - z / 2} y={5 - z / 2} width={z} height={z} fill={v > 0.12 ? 'var(--at)' : 'var(--s4)'} opacity={v > 0.12 ? 0.45 + v * 0.55 : 1} /> })}</svg></div>)}
              <span /><span className="mt-1 flex justify-between"><span>00:00</span><span>12:00</span><span>23:00</span></span>
            </div>
          </Pane>
        </div>
        <div className={clsx('min-w-0 bg-[var(--s1)] max-lg:border-t lg:border-l', LINE)}>
          <Pane className="!pb-3"><Slide label="Weekly deposit limit" v={`$${lim}`} min={50} max={400} step={10} value={lim} onChange={(e) => setLim(+e.target.value)} done={(n) => log(`Set Sam’s weekly limit to $${n}`)} /></Pane>
          <div className={clsx('divide-y divide-[var(--ln2)] border-y px-4 sm:px-7', LINE)}>
            <Toggle on={brk} set={() => { log(brk ? 'Ended Sam’s break' : 'Started a seven day break for Sam'); setBrk(!brk); if (!brk) setMk(false) }} t="Take a seven day break" d="Stops play on every product" />
            <Toggle on={mk} set={() => { log(mk ? 'Stopped marketing to Sam' : 'Allowed marketing to Sam'); setMk(!mk) }} t="Marketing messages" d="Email, push and text" />
          </div>
          <Pane>
            <p className="text-[15.500px] font-semibold tracking-[-0.015em]">{brk ? 'Stopped everywhere' : 'Applies everywhere'}</p>
            <ul className={clsx('mt-3 grid grid-cols-2 border-l border-t', LINE)}>{products.map((x) => <li key={x.slug} className={clsx('flex items-center gap-2.5 border-b border-r bg-[var(--s0)] px-3 py-3 text-[14.500px] font-semibold leading-tight', LINE)}><Glyph flat slug={x.slug} tone={brk ? 'var(--s4)' : 'color-mix(in oklab, var(--at) 62%, #16100e)'} className={clsx('h-7 w-7 shrink-0 transition-opacity', brk && 'opacity-45')} /><span className="min-w-0">{x.name}<span className={clsx('block text-[13.500px] font-medium', brk ? 'text-[#ff9a8a]' : 'text-[#6fdcae]')}>{brk ? 'Closed' : `$${lim} shared`}</span></span></li>)}</ul>
          </Pane>
        </div>
      </div>
    </>
  )
}

/* ── run a promotion ── */
const SEG = [['New this week', 420, 'Signed up in the last seven days'], ['Quiet for 14 days', 1180, 'Played before, not lately'], ['Poker regulars', 260, 'Three or more tables a week']] as const
export function Promo() {
  const log = useLog(), brand = useContext(BrandScope)
  const [g, setG] = useState(1), [v, setV] = useState(10), [take, setTake] = useState(20), [sent, setSent] = useState(false)
  const all = SEG[g][1], out = Math.round(all * 0.04), n = all - out, claim = Math.round(n * take / 100)
  const steps: [string, number][] = [['In the group', all], ['Can be sent it', n], ['Likely to claim', claim]]
  const edit = (f: () => void) => { f(); setSent(false) }
  return (
    <>
      <Title t="Friday free bet" state={<State tone={sent ? 'ok' : 'wait'}>{sent ? 'Scheduled' : 'Draft'}</State>}><B onClick={() => { log(sent ? 'Cancelled the Friday free bet' : `Scheduled a $${v} free bet for ${n.toLocaleString('en-US')} players`); setSent((x) => !x) }}>{sent ? 'Cancel' : 'Schedule for Friday'}</B></Title>
      <Stats items={[['Running now', '3'], ['Spent this month', '$18,240', [.1, .2, .3, .35, .4, .5, .55, .6, .7, .75, .85, .9]], ['Budget left', '$6,760'], ['Came back to play', '31%', [.4, .42, .5, .48, .55, .6, .58, .62, .7, .72, .75, .8]]]} />
      <div className="grid grid-cols-[minmax(0,1fr)] lg:grid-cols-[minmax(0,1fr)_290px]">
        <div className="min-w-0">
          <div className={clsx('grid grid-cols-3 border-b', LINE)} role="group" aria-label="Who gets it">
            {SEG.map(([t, c, d], i) => <button key={t} type="button" aria-pressed={g === i} onClick={() => edit(() => setG(i))} className={clsx('relative flex flex-col px-3 py-4 text-left transition-colors sm:px-7', LINE, i && 'border-l', g === i ? 'bg-[var(--s1)]' : 'hover:bg-[var(--s0)]')}>
              {g === i && <motion.span layoutId="seg" transition={spring} className="absolute inset-x-0 top-0 h-[3px] bg-[var(--at)]" />}
              <span className="block text-[14.500px] font-semibold leading-tight sm:text-[15px]">{t}</span><span className="mt-auto block pt-2 text-[24px] sm:text-[28px] font-semibold leading-none tracking-[-0.05em] tabular-nums">{c.toLocaleString('en-US')}</span><span className="mt-2 hidden text-[14px] leading-snug text-[var(--c2)] sm:block">{d}</span>
            </button>)}
          </div>
          <Pane className="grid gap-x-8 gap-y-3 sm:grid-cols-2">
            <Slide label="Free bet value" v={`$${v}`} min={5} max={50} step={5} value={v} onChange={(e) => edit(() => setV(+e.target.value))} done={(x) => log(`Set the free bet to $${x}`)} />
            <Slide label="Expected take-up" v={`${take}%`} min={5} max={60} step={5} value={take} onChange={(e) => edit(() => setTake(+e.target.value))} />
          </Pane>
          <Pane className={clsx('border-t', LINE)}>
            <p className="text-[15.500px] font-semibold tracking-[-0.015em]">Who it reaches</p>
            <ul className="mt-3 space-y-2.5">{steps.map(([t, c], k) => <li key={t} className="grid grid-cols-[112px_minmax(0,1fr)_52px] items-center gap-3 text-[14.500px] sm:grid-cols-[130px_minmax(0,1fr)_60px]"><span className="text-[var(--c2)]">{t}</span><span className="block h-7 bg-[var(--s2)]"><motion.span initial={false} animate={{ width: `${(c / 1180) * 100}%` }} transition={spring} className="block h-full" style={{ background: SHADE[2 - k] }} /></span><span className="text-right text-[16px] font-bold tabular-nums">{c.toLocaleString('en-US')}</span></li>)}</ul>
            <p className="mt-4 flex items-start gap-2.5 text-[14.500px] leading-snug text-[var(--c2)]"><ShieldCheck className="h-[19px] w-[19px] shrink-0 text-[#4fd39a]" strokeWidth={2} />{out} players on a break or at their limit are left out.</p>
          </Pane>
          <dl className={clsx('grid grid-cols-2 border-t', LINE)}>
            <Pane className="!py-5"><dt className="text-[14.500px] text-[var(--c2)]">Likely cost</dt><dd className="mt-1.5 text-[34px] font-semibold leading-none tracking-[-0.055em] tabular-nums">{usd(claim * v)}</dd></Pane>
            <Pane className={clsx('border-l !py-5', LINE)}><dt className="text-[14.500px] text-[var(--c2)]">Most it can cost</dt><dd className="mt-1.5 text-[34px] font-semibold leading-none tracking-[-0.055em] tabular-nums text-[var(--c2)]">{usd(n * v)}</dd></Pane>
          </dl>
        </div>
        {/* the message as it lands on a lock screen */}
        <div className={clsx('relative flex min-h-[380px] flex-col overflow-hidden bg-[#0e0a08] px-5 pb-6 pt-9 text-white max-lg:border-t lg:border-l', LINE)}>
          <span className="absolute inset-0 transition-colors duration-700" style={{ background: `radial-gradient(120% 70% at 50% 108%, ${brand.acc}, transparent 70%)` }} aria-hidden="true" />
          <div className="relative text-center"><p className="text-[16px] font-medium text-white/85">Friday</p><p className="text-[68px] font-semibold leading-none tracking-[-0.05em] tabular-nums">17:00</p></div>
          <div className="relative mt-auto rounded-[20px] bg-white/[.94] p-3.5 text-[#17130f] shadow-[0_20px_34px_-16px_rgba(0,0,0,.7)]">
            <div className="flex gap-3"><span className="relative grid h-10 w-10 shrink-0 place-items-center overflow-hidden rounded-[10px]"><Blend acc={brand.acc} cell={2} deep /><BrandMark brand={brand} ink="#fff" className="relative h-[22px] w-[22px]" /></span>
              <div className="min-w-0 flex-1"><p className="flex justify-between gap-2 text-[14px]"><span className="truncate font-semibold">{brand.name}</span><span className="text-[#6a635c]">now</span></p><p className="mt-0.5 text-[15px] font-semibold leading-snug tracking-[-0.015em]">Your ${v} free bet is ready</p><p className="text-[14.500px] leading-snug text-[#3f3833]">Use it on any match until Sunday.</p></div></div>
          </div>
          <p className="relative mt-4 text-center text-[14.500px] font-medium text-white/85">What {n.toLocaleString('en-US')} players get</p>
        </div>
      </div>
    </>
  )
}
