import { useEffect, useRef, useState } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import clsx from 'clsx'
import { Check } from 'lucide-react'

const ASKS = [
  { t: 'Friday poker offer', d: '260 tickets at $5 each', n: '$1,300', s: 'in total' },
  { t: 'Hold one withdrawal', d: 'New bank account', n: '$5,150', s: 'waiting for a decision' },
  { t: 'Weekly finance report', d: 'Last week, all products', n: '1', s: 'late result to check' },
]
/** The operator's side of Turbo MCP: what the agents prepared, waiting on a thumb. Example data. */
export default function Approvals() {
  const [done, setDone] = useState<Record<number, 'yes' | 'no'>>({})
  const left = ASKS.length - Object.keys(done).length, now = ASKS.findIndex((_, i) => !done[i]), A = ASKS[now]
  /* the card goes, so the focus moves on to the next one */
  const root = useRef<HTMLDivElement>(null), acted = useRef(false)
  const act = (f: (x: typeof done) => typeof done) => { acted.current = true; setDone(f) }
  useEffect(() => { if (acted.current) { acted.current = false; root.current?.querySelector<HTMLElement>(`[data-go="${now}"]`)?.focus({ preventScroll: true }) } }, [now])
  return (
    <div ref={root} className="flex h-full flex-col px-[18px] pb-7 pt-3">
      <div className="flex items-baseline justify-between"><p className="text-[30px] font-semibold tracking-[-0.045em]">Approvals</p><p className="text-[15px] font-semibold tabular-nums text-[var(--at)]">{left} waiting</p></div>
      <ul className="mt-4">
        {ASKS.map((a, i) => (
          <li key={a.t} className={clsx('flex items-center gap-3 border-t border-[var(--ln)] py-3 transition-opacity duration-500', i !== now && 'opacity-55')}>
            <span className="min-w-0 flex-1 truncate text-[15px] font-semibold tracking-[-0.02em]">{a.t}</span>
            {done[i] ? <span className="flex items-center gap-1 text-[13.500px] font-semibold">{done[i] === 'yes' ? <><Check className="h-4 w-4 text-[var(--up)]" strokeWidth={3} />Approved</> : 'Sent back'}</span> : i === now && <span className="h-2 w-2 rounded-full [background:var(--fill)]" />}
          </li>
        ))}
      </ul>
      <div className="relative mt-auto min-h-[300px] border-t border-[var(--ln)]">
        <AnimatePresence mode="popLayout" initial={false}>
          <motion.div key={now} initial={{ opacity: 0, y: 40 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, x: 90 }} transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }} className="flex min-h-[300px] flex-col pt-5">
            {A ? <>
              <p className="text-[15px] text-[var(--mu)]">Your agent prepared this</p>
              <p className="mt-1 text-[21px] font-semibold leading-[1.15] tracking-[-0.035em]">{A.d}</p>
              <p className="mt-5 text-[52px] font-semibold leading-none tracking-[-0.06em]">{A.n}</p><p className="mt-1 text-[15px] text-[var(--mu)]">{A.s}</p>
              <div className="mt-auto grid grid-cols-[1fr_1.700fr] gap-2">
                <button type="button" onClick={() => act((x) => ({ ...x, [now]: 'no' }))} className="h-[52px] bg-[var(--sf2)] text-[15.500px] font-semibold">Send back</button>
                <button type="button" data-go={now} onClick={() => act((x) => ({ ...x, [now]: 'yes' }))} className="h-[52px] bg-[#f7f1ec] text-[15.500px] font-semibold text-[#16100e]">Approve</button>
              </div>
            </> : <>
              <p className="mt-6 text-[34px] font-semibold leading-[1.02] tracking-[-0.05em]">Nothing left to approve.</p>
              <button type="button" data-go={now} onClick={() => act(() => ({}))} className="mt-auto h-[52px] bg-[var(--sf2)] text-[15.500px] font-semibold">Start again</button>
            </>}
          </motion.div>
        </AnimatePresence>
      </div>
    </div>
  )
}
