import { useState, type ReactNode } from 'react'
import { AnimatePresence, motion, useReducedMotion } from 'motion/react'
import clsx from 'clsx'
import { BadgeCheck, Bell, Calendar, Check, ChartNoAxesColumn, CircleAlert, Fingerprint, HeartHandshake, Landmark, Megaphone, MonitorSmartphone, Search, Settings, ShieldCheck, Smartphone, TrendingUp, Users, Wallet, type LucideIcon } from 'lucide-react'
import { BRANDS, BrandMark, Wordmark } from '../components/demo/kit'
import ShellCanvas from '../components/brand/ShellCanvas'
import Sketch from '../components/brand/Sketch'
import { lit } from '../lib/lit'

/** Four real jobs in an illustrative back office. Example data throughout, and labelled so. */
const JOBS: { t: string; d: string; i: LucideIcon; nav: string }[] = [
  { t: 'Open a market', d: 'Write it, check it, publish it.', i: TrendingUp, nav: 'Markets' },
  { t: 'Approve a withdrawal', d: 'See the evidence, then decide.', i: Wallet, nav: 'Payouts' },
  { t: 'Protect a player', d: 'One limit, every product.', i: HeartHandshake, nav: 'Players' },
  { t: 'Run a promotion', d: 'Know the cost before it sends.', i: Megaphone, nav: 'Campaigns' },
]
const SIDE: [string, LucideIcon, string?][] = [['Overview', ChartNoAxesColumn], ['Markets', TrendingUp], ['Payouts', Wallet, '4'], ['Players', Users], ['Campaigns', Megaphone], ['Compliance', ShieldCheck], ['Settings', Settings]]

export default function BackOffice() {
  const [j, setJ] = useState(0)
  const calm = useReducedMotion()
  return (
    <section id="back-office" className="relative scroll-mt-16 overflow-hidden bg-night pt-[clamp(5rem,10vw,9rem)] text-bone">
      <div className="wrap relative">
        <div className="grid gap-6 lg:grid-cols-[1.25fr_1fr] lg:items-end lg:gap-16">
          <h2 className="t-section max-w-[14ch]">Run the whole floor from one screen.</h2>
          <p className="copy-lg max-w-[32rem] !text-bone/80"><strong className="!text-bone">One back office for every product.</strong> Pick a job and try it.</p>
        </div>
      </div>

      <div className="relative mt-10 lg:mt-14">
        <ShellCanvas className="absolute inset-x-0 bottom-0 h-[74%] w-full" wide={{ center: [0.5, -0.55], scale: 1.15, dark: 1, fade: [0, -1, 0.42], light: [0, 0.9] }} />
        <div className="wrap relative pb-5">
          {/* tabs and dashboard are one frame: ruled cells, crosses on the joints, light on the chosen cell */}
          <div className="relative border border-white/25 bg-night">
            {['left-0 top-0', 'left-full top-0', 'left-1/2 top-0 lg:left-1/4', 'left-1/2 top-0 max-lg:hidden', 'left-3/4 top-0 max-lg:hidden'].map((c) => <Cross key={c} className={c} />)}
            <div className="relative grid grid-cols-2 lg:grid-cols-4" role="tablist" aria-label="Back office jobs">
              {JOBS.map((x, i) => (
                <button key={x.t} id={`job-${i}`} role="tab" aria-selected={j === i} aria-controls="job-panel" type="button" onClick={() => setJ(i)} {...lit} className={clsx('lit group relative flex min-w-0 flex-col justify-between gap-6 overflow-hidden border-white/25 p-4 text-left sm:p-6 lg:h-[236px]', i % 2 && 'border-l', i === 2 && 'lg:border-l', i > 1 && 'max-lg:border-t')}>
                  {j === i && (
                    <motion.span layoutId={calm ? undefined : 'job'} transition={{ type: 'spring', stiffness: 260, damping: 32 }} className="pointer-events-none absolute inset-0 -z-10" aria-hidden="true">
                      <span className="absolute inset-0 bg-[radial-gradient(90%_80%_at_50%_0%,rgba(255,140,40,.5),rgba(240,90,4,.16)_48%,transparent_78%)]" />
                      <span className="dots absolute inset-0 text-[#ff8a2b] opacity-70 [mask-image:linear-gradient(180deg,#000,transparent_62%)]" />
                      <span className="absolute inset-x-0 top-0 h-[2px] bg-[#ffb066] shadow-[0_0_22px_4px_rgba(255,130,30,.9)]" />
                    </motion.span>
                  )}
                  <Sketch k={(['market', 'pay', 'limit', 'promo'] as const)[i]} on={j === i} />
                  <span><span className="block text-[17px] font-semibold leading-[1.15] tracking-[-0.025em] sm:text-[20px]">{x.t}</span><span className={clsx('mt-1.5 hidden text-[15.500px] leading-snug transition-colors sm:block', j === i ? 'text-bone/90' : 'text-bone/65')}>{x.d}</span></span>
                </button>
              ))}
            </div>
          <div id="job-panel" role="tabpanel" aria-labelledby={`job-${j}`} className="app min-w-0 overflow-hidden bg-white text-[#15161a] lg:grid lg:grid-cols-[216px_minmax(0,1fr)]">
            <aside className="hidden flex-col border-r border-[#ebebee] bg-[#f7f7f8] p-3.5 lg:flex" aria-hidden="true">
              <span className="flex items-center gap-2.5 px-1.5 pb-5 pt-1"><BrandMark brand={BRANDS[2]} className="h-6 w-6" /><Wordmark brand={BRANDS[2]} px={17} /></span>
              {SIDE.map(([s, I, n]) => <span key={s} className={clsx('relative flex h-10 items-center gap-2.5 rounded-[11px] px-2.5 text-[14.500px] font-medium transition-colors duration-300', s === JOBS[j].nav ? 'bg-white font-semibold shadow-[0_1px_2px_rgba(20,20,30,.12),0_0_0_1px_rgba(20,20,30,.05)]' : 'text-[#5c5e68]')}><I className={clsx('h-[17px] w-[17px]', s === JOBS[j].nav && 'text-[#d4480f]')} strokeWidth={2} />{s}{n && <span className="ml-auto rounded-full bg-[#ffe7d1] px-1.5 text-[12px] font-semibold text-[#8a3400]">{n}</span>}</span>)}
              <span className="mt-auto flex items-center gap-2.5 border-t border-[#ebebee] px-1.5 pt-3.5"><Face n="MO" c="#7c5cff" /><span className="text-[13.500px] font-semibold leading-tight">Mina Okafor<span className="block font-normal text-[#676973]">Operations</span></span></span>
            </aside>
            <div className="flex min-w-0 flex-col">
              <div className="flex h-[58px] items-center gap-3 border-b border-[#ebebee] px-4 sm:px-6" aria-hidden="true">
                <span className="text-[14.500px] font-semibold">{JOBS[j].nav}</span>
                <span className="ml-auto hidden h-9 w-[250px] items-center gap-2 rounded-[11px] bg-[#f3f3f5] px-3 text-[13.500px] text-[#676973] md:flex"><Search className="h-4 w-4" />Search players, bets, markets</span>
                <span className="ml-auto grid h-9 w-9 place-items-center rounded-[11px] bg-[#f3f3f5] md:ml-0"><Bell className="h-4 w-4" strokeWidth={2} /></span>
              </div>
              <div className="min-h-[560px] p-4 sm:p-6">
                <AnimatePresence mode="wait" initial={false}>
                  <motion.div key={j} initial={calm ? false : { opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}>{[<OpenMarket key="a" />, <Withdrawal key="b" />, <Protect key="c" />, <Promo key="d" />][j]}</motion.div>
                </AnimatePresence>
              </div>
            </div>
          </div>
          </div>
          <p className="mx-auto mt-5 w-fit rounded-[3px] bg-night px-3.5 py-1.5 text-center text-[15px] text-bone/85">Illustrative interface with example data.</p>
        </div>
      </div>
    </section>
  )
}

const Cross = ({ className }: { className: string }) => <svg viewBox="0 0 13 13" aria-hidden="true" className={clsx('absolute z-10 h-[13px] w-[13px] -translate-x-1/2 -translate-y-1/2 text-[#ffb066]', className)}><path d="M6.500 0v13M0 6.500h13" stroke="currentColor" /></svg>

/* ── parts ── */
const Face = ({ n, c, big }: { n: string; c: string; big?: boolean }) => <span className={clsx('grid shrink-0 place-items-center rounded-full font-semibold text-white', big ? 'h-14 w-14 text-[18px]' : 'h-9 w-9 text-[12.500px]')} style={{ background: `linear-gradient(150deg, color-mix(in oklab, ${c} 70%, white), color-mix(in oklab, ${c} 80%, black))` }}>{n}</span>
const Head = ({ t, s, children }: { t: string; s?: ReactNode; children?: ReactNode }) => <div className="mb-5 flex flex-wrap items-center gap-x-3 gap-y-2"><h3 className="text-[23px] font-bold leading-tight tracking-[-0.035em]">{t}</h3>{s}<span className="flex gap-2 sm:ml-auto">{children}</span></div>
const TONE = { wait: 'bg-[#fff0de] text-[#8a3a00]', ok: 'bg-[#dcf5e8] text-[#07623d]', no: 'bg-[#fde4e2] text-[#97190f]' }
const Tag = ({ children, tone = 'wait' }: { children: ReactNode; tone?: keyof typeof TONE }) => <span className={clsx('inline-flex h-7 items-center gap-1.5 rounded-full px-2.5 text-[13px] font-semibold', TONE[tone])}><span className="h-1.5 w-1.5 rounded-full bg-current" />{children}</span>
const Box = ({ children, className }: { children: ReactNode; className?: string }) => <div className={clsx('rounded-[18px] border border-[#e8e8ec] bg-white p-4 sm:p-5', className)}>{children}</div>
const Lab = ({ children, v }: { children: ReactNode; v?: ReactNode }) => <span className="flex items-baseline justify-between text-[14px] font-medium text-[#5c5e68]">{children}{v !== undefined && <span className="text-[16px] font-bold tabular-nums text-[#15161a]">{v}</span>}</span>
const inp = 'mt-1.5 h-11 w-full truncate rounded-[12px] border border-[#dcdce1] bg-white px-3 text-[15.500px] font-medium text-[#15161a]'
const B = ({ children, ghost, ...r }: { ghost?: boolean } & React.ButtonHTMLAttributes<HTMLButtonElement>) => <button type="button" {...r} className={clsx('h-11 rounded-[13px] px-4 text-[15px] font-semibold transition-[background-color,transform] active:scale-[.98]', ghost ? 'bg-[#f0f0f3] hover:bg-[#e6e6ea]' : 'bg-[#15161a] text-white shadow-[inset_0_1px_0_rgba(255,255,255,.2)] hover:bg-[#2c2d34]')}>{children}</button>
const Toggle = ({ on, set, t, d }: { on: boolean; set: () => void; t: string; d: string }) => (
  <button type="button" role="switch" aria-checked={on} onClick={set} className="flex w-full items-center justify-between gap-4 py-3.5 text-left">
    <span><span className="block text-[15.500px] font-semibold">{t}</span><span className="text-[14px] text-[#5c5e68]">{d}</span></span>
    <span className={clsx('relative h-[30px] w-[50px] shrink-0 rounded-full transition-colors duration-300', on ? 'bg-[#e8590c]' : 'bg-[#c9cad1]')}><span className={clsx('absolute left-[3px] top-[3px] h-6 w-6 rounded-full bg-white shadow-[0_2px_4px_rgba(0,0,0,.25)] transition-transform duration-300', on && 'translate-x-5')} /></span>
  </button>
)

function OpenMarket() {
  const [q, setQ] = useState('Will it snow in the capital on New Year’s Eve?')
  const [fee, setFee] = useState(2)
  const [open, setOpen] = useState(50)
  const [live, setLive] = useState(false)
  const ok = q.trim().endsWith('?') && q.length > 12
  return (
    <div>
      <Head t="New market" s={<Tag tone={live ? 'ok' : 'wait'}>{live ? 'Live' : 'Draft'}</Tag>}><B ghost onClick={() => { setQ('Will it snow in the capital on New Year’s Eve?'); setFee(2); setOpen(50); setLive(false) }}>Reset</B><B disabled={!ok} onClick={() => setLive((l) => !l)}>{live ? 'Pause market' : 'Publish market'}</B></Head>
      <div className="grid grid-cols-[minmax(0,1fr)] gap-4 xl:grid-cols-[minmax(0,1fr)_330px]">
        <div className="space-y-4">
          <Box>
            <label className="block"><Lab>Question</Lab><textarea rows={2} className={clsx(inp, '!h-auto !whitespace-normal py-2.5 !text-[18px] !font-semibold leading-snug tracking-[-0.02em]')} value={q} onChange={(e) => { setQ(e.target.value); setLive(false) }} /></label>
            <div className="mt-4 grid gap-4 sm:grid-cols-2">
              <label className="block"><Lab>Settled by</Lab><select className={inp}><option>National weather service</option><option>Official results page</option></select></label>
              <label className="block"><Lab>Closes</Lab><select className={inp}><option>31 Dec, 18:00</option><option>30 Dec, 18:00</option></select></label>
            </div>
          </Box>
          <Box className="grid gap-x-8 gap-y-4 sm:grid-cols-2">
            <label className="block"><Lab v={`${open}%`}>Opening price</Lab><input type="range" min={5} max={95} value={open} onChange={(e) => setOpen(+e.target.value)} className="slider mt-1 w-full" /></label>
            <label className="block"><Lab v={`${fee}%`}>Trading fee</Lab><input type="range" min={0} max={5} step={0.5} value={fee} onChange={(e) => setFee(+e.target.value)} className="slider mt-1 w-full" /></label>
          </Box>
          <ul className="grid gap-2 sm:grid-cols-3">{[['Asks one clear question', ok], ['Source is public', true], ['Closes before the result', true]].map(([t, y]) => <li key={t as string} className="flex items-center gap-2 rounded-[13px] bg-[#f5f5f7] px-3 py-2.5 text-[14px] font-medium leading-tight">{y ? <span className="grid h-5 w-5 shrink-0 place-items-center rounded-full bg-[#12a066] text-white"><Check className="h-3 w-3" strokeWidth={3.500} /></span> : <CircleAlert className="h-5 w-5 shrink-0 text-[#c2410c]" />}{t}</li>)}</ul>
        </div>
        <div className="rounded-[18px] bg-[#f5f5f7] p-4">
          <p className="text-[14px] font-medium text-[#5c5e68]">What players see</p>
          <div className="mt-3 rounded-[18px] bg-white p-4 shadow-[0_10px_24px_-12px_rgba(20,20,40,.3)]">
            <p className="text-[17px] font-bold leading-[1.22] tracking-[-0.03em]">{q || 'Your question'}</p>
            <p className="mt-3 text-[40px] font-extrabold leading-none tracking-[-0.055em] tabular-nums">{open}%</p>
            <svg viewBox="0 0 260 70" className="mt-3 w-full" aria-hidden="true"><defs><linearGradient id="om" x1="0" y1="0" x2="0" y2="1"><stop stopColor="#12b76a" stopOpacity=".3" /><stop offset="1" stopColor="#12b76a" stopOpacity="0" /></linearGradient></defs><path d={`M0 ${64 - open * 0.55}C60 ${70 - open * 0.6} 90 ${54 - open * 0.5} 140 ${62 - open * 0.55}S220 ${60 - open * 0.58} 260 ${62 - open * 0.56}V70H0Z`} fill="url(#om)" /><path d={`M0 ${64 - open * 0.55}C60 ${70 - open * 0.6} 90 ${54 - open * 0.5} 140 ${62 - open * 0.55}S220 ${60 - open * 0.58} 260 ${62 - open * 0.56}`} fill="none" stroke="#0b9a58" strokeWidth="2.500" /></svg>
            <div className="mt-3 grid grid-cols-2 gap-2 text-[15px] font-bold tabular-nums"><span className="flex h-11 items-center justify-between rounded-[13px] bg-[#0b7a4b] px-3.5 text-white"><span>Yes</span>{open}¢</span><span className="flex h-11 items-center justify-between rounded-[13px] bg-[#f0f0f3] px-3.5"><span>No</span>{100 - open}¢</span></div>
          </div>
          <p className="mt-3 text-[14px] leading-snug text-[#5c5e68]">{live ? `Live now. You earn ${fee}% of every trade.` : `You will earn ${fee}% of every trade.`}</p>
        </div>
      </div>
    </div>
  )
}

const PAY = [
  { n: 'Jonas Reed', k: 'JR', c: '#e8590c', a: 2400, m: 'Bank transfer', r: 46, w: 'Larger than this player’s usual payout', e: [['Identity', 'Verified in March', 1, Fingerprint], ['Bank account', 'Same name, used before', 1, Landmark], ['Play pattern', 'One large sportsbook win', 1, BadgeCheck], ['Device', 'New phone, first seen today', 0, MonitorSmartphone]] },
  { n: 'Priya Nair', k: 'PN', c: '#0e9f6e', a: 310, m: 'Card', r: 12, w: 'First withdrawal on the account', e: [['Identity', 'Verified today', 1, Fingerprint], ['Card', 'Matches the deposit card', 1, Landmark], ['Play pattern', 'Poker, steady stakes', 1, BadgeCheck], ['Device', 'Known laptop', 1, MonitorSmartphone]] },
  { n: 'Theo Lund', k: 'TL', c: '#5b4be6', a: 5150, m: 'Stablecoin', r: 81, w: 'New wallet address and a fast deposit cycle', e: [['Identity', 'Verified in June', 1, Fingerprint], ['Wallet', 'Address added an hour ago', 0, Landmark], ['Play pattern', 'Deposited and withdrew, few bets', 0, BadgeCheck], ['Device', 'Known phone', 1, MonitorSmartphone]] },
  { n: 'Ana Costa', k: 'AC', c: '#d6336c', a: 780, m: 'Bank transfer', r: 20, w: 'Address changed this week', e: [['Identity', 'Verified in January', 1, Fingerprint], ['Bank account', 'Used eleven times', 1, Landmark], ['Play pattern', 'Lottery and casino', 1, BadgeCheck], ['Address', 'New, proof uploaded', 0, MonitorSmartphone]] },
] as const
function Withdrawal() {
  const [s, setS] = useState<Record<number, 'ok' | 'no' | undefined>>({})
  const [i, setI] = useState(0)
  const p = PAY[i], st = s[i], col = p.r > 65 ? '#d92d20' : p.r > 35 ? '#e8890c' : '#12a066'
  return (
    <div>
      <Head t="Payouts to review" s={<Tag tone={PAY.every((_, n) => s[n]) ? 'ok' : 'wait'}>{PAY.filter((_, n) => !s[n]).length} waiting</Tag>} />
      <div className="grid grid-cols-[minmax(0,1fr)] gap-4 xl:grid-cols-[minmax(0,.92fr)_minmax(0,1fr)]">
        <ul className="flex gap-2 overflow-x-auto [scrollbar-width:none] xl:block xl:space-y-2">
          {PAY.map((x, n) => (
            <li key={x.n} className="shrink-0"><button type="button" aria-pressed={i === n} onClick={() => setI(n)} className={clsx('flex w-full items-center gap-3 rounded-[16px] border p-3 text-left transition-[border-color,background-color]', i === n ? 'border-[#15161a] bg-white' : 'border-transparent bg-[#f5f5f7] hover:bg-[#eeeef1]')}>
              <Face n={x.k} c={x.c} /><span className="min-w-0 flex-1 text-[15px] font-semibold leading-tight">{x.n}<span className="block text-[13.500px] font-normal text-[#5c5e68]">{x.m}</span></span><span className="text-right text-[15.500px] font-bold tabular-nums">${x.a.toLocaleString('en-US')}<span className={clsx('block text-[13px] font-semibold', s[n] === 'ok' ? 'text-[#07623d]' : s[n] === 'no' ? 'text-[#97190f]' : 'text-[#8a3a00]')}>{s[n] === 'ok' ? 'Approved' : s[n] === 'no' ? 'On hold' : 'Review'}</span></span>
            </button></li>
          ))}
        </ul>
        <Box>
          <div className="flex items-start justify-between gap-4">
            <div><p className="text-[38px] font-extrabold leading-none tracking-[-0.055em] tabular-nums">${p.a.toLocaleString('en-US')}</p><p className="mt-2 max-w-[26ch] text-[15px] leading-snug text-[#5c5e68]">{p.w}</p></div>
            <div className="relative h-[74px] w-[112px] shrink-0"><svg viewBox="0 0 112 66" className="w-full" aria-hidden="true"><path d="M9 60a47 47 0 0 1 94 0" fill="none" stroke="#ededf0" strokeWidth="10" strokeLinecap="round" /><path d="M9 60a47 47 0 0 1 94 0" fill="none" stroke={col} strokeWidth="10" strokeLinecap="round" pathLength="100" strokeDasharray={`${p.r} 200`} className="transition-[stroke-dasharray,stroke] duration-700" /></svg><span className="absolute inset-x-0 bottom-0 text-center text-[22px] font-extrabold leading-none tracking-[-0.04em] tabular-nums">{p.r}<span className="mt-0.5 block text-[12.500px] font-medium tracking-normal text-[#5c5e68]">risk score</span></span></div>
          </div>
          <ul className="mt-4">
            {p.e.map(([a, b, y, I]) => <li key={a} className="flex items-center gap-3 border-t border-[#ededf0] py-2.5 text-[15px]"><span className="grid h-9 w-9 shrink-0 place-items-center rounded-[11px] bg-[#f5f5f7]"><I className="h-[17px] w-[17px]" strokeWidth={2} /></span><span className="flex-1 font-semibold leading-tight">{a}<span className="block text-[14px] font-normal text-[#5c5e68]">{b}</span></span>{y ? <Check className="h-[18px] w-[18px] text-[#12a066]" strokeWidth={3} /> : <CircleAlert className="h-[19px] w-[19px] text-[#d9680c]" strokeWidth={2.200} />}</li>)}
          </ul>
          <div className="mt-3 flex flex-wrap gap-2">{!st ? <><B onClick={() => setS({ ...s, [i]: 'ok' })}>Approve payout</B><B ghost onClick={() => setS({ ...s, [i]: 'no' })}>Hold and ask player</B></> : <B ghost onClick={() => setS({ ...s, [i]: undefined })}>{st === 'ok' ? 'Approved. Undo' : 'On hold. Undo'}</B>}</div>
          <p className="mt-3 text-[14px] text-[#5c5e68]">{st ? 'Added to the audit record.' : 'Your decision is recorded with your name and the time.'}</p>
        </Box>
      </div>
    </div>
  )
}

const WK = [90, 120, 60, 180, 240, 150, 310, 140]
function Protect() {
  const [lim, setLim] = useState(200)
  const [brk, setBrk] = useState(false)
  const [mk, setMk] = useState(true)
  const over = WK.filter((w) => w > lim).length
  return (
    <div>
      <Head t="Player care" s={<Tag tone={brk ? 'no' : 'ok'}>{brk ? 'On a break' : 'Active'}</Tag>} />
      <div className="grid grid-cols-[minmax(0,1fr)] gap-4 xl:grid-cols-[minmax(0,1.25fr)_minmax(0,1fr)]">
        <Box>
          <div className="flex items-center gap-3.5"><Face n="SB" c="#0e7490" big /><span className="text-[19px] font-bold leading-tight tracking-[-0.03em]">Sam Bello<span className="block text-[14.500px] font-normal tracking-normal text-[#5c5e68]">Plays sportsbook, poker and lottery</span></span></div>
          <p className="mt-5 flex items-baseline justify-between text-[14px] font-medium text-[#5c5e68]">Deposits, last eight weeks<span>{over ? `${over} over the new limit` : 'All within the limit'}</span></p>
          <div className="relative mt-3 h-[196px]" role="img" aria-label={`Weekly deposits against a limit of $${lim}`}>
            <div className="absolute inset-0 flex items-end gap-2 sm:gap-3">{WK.map((w, i) => <span key={i} className="relative flex-1 overflow-hidden rounded-[9px] transition-[background-color] duration-500" style={{ height: `${(w / 400) * 100}%`, background: w > lim ? '#f07004' : '#d9dbe2' }} />)}</div>
            <motion.span className="absolute inset-x-0 border-t-2 border-dashed border-[#15161a]" animate={{ bottom: `${(Math.min(lim, 400) / 400) * 100}%` }} initial={false} transition={{ type: 'spring', stiffness: 260, damping: 30 }}><span className="absolute -top-[15px] right-0 rounded-[8px] bg-[#15161a] px-2 py-[3px] text-[13px] font-semibold tabular-nums text-white">${lim}</span></motion.span>
          </div>
        </Box>
        <div className="space-y-4">
          <Box><label className="block"><Lab v={`$${lim}`}>Weekly deposit limit</Lab><input type="range" min={50} max={400} step={10} value={lim} onChange={(e) => setLim(+e.target.value)} className="slider mt-1 w-full" /></label><p className="mt-1 text-[14px] text-[#5c5e68]">This week so far: $140</p></Box>
          <Box className="!py-1.5 divide-y divide-[#ededf0]"><Toggle on={brk} set={() => { setBrk(!brk); if (!brk) setMk(false) }} t="Take a seven day break" d="Stops play on every product" /><Toggle on={mk} set={() => setMk(!mk)} t="Marketing messages" d="Email, push and text" /></Box>
          <p className="flex items-center gap-2.5 px-1 text-[15px] font-medium"><ShieldCheck className="h-5 w-5 shrink-0 text-[#12a066]" strokeWidth={2} />{brk ? 'All play is stopped for seven days.' : 'Applies to all six products at once.'}</p>
        </div>
      </div>
    </div>
  )
}

const SEG = [['New this week', 420, '#2f6bff'], ['Quiet for 14 days', 1180, '#e8590c'], ['Poker regulars', 260, '#7a2390']] as const
function Promo() {
  const [g, setG] = useState(1)
  const [v, setV] = useState(10)
  const [sent, setSent] = useState(false)
  const n = SEG[g][1]
  return (
    <div>
      <Head t="Friday free bet" s={<Tag tone={sent ? 'ok' : 'wait'}>{sent ? 'Scheduled' : 'Draft'}</Tag>}><B onClick={() => setSent((x) => !x)}>{sent ? 'Cancel' : 'Schedule for Friday'}</B></Head>
      <div className="grid grid-cols-[minmax(0,1fr)] gap-4 xl:grid-cols-[minmax(0,1fr)_300px]">
        <div className="space-y-4">
          <Box>
            <Lab>Who gets it</Lab>
            <div className="mt-2.5 grid gap-2 sm:grid-cols-3">{SEG.map(([t, c, col], i) => <button key={t} type="button" aria-pressed={g === i} onClick={() => { setG(i); setSent(false) }} className={clsx('rounded-[15px] border p-3.5 text-left transition-colors', g === i ? 'border-[#15161a]' : 'border-transparent bg-[#f5f5f7] hover:bg-[#eeeef1]')}><span className="block text-[14.500px] font-semibold">{t}</span><span className="mt-1.5 block text-[25px] font-extrabold leading-none tracking-[-0.045em] tabular-nums">{c.toLocaleString('en-US')}</span><span className="mt-3 block h-1.5 overflow-hidden rounded-full bg-[#e3e4e9]"><span className="block h-full rounded-full" style={{ width: `${(c / 1180) * 100}%`, background: col }} /></span></button>)}</div>
          </Box>
          <Box><label className="block"><Lab v={`$${v}`}>Free bet value</Lab><input type="range" min={5} max={50} step={5} value={v} onChange={(e) => { setV(+e.target.value); setSent(false) }} className="slider mt-1 w-full" /></label></Box>
          <div className="grid gap-4 sm:grid-cols-2">
            <Box className="!bg-[#15161a] !text-white"><p className="text-[14px] text-white/75">Most it can cost</p><p className="mt-1.5 text-[36px] font-extrabold leading-none tracking-[-0.055em] tabular-nums">${(n * v).toLocaleString('en-US')}</p></Box>
            <Box className="flex items-center gap-3 !bg-[#f5f5f7] !border-transparent text-[14.500px] leading-snug"><ShieldCheck className="h-6 w-6 shrink-0 text-[#12a066]" strokeWidth={2} />Players on a break or over their limits are left out.</Box>
          </div>
        </div>
        <div className="relative overflow-hidden rounded-[18px] bg-[url(/brand/shell-gold.webp)] bg-cover p-4">
          <p className="w-fit rounded-[9px] bg-white px-2.5 py-1 text-[14px] font-semibold">What players get</p>
          <div className="mt-4 rounded-[20px] bg-white p-3.5 shadow-[0_18px_30px_-14px_rgba(120,50,0,.5)]">
            <p className="flex items-center gap-2 text-[13px] text-[#5c5e68]"><BrandMark brand={BRANDS[2]} className="h-5 w-5" />Ostra<span className="ml-auto">Fri 17:00</span></p>
            <p className="mt-2 text-[15.500px] font-bold leading-snug tracking-[-0.02em]">Your ${v} free bet is ready</p><p className="text-[14.500px] leading-snug text-[#3f4149]">Use it on any match this weekend.</p>
          </div>
          <div className="mt-2 flex items-center gap-2 rounded-[14px] bg-white px-3.5 py-2.5 text-[14px] font-semibold"><Smartphone className="h-4 w-4" />Push<Calendar className="ml-3 h-4 w-4" />Expires Sunday</div>
        </div>
      </div>
    </div>
  )
}
