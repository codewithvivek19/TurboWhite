import { useContext, useState } from 'react'
import clsx from 'clsx'
import { Check, CircleAlert } from 'lucide-react'
import Device from '../../components/demo/Device'
import { useMedia } from '../../lib/media'
import Blend from '../../components/brand/Blend'
import { BrandMark, BrandScope } from '../../components/demo/kit'
import { useFollowFocus } from '../../lib/focus'
import { B, field, Lab, Pick, Slide, Task, Toggle, usd } from './parts'

const Card = ({ children, className }: { children: React.ReactNode; className?: string }) => <div className={clsx('w-full rounded-[20px] bg-white p-4 text-[16px] leading-snug text-[#17130f]', className)}>{children}</div>
/** The message as it lands on a player's phone. */
function Note({ t, d }: { t: string; d: string }) {
  const brand = useContext(BrandScope)
  return (
    <Card className="flex gap-3">
      <span className="relative grid h-12 w-12 shrink-0 place-items-center overflow-hidden rounded-[12px]"><Blend acc={brand.acc} deep /><BrandMark brand={brand} ink="#fff" className="relative h-[26px] w-[26px]" /></span>
      <span className="min-w-0 flex-1"><span className="flex justify-between gap-3 text-[14px] text-[#5f5851]"><span className="truncate">{brand.name}</span>now</span><span className="mt-1 block font-semibold tracking-[-0.015em]">{t}</span><span className="mt-0.5 block text-[#4a433d]">{d}</span></span>
    </Card>
  )
}

/** The player's own phone, showing only its top half: what your decision looks like from their side. */
function Phone({ children, app }: { children: React.ReactNode; /** the app is open, so no clock */ app?: boolean }) {
  const brand = useContext(BrandScope), wide = useMedia('(min-width: 1024px)'), size = wide ? 730 : 640
  return (
    <div className="relative -mx-5 -mb-5 h-[364px] overflow-hidden sm:-mx-7 sm:-mb-7 lg:-mx-8 lg:-mb-8 lg:h-auto lg:flex-1">
      <div className="absolute left-1/2 top-3 -translate-x-1/2"><Device pose={{ x: 3, y: -7, z: 0 }} size={size} brand={brand} lean={2} sway={0}>
        <div className="absolute inset-0"><Blend acc={brand.acc} deep /><div className="absolute inset-0 bg-[linear-gradient(rgba(12,8,6,.5),rgba(12,8,6,.72))]" /></div>
        <div className="relative px-3 pt-1 text-white">{!app && <><p className="text-center text-[16px] font-medium">Friday 12 June</p><p className="text-center text-[64px] font-semibold leading-[.95] tracking-[-0.05em]">9:41</p></>}<div className="mt-4">{children}</div></div>
      </Device></div>
    </div>
  )
}

const S = ({ children }: { children: React.ReactNode }) => <strong className="font-semibold">{children}</strong>

/* ── approve a withdrawal ── */
const PROOF: [string, string, boolean][] = [['Identity', 'Verified in March', true], ['Bank account', 'Same name, used before', true], ['Phone', 'New, first seen today', false]]
export function Withdrawal() {
  const [st, set] = useState<'ok' | 'no'>(), f = useFollowFocus<HTMLDivElement>(), go = (s?: 'ok' | 'no') => { f.next(s ? '[data-b=undo]' : `[data-b=${st}]`); set(s) }
  return (
    <div ref={f.ref}><Task title="Approve a withdrawal" sees="What Jonas asked for and the checks on the account." sets="Whether to pay it or ask Jonas for more." about={<>Jonas Reed asked to withdraw <S>$2,400</S> to a bank account.</>} label="What Jonas sees"
      view={<Phone>{st === 'ok' ? <Note t="Your $2,400 is on its way" d="Thanks for waiting." /> : st === 'no' ? <Note t="Please confirm your new phone" d="Then we can continue with your $2,400." /> : <Note t="We’re checking your withdrawal" d="We’ll tell you when it’s done." />}</Phone>}
      result={st === 'ok' ? <><S>Approved.</S> Jonas has been told.</> : st === 'no' ? <><S>On hold.</S> Jonas has been asked to confirm the phone.</> : 'Two checks passed. The new phone needs your decision.'}
      actions={st ? <B key="undo" data-b="undo" ghost onClick={() => go()}>Undo</B> : <><B data-b="no" ghost onClick={() => go('no')}>Hold and ask</B><B data-b="ok" onClick={() => go('ok')}>Approve</B></>}>
      <ul className="overflow-hidden rounded-[12px] border border-[rgba(255,238,224,.22)] bg-[#16100e]">
        {PROOF.map(([a, b, y], i) => (
          <li key={a} className={clsx('flex min-h-[60px] items-center gap-4 px-4 py-3 text-[16px] sm:px-5', i && 'border-t border-[rgba(255,238,224,.12)]')}>
            {y ? <Check className="h-6 w-6 shrink-0 text-[#5fdca6]" strokeWidth={2.600} aria-hidden="true" /> : <CircleAlert className="h-6 w-6 shrink-0 text-[#ffb05c]" strokeWidth={2.200} aria-hidden="true" />}
            <span className="flex-1"><span className="block font-semibold leading-tight">{a}</span><span className="mt-1 block text-[14px] text-[var(--c2)]">{b}</span></span>
            <span className={clsx('text-right font-medium', y ? 'text-[#7be3b8]' : 'text-[#ffc07d]')}>{y ? 'Passed' : 'Needs a look'}</span>
          </li>
        ))}
      </ul>
    </Task></div>
  )
}

/* ── open a market ── */
const CLOSES = ['31 December, 18:00', '30 December, 18:00'], SOURCES = ['National weather service', 'City weather station']
export function OpenMarket() {
  const brand = useContext(BrandScope), [q, setQ] = useState('Will it snow in the capital on New Year’s Eve?'), [closes, setCloses] = useState(CLOSES[0]), [by, setBy] = useState(SOURCES[0]), [live, setLive] = useState(false)
  const text = q.trim(), bad = !text ? 'Write a question.' : !text.endsWith('?') ? 'End the question with a question mark.' : '', edit = (f: () => void) => { f(); setLive(false) }
  return (
    <Task title="Open a market" sees="The question as players will see it." sets="The wording, the closing time and the source that settles it." label="What players see"
      view={<Phone app><Card>
        <p className="flex items-center gap-2 text-[14px] font-semibold"><BrandMark brand={{ ...brand, dark: false }} className="h-5 w-5 shrink-0" /><span className="truncate">{brand.name}</span></p>
        <p className="mt-3 line-clamp-3 text-[18px] font-semibold leading-[1.22] tracking-[-0.025em] [overflow-wrap:anywhere]">{q || 'Your question'}</p>
        <div className="mt-4 grid grid-cols-2 gap-2.5 text-center font-semibold"><span className="grid h-12 place-items-center rounded-[12px] [background:var(--fill)] text-[var(--on)]">Yes</span><span className="grid h-12 place-items-center rounded-[12px] bg-[#f1ede7]">No</span></div>
        <p className="mt-4 text-[14px] text-[#4a433d]">Closes {closes}<br />Settled by {by}</p>
      </Card></Phone>}
      result={bad || (live ? <><S>Published.</S> Players can now see this market.</> : 'Players see the closing time and the source before they buy.')}
      actions={<B disabled={!!bad} ghost={live} onClick={() => setLive((l) => !l)}>{live ? 'Undo' : 'Publish market'}</B>}>
      <label className="block"><Lab>Question</Lab><textarea rows={2} maxLength={120} className={clsx(field, '!h-auto resize-none py-3.5 leading-snug')} value={q} onChange={(e) => edit(() => setQ(e.target.value))} /></label>
      <div className="grid gap-6 sm:grid-cols-2"><Pick label="Closes" items={CLOSES} value={closes} set={(v) => edit(() => setCloses(v))} /><Pick label="Settled by" items={SOURCES} value={by} set={(v) => edit(() => setBy(v))} /></div>
    </Task>
  )
}

/* ── protect a player ── */
const WEEKS = [90, 120, 60, 180, 240, 150, 310, 140]
export function Protect() {
  const [lim, setLim] = useState(200), [rest, setRest] = useState(false), [saved, setSaved] = useState(false), over = WEEKS.filter((w) => w > lim).length
  return (
    <Task title="Protect a player" sees="Sam’s deposits over the last eight weeks." sets="A weekly limit, a seven-day break, or both." about="Sam Bello asked for a weekly deposit limit." label="Sam’s last eight weeks"
      view={<div role="img" aria-label={`Eight weeks of deposits. ${over} of them are over a limit of $${lim}.`}>
        <div className="relative mt-3 h-[180px] lg:h-[400px]">
          <div className="absolute inset-0 flex items-end gap-2.5 sm:gap-3">{WEEKS.map((w, i) => <span key={i} className="flex-1 rounded-t-[4px]" style={{ height: `${w / 4.2}%`, background: w > lim ? 'var(--at)' : 'var(--s4)' }} />)}</div>
          <span className="absolute inset-x-0 border-t-2 border-dashed border-[var(--c1)]" style={{ bottom: `${lim / 4.2}%` }}><span className="absolute -top-[17px] right-0 rounded-[6px] bg-[var(--c1)] px-2.5 py-1 text-[14px] font-semibold leading-tight text-[#16100e]">${lim} limit</span></span>
        </div>
      </div>}
      result={saved ? (rest ? <><S>Saved.</S> Sam’s break ends in seven days. The ${lim} weekly limit applies after that.</> : <><S>Saved.</S> Sam can deposit up to ${lim} a week.</>) : over ? `${over} of the last 8 weeks went over $${lim}.` : `No week went over $${lim}.`}
      actions={<B ghost={saved} onClick={() => setSaved((s) => !s)}>{saved ? 'Undo' : rest ? 'Save limit and start break' : 'Save limit'}</B>}>
      <Slide label="Weekly deposit limit" v={`$${lim}`} min={50} max={400} step={10} value={lim} onChange={(e) => { setLim(+e.target.value); setSaved(false) }} />
      <Toggle on={rest} set={() => { setRest((r) => !r); setSaved(false) }} t="Add a seven-day break" d="Sam can’t deposit or play during the break." />
    </Task>
  )
}

/* ── run a promotion ── */
const SEG = [['New this week', 420], ['Quiet for 14 days', 1180], ['Poker regulars', 260]] as const
export function Promo() {
  const [g, setG] = useState(1), [v, setV] = useState(10), [sent, setSent] = useState(false)
  const n = SEG[g][1], edit = (f: () => void) => { f(); setSent(false) }
  return (
    <Task title="Run a promotion" sees="How many players match and the total value." sets="Who gets the free bet and what it’s worth." about="Set up a free bet for Friday." label="What each player gets"
      view={<Phone><Note t={`Your $${v} free bet is ready`} d="Use it by Sunday." /></Phone>}
      result={sent ? <><S>Scheduled.</S> {n.toLocaleString('en-US')} players will get it on Friday at 17:00.</> : <>{n.toLocaleString('en-US')} free bets of ${v} each, <S>{usd(n * v)} in total stakes</S>.</>}
      actions={<B ghost={sent} onClick={() => setSent((s) => !s)}>{sent ? 'Undo' : 'Schedule for Friday'}</B>}>
      <fieldset><legend className="text-[16px] font-medium text-[var(--c2)]">Who gets it</legend>
        <div className="mt-2 grid gap-2.5 sm:grid-cols-3">
          {SEG.map(([t, c], i) => (
            <label key={t} className={clsx('relative flex min-h-[46px] cursor-pointer items-center justify-between gap-2 rounded-[12px] border bg-[#16100e] px-4 py-3 transition-colors has-[:focus-visible]:outline has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-bone sm:min-h-[84px] sm:flex-col sm:items-start', g === i ? 'border-[var(--c1)] shadow-[inset_0_0_0_1px_var(--c1)]' : 'border-[rgba(255,238,224,.22)] hover:border-[rgba(255,238,224,.4)]')}>
              <input type="radio" name="segment" checked={g === i} onChange={() => edit(() => setG(i))} className="absolute inset-0 cursor-pointer opacity-0" />
              <span className="text-[16px] font-medium leading-tight">{t}</span><span className="text-[16px] text-[var(--c2)]">{c.toLocaleString('en-US')} players</span>
            </label>
          ))}
        </div>
      </fieldset>
      <Slide label="Value of each free bet" v={`$${v}`} min={5} max={50} step={5} value={v} onChange={(e) => edit(() => setV(+e.target.value))} />
    </Task>
  )
}
