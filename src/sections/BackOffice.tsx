import { useCallback, useRef, useState, type CSSProperties } from 'react'
import { AnimatePresence, motion, useReducedMotion } from 'motion/react'
import clsx from 'clsx'
import { Bell, ChartNoAxesColumn, ChevronsUpDown, HeartHandshake, Megaphone, Search, Settings, ShieldCheck, TrendingUp, Users, Wallet, type LucideIcon } from 'lucide-react'
import { BRANDS, BrandMark, BrandScope, Wordmark } from '../components/demo/kit'
import Sketch from '../components/brand/Sketch'
import { domain, skin, useBrand } from '../lib/brand'
import { lit } from '../lib/lit'
import { OpenMarket, Promo, Protect, Withdrawal } from './backoffice/jobs'
import { Face, LINE, Log } from './backoffice/parts'

/**
 * Four real jobs in an illustrative back office. It wears the visitor's brand once they have typed one, its sums are
 * worked out rather than typed in, and everything done in it lands in the record. Example data throughout, and labelled so.
 */
const JOBS: { t: string; d: string; i: LucideIcon; nav: string }[] = [
  { t: 'Open a market', d: 'Write it, check it, publish it.', i: TrendingUp, nav: 'Markets' },
  { t: 'Approve a withdrawal', d: 'See the evidence, then decide.', i: Wallet, nav: 'Payouts' },
  { t: 'Protect a player', d: 'One limit, every product.', i: HeartHandshake, nav: 'Players' },
  { t: 'Run a promotion', d: 'Know the cost before it sends.', i: Megaphone, nav: 'Campaigns' },
]
const SIDE: [string, LucideIcon][] = [['Overview', ChartNoAxesColumn], ['Markets', TrendingUp], ['Payouts', Wallet], ['Players', Users], ['Campaigns', Megaphone], ['Compliance', ShieldCheck], ['Settings', Settings]]

type Line = { id: number; at: string; who: string; what: string; you?: boolean }
const PAST: Line[] = [
  { id: -1, at: '14:01', who: 'Ravi Shah', what: 'Settled the cup final market' },
  { id: -2, at: '13:52', who: 'Risk rules', what: 'Sent four payouts for review' },
  { id: -3, at: '13:40', who: 'Lena Moss', what: 'Raised the live odds margin to 5%' },
  { id: -4, at: '13:18', who: 'Turbo agent', what: 'Drafted the Friday free bet' },
  { id: -5, at: '12:55', who: 'Ravi Shah', what: 'Opened the ice hockey markets' },
  { id: -6, at: '12:31', who: 'Lena Moss', what: 'Closed two stale poker tables' },
  { id: -7, at: '12:04', who: 'Risk rules', what: 'Paid 212 withdrawals without review' },
  { id: -8, at: '11:47', who: 'Turbo agent', what: 'Flagged a duplicate account' },
]

export default function BackOffice() {
  const [j, setJ] = useState(0)
  const own = useBrand(), brand = own.name.trim() ? own : BRANDS[2]
  const [record, setRecord] = useState(PAST), [wait, setWait] = useState(4), n = useRef(0), paid = useRef<Record<number, 'ok' | 'no' | undefined>>({})
  const log = useCallback((what: string) => setRecord((r) => { if (r[0].you && r[0].what === what) return r; n.current += 1; const m = 2 + n.current; return [{ id: n.current, at: `${14 + Math.floor(m / 60)}:${String(m % 60).padStart(2, '0')}`, who: 'You', what, you: true }, ...r].slice(0, 12) }), [])
  const calm = useReducedMotion()
  return (
    <section id="back-office" data-sky="night" className="relative pb-[420px] pt-[400px] text-bone [--dawn:340] [--dusk:340] lg:pb-[560px] lg:pt-[580px] lg:[--dawn:480] lg:[--dusk:480]">
      <div className="wrap relative">
        <div className="grid gap-6 lg:grid-cols-[1.25fr_1fr] lg:items-end lg:gap-16">
          <h2 className="t-section max-w-[14ch]">Run the whole floor from one screen.</h2>
          <p className="copy-lg max-w-[32rem] !text-bone/80"><strong className="!text-bone">One back office for every product.</strong> Pick a job and try it.</p>
        </div>

        {/* four jobs on one line; the light runs along it to the one in hand */}
        <div className="mt-14 grid grid-cols-2 gap-x-5 gap-y-7 lg:mt-20 lg:grid-cols-4 lg:gap-x-8" role="tablist" aria-label="Back office jobs">
          {JOBS.map((x, i) => (
            <button key={x.t} id={`job-${i}`} role="tab" aria-selected={j === i} aria-controls="job-panel" type="button" onClick={() => setJ(i)} className="group relative flex min-w-0 flex-col items-start border-t border-white/25 pb-1 pt-5 text-left sm:flex-row sm:gap-5 sm:pt-6">
              {j === i && <motion.span layoutId={calm ? undefined : 'job'} transition={{ type: 'spring', stiffness: 210, damping: 30 }} className="pointer-events-none absolute -top-px left-0 right-0 h-[2px] bg-[linear-gradient(90deg,#ffd29c,#f58220_55%,rgba(245,130,32,0))]" aria-hidden="true"><span className="absolute left-0 top-0 h-16 w-3/4 bg-[radial-gradient(60%_100%_at_20%_0%,rgba(255,140,40,.28),transparent)]" /></motion.span>}
              <Sketch k={(['market', 'pay', 'limit', 'promo'] as const)[i]} on={j === i} className={clsx('h-[52px] w-[52px] shrink-0 transition-opacity duration-300 lg:h-[60px] lg:w-[60px]', j === i ? '' : 'opacity-60 group-hover:opacity-100')} />
              <span className={clsx('relative transition-opacity duration-300 max-sm:mt-3', j === i ? '' : 'opacity-70 group-hover:opacity-100')}><span className="block text-[17px] font-semibold leading-[1.15] tracking-[-0.025em] sm:text-[19px]">{x.t}</span><span className="mt-1.5 hidden text-[15.500px] leading-snug text-bone/80 sm:block">{x.d}</span></span>
            </button>
          ))}
        </div>
      </div>

      <div className="relative mt-10 px-3 sm:px-8 lg:mt-14 lg:px-[3.250rem]">
        <div className="relative mx-auto max-w-[1256px]">
          {/* the display it runs on */}
          <div {...lit} className="edge relative rounded-[18px] bg-[#050302] p-[6px] shadow-[0_0_0_1px_rgba(255,236,220,.16),0_80px_120px_-40px_rgba(0,0,0,.9),0_24px_50px_-20px_rgba(0,0,0,.7)] lg:rounded-[22px] lg:p-[9px]">
          <BrandScope.Provider value={brand}><Log.Provider value={log}>
          <div id="job-panel" role="tabpanel" aria-labelledby={`job-${j}`} className="app console relative min-w-0 overflow-hidden rounded-[13px] bg-[#14100e] text-[var(--c1)] lg:grid lg:grid-cols-[212px_minmax(0,1fr)] xl:grid-cols-[212px_minmax(0,1fr)_232px]"
            style={{ ...skin(brand.acc, true), '--brand': brand.acc } as CSSProperties}>
            <aside className={clsx('hidden flex-col border-r bg-[var(--s1)] lg:flex', LINE)} aria-hidden="true">
              <span className={clsx('flex h-[60px] items-center gap-2.5 border-b px-4', LINE)}><BrandMark brand={{ ...brand, dark: true }} className="h-6 w-6" /><span className="min-w-0 flex-1 leading-none"><Wordmark brand={brand} px={15} className="block" /></span><ChevronsUpDown className="h-4 w-4 shrink-0 text-[var(--c2)]" /></span>
              <span className="flex flex-col py-3">
                {SIDE.map(([t, I]) => { const on = t === JOBS[j].nav; return <span key={t} className={clsx('relative flex h-11 items-center gap-3 px-4 text-[15px] transition-colors duration-300', on ? 'font-semibold' : 'font-medium text-[var(--c2)]')}>{on && <motion.span layoutId={calm ? undefined : 'side'} transition={{ type: 'spring', stiffness: 300, damping: 34 }} className="absolute inset-0 bg-[var(--s0)] shadow-[inset_3px_0_0_var(--at)]" />}<I className="relative h-[18px] w-[18px]" strokeWidth={1.900} /><span className="relative">{t}</span>{t === 'Payouts' && wait > 0 && <span className="relative ml-auto grid h-5 min-w-5 place-items-center [background:var(--fill)] px-1 text-[13px] font-bold tabular-nums text-[var(--on)]">{wait}</span>}</span> })}
              </span>
              <span className={clsx('mt-auto border-t px-4 py-4 text-[14px]', LINE)}><span className="block font-semibold">On shift</span><span className="mt-2.5 flex -space-x-1">{[['MO', '#4f3fd0'], ['RS', '#b8480f'], ['LM', '#0b7a55']].map(([k, c]) => <Face key={k} n={k} c={c} className="h-8 w-8 text-[11.500px] ring-2 ring-[#1d1815]" />)}</span><span className="mt-3 block truncate text-[var(--c2)]">desk.{domain(brand.name)}</span></span>
            </aside>

            <div className="flex min-w-0 flex-col">
              <div className={clsx('flex h-[60px] items-center gap-3 border-b px-4 sm:px-6', LINE)} aria-hidden="true">
                <span className="flex min-w-0 items-center gap-2.5 lg:hidden"><BrandMark brand={{ ...brand, dark: true }} className="h-6 w-6" /><Wordmark brand={brand} px={15} /></span>
                <span className="hidden h-9 min-w-0 max-w-[330px] flex-1 items-center gap-2.5 rounded-[5px] bg-[var(--s2)] px-3 text-[14.500px] text-[var(--c2)] lg:flex"><Search className="h-4 w-4" />Search players, bets, markets</span>
                <span className="ml-auto flex items-center gap-4"><span className="hidden items-center gap-2 text-[14.500px] font-medium text-[var(--c2)] sm:flex"><span className="h-2 w-2 rounded-full bg-[#16a36a]" />All products live</span><Bell className="h-[18px] w-[18px]" strokeWidth={1.900} /><Face n="MO" c="#4f3fd0" /></span>
              </div>
              <div className="min-w-0 flex-1 lg:min-h-[700px]">
                <AnimatePresence mode="wait" initial={false}>
                  <motion.div key={j} initial={calm ? false : { opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.26, ease: [0.22, 1, 0.36, 1] }}>{[<OpenMarket key="a" />, <Withdrawal key="b" set={setWait} done={paid.current} />, <Protect key="c" />, <Promo key="d" />][j]}</motion.div>
                </AnimatePresence>
              </div>
            </div>

            {/* the record: a column beside the work on wide screens, the latest lines under it on narrow ones */}
            <aside className={clsx('min-w-0 bg-[var(--s0)] max-xl:border-t lg:max-xl:col-span-2 xl:border-l', LINE)} aria-label="Record of actions">
              <p className={clsx('flex h-[60px] items-center border-b px-4 text-[15.500px] font-semibold tracking-[-0.015em] sm:px-6 xl:px-5', LINE)}>The record</p>
              <ol className="relative overflow-hidden px-4 py-2 sm:px-6 xl:max-h-[700px] xl:px-5" aria-live="polite">
                <AnimatePresence initial={false}>
                  {record.map((x, k) => (
                    <motion.li key={x.id} layout={calm ? false : 'position'} initial={calm ? false : { opacity: 0, x: 18 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }} className={clsx('relative border-b py-3 text-[14.500px] leading-snug last:border-b-0', LINE, k > 2 && 'max-xl:hidden')}>
                      <span className="flex items-center justify-between gap-2 text-[14px] text-[var(--c2)]"><span className="flex items-center gap-2 font-semibold" style={{ color: x.you ? 'var(--at)' : undefined }}><span className="h-2 w-2" style={{ background: x.you ? 'var(--acc)' : 'var(--s4)' }} />{x.who}</span><span className="tabular-nums">{x.at}</span></span>
                      <span className="mt-1 block font-medium">{x.what}</span>
                    </motion.li>
                  ))}
                </AnimatePresence>
              </ol>
            </aside>
          </div>
          </Log.Provider></BrandScope.Provider>
          </div>
          <p className="relative mt-6 text-center text-[15px] text-bone/75">Illustrative interface with example data.</p>
        </div>
      </div>
    </section>
  )
}

