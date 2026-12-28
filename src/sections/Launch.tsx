import { useId, useState } from 'react'
import { Link } from 'react-router-dom'
import clsx from 'clsx'
import { DRAWN } from '../content'
import { useFollowFocus } from '../lib/focus'
import { Arrow } from '../components/ui/Btn'
import AgentLogo, { ASSISTANTS, type Assistant } from '../components/ui/AgentLogo'
import Head from '../components/ui/Head'
import { tabs } from '../components/ui/tabs'

type Job = { k: string; q: string; uses: string; prepares: [string, string][]; approves: [string, string][]; ok: string; done: string; back: string }
const JOBS: Job[] = [
  { k: 'Write an offer', q: 'Write a Friday offer for poker players who haven’t played for two weeks.', uses: 'Poker activity, last 14 days', prepares: [['Offer', '$5 tournament ticket'], ['Message', 'Your $5 poker ticket is ready']], approves: [['Goes to', '260 players'], ['Sends', 'Friday, 17:00'], ['Value', '260 tickets at $5 each, $1,300 in total']], ok: 'Approve and schedule', done: 'Scheduled for Friday.', back: 'Sent back. Nothing is scheduled.' },
  { k: 'Check a withdrawal', q: 'Should we release Theo Lund’s $5,150 withdrawal?', uses: 'Account history', prepares: [['Finding', 'The bank account was added an hour ago'], ['Suggestion', 'Hold it and ask for proof']], approves: [['Withdrawal', '$5,150'], ['Message to Theo', 'Please confirm your new bank account']], ok: 'Approve the hold', done: 'On hold. Theo has been asked for proof.', back: 'Sent back. The withdrawal is still waiting.' },
  { k: 'Write a report', q: 'Put together last week’s numbers for the finance team.', uses: 'Bets, wins and bonuses, last week', prepares: [['Finding', 'One result came in late and isn’t in the totals'], ['Draft', 'Weekly report']], approves: [['Goes to', 'Finance team'], ['Sends', 'Today']], ok: 'Approve and send', done: 'Sent to the finance team.', back: 'Sent back. Nothing was sent to finance.' },
]
/* home has already shown the offer, so the Turbo MCP page opens on another one */
const ORDER = [JOBS[1], JOBS[0], JOBS[2]]
const Rows = ({ title, rows, by }: { title: string; by?: Assistant; rows: [string, string][] }) => (
  <div>
    <h3 className="flex items-center gap-2.5 text-[18px] font-semibold tracking-[-0.02em]">{by && <AgentLogo name={by} className="h-6 w-6" />}{title}</h3>
    <dl className="mt-3 text-[16px] leading-[1.4]">{rows.map(([a, b]) => <div key={a} className="grid gap-x-6 border-t border-[#dccfc3] py-3 sm:grid-cols-[160px_minmax(0,1fr)]"><dt className="text-[#5a4e47]">{a}</dt><dd className="font-medium">{b}</dd></div>)}</dl>
  </div>
)
const key = 'min-h-[46px] rounded-[12px] px-6 py-2 text-[16px] font-semibold leading-tight tracking-[-0.012em] transition-colors duration-150 max-sm:flex-1 max-sm:px-3 max-[359px]:basis-full'

/** The assistants, as one ruled strip along the top of the example. */
function Assistants({ by, set }: { by: Assistant; set: (a: Assistant) => void }) {
  const id = useId()
  return (
    <fieldset className="border-b border-white/15 bg-night text-bone">
      <legend className="sr-only">Show the example with</legend>
      <div className="grid grid-cols-4">
        {ASSISTANTS.map((a, i) => (
          <label key={a} className={clsx('relative flex min-h-[64px] cursor-pointer items-center justify-center gap-2 transition-colors duration-150 max-sm:flex-col max-sm:py-3 sm:min-h-[60px] sm:gap-3.5 has-[:focus-visible]:outline has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-[-6px] has-[:focus-visible]:outline-bone', i && 'border-l border-white/15', !i && 'rounded-tl-[24px]', i === ASSISTANTS.length - 1 && 'rounded-tr-[24px]', by === a ? 'tab-on bg-[#2c211c] [--tab:#f07004]' : 'hover:bg-[#211814]')}>
            <input type="radio" name={id} checked={by === a} onChange={() => set(a)} className="absolute inset-0 h-full w-full cursor-pointer opacity-0" />
            <AgentLogo name={a} className="h-7 w-7 lg:h-7 lg:w-7" /><span className={clsx('text-[14px] tracking-[-0.015em] sm:text-[16px]', by === a ? 'font-semibold' : 'font-medium text-bone/85')}>{a}</span>
          </label>
        ))}
      </div>
    </fieldset>
  )
}
/** One request, the draft it produces and the decision that stays with a person. Mounted afresh for each job. */
function Example({ job, by }: { job: Job; by: Assistant }) {
  const [st, set] = useState<'yes' | 'no'>(), f = useFollowFocus<HTMLDivElement>(), go = (s?: 'yes' | 'no') => { f.next(s ? '[data-b=undo]' : `[data-b=${st}]`); set(s) }
  return (
    <div ref={f.ref} className="relative grid bg-night lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]">
      <div className="flex flex-col p-6 text-bone sm:p-7 lg:p-8 lg:pr-10">
        <h3 className="flex items-center gap-2.5 text-[18px] font-semibold tracking-[-0.02em] lg:mt-auto"><AgentLogo name={by} className="h-6 w-6" />You ask</h3>
        <blockquote className="mt-4 text-pretty text-[26px] font-medium leading-[1.14] tracking-[-0.034em] lg:text-[34px] lg:leading-[1.08] lg:tracking-[-0.042em]">“{job.q}”</blockquote>
        <dl className="mt-7 text-[16px] leading-[1.4]"><div className="flex items-center gap-4 border-t border-white/20 pt-4"><AgentLogo name="MCP" className="h-7 w-7 shrink-0 text-[#ff8a2a]" /><div><dt className="text-bone/80">Reads through Turbo MCP</dt><dd className="mt-0.5 font-medium">{job.uses}</dd></div></div></dl>
      </div>
      <div className="sheet relative m-3 mt-0 rounded-[16px] bg-[#fffdfa] p-5 sm:m-5 sm:mt-0 sm:p-7 lg:m-5 lg:ml-0 lg:p-8">
        <Rows by={by} title="The agent prepares" rows={job.prepares} />
        <div className="mt-7"><Rows title="You approve" rows={job.approves} /></div>
        <div className="mt-5 flex min-h-[46px] flex-wrap items-center gap-3">
          <p aria-live="polite" className={clsx('text-[16px] font-semibold', st ? 'mr-3' : 'absolute')}>{st ? (st === 'yes' ? job.done : job.back) : ''}</p>
          {st
            ? <button key="undo" data-b="undo" type="button" onClick={() => go()} className={clsx(key, 'bg-[#efe6dc] hover:bg-[#e6dacf] max-sm:!flex-none max-sm:!px-6')}>Undo</button>
            : <><button data-b="no" type="button" onClick={() => go('no')} className={clsx(key, 'bg-[#efe6dc] hover:bg-[#e6dacf]')}>Send back</button><button data-b="yes" type="button" onClick={() => go('yes')} className={clsx(key, 'bg-coal text-bone hover:bg-[#33251f]')}>{job.ok}</button></>}
        </div>
      </div>
    </div>
  )
}

/** Home shows one example; the Turbo MCP page lets you pick from three. */
export function Agents({ page }: { page?: boolean }) {
  const [on, set] = useState(0), [by, setBy] = useState<Assistant>('Claude'), T = tabs('ask', ORDER.length, on, set)
  return (
    <section id="agents" className="sec relative isolate">
      <div className="wrap">
        {page ? <Head title="Three things you can ask">Choose a request to see what comes back.</Head> : <Head title="Let an AI agent prepare the work">Turbo MCP connects the AI assistant your team uses to your back office. Here’s one example.</Head>}
        <div className="panel mt-8 panel-line lg:mt-10">
          <Assistants by={by} set={setBy} />
          {page && (
            <div {...T.list} aria-label="Example requests" className="grid border-b border-[#dccfc3] bg-[#fffdfa] sm:grid-cols-3">
              {ORDER.map((x, i) => <button key={x.k} {...T.tab(i)} className={clsx('min-h-[52px] border-[#dccfc3] px-6 text-left text-[16px] font-medium tracking-[-0.015em] !outline-offset-[-5px] transition-colors duration-150 sm:min-h-[60px] sm:px-6 lg:text-[18px]', i && 'max-sm:border-t sm:border-l', on === i ? 'bg-[#efe6dc] font-semibold shadow-[inset_0_3px_0_#16100e]' : 'hover:bg-[#f3e9de]')}>{x.k}</button>)}
            </div>
          )}
          {page ? <div {...T.panel} className="!outline-offset-[-5px]"><Example key={on} job={ORDER[on]} by={by} /></div> : <Example job={JOBS[0]} by={by} />}
        </div>
        <div className="mt-4 flex flex-wrap items-start justify-between gap-x-8 gap-y-2"><p className="max-w-[74ch] text-pretty text-[14px] leading-[1.5] text-[#5f534b]">{DRAWN} Claude, ChatGPT, Gemini and Grok can connect to MCP tools, though not in every app or plan. Check your provider’s rules on gambling first. Logos belong to their owners.</p>{!page && <Link to="/mcp#agents" className="more">See three examples <Arrow className="h-4 w-4" /></Link>}</div>
      </div>
    </section>
  )
}
