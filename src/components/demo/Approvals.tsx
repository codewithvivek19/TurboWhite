import { useState } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import clsx from 'clsx'
import { Check } from 'lucide-react'
import { Logo } from '../../sections/Launch'

const ASKS = [
  { by: 'Claude', t: 'Friday poker offer', d: '$5 ticket for 260 players', n: '$1,300', s: 'most it can cost' },
  { by: 'OpenAI', t: 'Hold one withdrawal', d: 'New wallet, few bets', n: '$5,150', s: 'waiting to leave' },
  { by: 'Gemini', t: 'Weekly finance report', d: 'Matches the ledger', n: '1', s: 'late settlement to check' },
]
/** The operator's side of Turbo MCP: what the agents prepared, waiting on a thumb. Example data. */
export default function Approvals() {
  const [done, setDone] = useState<Record<number, 'yes' | 'no'>>({})
  const left = ASKS.length - Object.keys(done).length, now = ASKS.findIndex((_, i) => !done[i]), A = ASKS[now]
  return (
    <div className="flex h-full flex-col px-[18px] pb-7 pt-3">
      <div className="flex items-baseline justify-between"><p className="text-[30px] font-semibold tracking-[-0.045em]">Approvals</p><p className="text-[15px] font-semibold tabular-nums text-[var(--at)]">{left} waiting</p></div>
      <ul className="mt-4">
        {ASKS.map((a, i) => (
          <li key={a.t} className={clsx('flex items-center gap-3 border-t border-[var(--ln)] py-3 transition-opacity duration-500', i !== now && 'opacity-55')}>
            <Logo n={a.by} dark className="h-6 w-6" /><span className="min-w-0 flex-1 truncate text-[15px] font-semibold tracking-[-0.02em]">{a.t}</span>
            {done[i] ? <span className="flex items-center gap-1 text-[13.500px] font-semibold">{done[i] === 'yes' ? <><Check className="h-4 w-4 text-[var(--up)]" strokeWidth={3} />Approved</> : 'Sent back'}</span> : i === now && <span className="h-2 w-2 rounded-full [background:var(--fill)]" />}
          </li>
        ))}
      </ul>
      <div className="relative mt-auto min-h-[300px] border-t border-[var(--ln)]">
        <AnimatePresence mode="popLayout" initial={false}>
          <motion.div key={now} initial={{ opacity: 0, y: 40 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, x: 90 }} transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }} className="flex min-h-[300px] flex-col pt-5">
            {A ? <>
              <p className="text-[15px] text-[var(--mu)]">{A.by} prepared this</p>
              <p className="mt-1 text-[21px] font-semibold leading-[1.15] tracking-[-0.035em]">{A.d}</p>
              <p className="mt-5 text-[52px] font-semibold leading-none tracking-[-0.06em]">{A.n}</p><p className="mt-1 text-[15px] text-[var(--mu)]">{A.s}</p>
              <div className="mt-auto grid grid-cols-[1fr_1.700fr] gap-2">
                <button type="button" onClick={() => setDone((x) => ({ ...x, [now]: 'no' }))} className="h-[52px] bg-[var(--sf2)] text-[15.500px] font-semibold">Send back</button>
                <button type="button" onClick={() => setDone((x) => ({ ...x, [now]: 'yes' }))} className="h-[52px] [background:var(--fill)] text-[15.500px] font-semibold text-[var(--on)]">Approve</button>
              </div>
            </> : <>
              <p className="mt-6 text-[34px] font-semibold leading-[1.02] tracking-[-0.05em]">Nothing moves without you.</p>
              <button type="button" onClick={() => setDone({})} className="mt-auto h-[52px] bg-[var(--sf2)] text-[15.500px] font-semibold">Start again</button>
            </>}
          </motion.div>
        </AnimatePresence>
      </div>
    </div>
  )
}
