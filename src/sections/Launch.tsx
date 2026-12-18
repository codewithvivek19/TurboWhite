import { useEffect, useRef, useState } from 'react'
import { AnimatePresence, motion, useInView, useReducedMotion } from 'motion/react'
import clsx from 'clsx'
import { Check, LoaderCircle, ShieldCheck } from 'lucide-react'
import { mcpPage } from '../products'
import AgentLogo from '../components/ui/AgentLogo'
import Btn from '../components/ui/Btn'
import DotField from '../components/brand/DotField'
import Sketch, { type SketchName } from '../components/brand/Sketch'
import { lit } from '../lib/lit'

/** Product-page steps: attached cells, one large numeral each. */
export function Steps({ items }: { items: { t: string; d: string }[] }) {
  return (
    <ol className="grid border-l border-t border-[#cdbcae] sm:grid-cols-2 lg:grid-cols-4">
      {items.map((s, i) => (
        <li key={s.t} {...lit} className="lit flex flex-col border-b border-r border-[#cdbcae] p-6 lg:min-h-[320px] lg:p-8">
          <span className="font-brand text-[clamp(4rem,7vw,6.500rem)] leading-[.8] text-[#e2560b]" aria-hidden="true">{i + 1}</span>
          <h3 className="t-card mt-8 lg:mt-auto">{s.t}</h3>
          <p className="copy mt-2.5 !text-[17px]">{s.d}</p>
        </li>
      ))}
    </ol>
  )
}

export const NAMES: Record<string, string> = { openai: 'OpenAI', claude: 'Claude', gemini: 'Gemini', grok: 'Grok', deepseek: 'DeepSeek' }
const MONO = ['OpenAI', 'Grok']
export const Logo = ({ n, className, dark }: { n: string; className?: string; dark?: boolean }) => <AgentLogo name={n} className={clsx(className, MONO.includes(n) && (dark ? '[filter:brightness(0)_invert(1)]' : '[filter:brightness(0)]'))} />

/* the light each agent's cell gives off is its own brand colour */
const GLOW: Record<string, string> = { OpenAI: '#16100e', Claude: '#d97757', Gemini: '#4a7dff', Grok: '#16100e', DeepSeek: '#4d6bfe' }
const ASKS: { i: SketchName; k: string; q: string; does: string[]; a: string; rows: string[][]; ok: string; done: string }[] = [
  { i: 'promo', k: 'Win players back', q: 'Write a Friday offer for poker players who haven’t been back in two weeks.', does: ['Found 260 quiet poker players', 'Left out 14 on a break or at their limit', 'Priced the offer'], a: 'Draft ready. It can cost $1,300 at most.', rows: [['Offer', '$5 tournament ticket'], ['Sends', 'Friday, 17:00'], ['Most it can cost', '$1,300']], ok: 'Approve and schedule', done: 'Scheduled for Friday' },
  { i: 'pay', k: 'Check a payout', q: 'Is the $5,150 withdrawal from Theo Lund safe to release?', does: ['Read the account history', 'Compared devices and wallets', 'Scored the risk at 81'], a: 'I’d hold it. The wallet was added an hour ago.', rows: [['Suggestion', 'Hold and ask for proof'], ['Reason', 'New wallet, few bets'], ['Player message', 'Written, not sent']], ok: 'Approve the hold', done: 'On hold, message sent' },
  { i: 'market', k: 'Write the report', q: 'Put together last week’s numbers for the finance team.', does: ['Pulled bets, wins and bonuses', 'Matched totals to the ledger', 'Flagged one late settlement'], a: 'The report is ready and matches the ledger.', rows: [['Covers', 'All six products'], ['To check', '1 late settlement'], ['Goes to', 'Finance team']], ok: 'Approve and send', done: 'Sent to finance' },
]

export function Agents({ page }: { page?: boolean }) {
  const [m, setM] = useState('Claude')
  const [ask, setAsk] = useState(0)
  const [step, setStep] = useState(0)
  const [done, setDone] = useState(false)
  const calm = useReducedMotion()
  const ref = useRef<HTMLDivElement>(null)
  const seen = useInView(ref, { amount: 0.3, once: true })
  const A = ASKS[ask], LAST = A.does.length + 1
  useEffect(() => {
    if (!seen) return
    if (calm) { setStep(9); return }
    setStep(0)
    const ids = [500, 1350, 2150, 2850].map((t, i) => window.setTimeout(() => setStep(i + 1), t))
    return () => ids.forEach(clearTimeout)
  }, [ask, m, seen, calm])
  const choose = (n: number) => { setDone(false); setAsk(n) }

  return (
    <section id="agents" className={page ? 'sec !pt-0' : 'sec'}>
      <div className="wrap">
        <div className="grid gap-6 lg:grid-cols-[1.25fr_1fr] lg:items-end lg:gap-16">
          <h2 className="t-section max-w-[13ch]">{page ? 'Pick an agent. Give it a job.' : 'Ask an AI agent. Approve the answer.'}</h2>
          <div className="max-w-[32rem]">
            <p className="copy-lg"><strong>Connect the agent you already use.</strong> Through Turbo MCP it prepares campaigns, reports and fraud reviews. Anything that moves money waits for a person.</p>
            {!page && <Btn to="/mcp" variant="ink" className="mt-6">Explore Turbo MCP</Btn>}
          </div>
        </div>

        {/* agent, request, answer: one frame */}
        <div ref={ref} className="relative mt-10 border border-coal bg-[#fffaf5] lg:mt-14">
          {['left-0 top-0', 'left-full top-0', 'left-0 top-full', 'left-full top-full'].map((c) => <svg key={c} viewBox="0 0 13 13" aria-hidden="true" className={clsx('absolute z-10 h-[15px] w-[15px] -translate-x-1/2 -translate-y-1/2 text-[#e2470f]', c)}><path d="M6.500 0v13M0 6.500h13" stroke="currentColor" strokeWidth="1.600" /></svg>)}
          <div className="grid grid-cols-5" role="group" aria-label="Choose an agent">
            {mcpPage.models.map((k, i) => {
              const n = NAMES[k], on = m === n
              return (
                <button key={k} type="button" aria-pressed={on} aria-label={n} onClick={() => { setM(n); setDone(false) }} {...lit} style={{ '--dot': GLOW[n] } as never} className={clsx('lit group relative flex h-[92px] min-w-0 flex-col items-center justify-center gap-2.5 overflow-hidden sm:h-[132px] sm:gap-3 lg:h-[168px] lg:gap-4', i && 'border-l border-[#d6c7b9]')}>
                  {on && (
                    <motion.span layoutId={calm ? undefined : 'agent'} transition={{ type: 'spring', stiffness: 260, damping: 32 }} className="absolute inset-0 -z-10 bg-white" aria-hidden="true">
                      <DotField color={GLOW[n]} from="top" step={6} power={0.85} />
                      <span className="absolute inset-x-0 top-0 h-[4px] transition-colors duration-500" style={{ background: GLOW[n] }} />
                    </motion.span>
                  )}
                  <span className={clsx('grid place-items-center transition-transform duration-500 ease-[cubic-bezier(.22,1,.36,1)]', on ? 'sm:scale-110' : 'group-hover:scale-110')}><Logo n={n} className="h-8 w-8 sm:h-11 sm:w-11 lg:h-14 lg:w-14" /></span>
                  <span className="text-[12.500px] font-semibold tracking-[-0.02em] sm:text-[16px] sm:tracking-[-0.025em] lg:text-[19px]">{n}</span>
                </button>
              )
            })}
          </div>

          <div className="grid border-t border-coal lg:grid-cols-[minmax(0,.82fr)_minmax(0,1fr)]">
            <div className="grid sm:grid-cols-3 lg:grid-cols-1 lg:border-r lg:border-coal" role="group" aria-label="Example requests">
              {ASKS.map((x, i) => (
                <button key={x.k} type="button" aria-pressed={ask === i} onClick={() => choose(i)} {...lit} style={{ '--sk': '#fffaf5' } as never} className={clsx('lit group relative flex min-w-0 items-center gap-4 px-5 py-3.5 text-left transition-colors duration-500 sm:flex-col sm:items-start sm:p-5 lg:flex-row lg:items-center lg:gap-7 lg:p-8', i && 'border-t border-[#d6c7b9] sm:border-l sm:border-t-0 lg:border-l-0 lg:border-t', ask === i ? 'bg-coal text-bone' : 'hover:bg-white')}>
                  <Sketch k={x.i} on={ask === i} className="h-9 w-9 sm:h-14 sm:w-14 lg:h-[72px] lg:w-[72px]" />
                  <span className="min-w-0"><span className="block text-[18px] font-bold leading-[1.15] tracking-[-0.025em] sm:text-[19px] lg:text-[23px]">{x.k}</span><span className={clsx('mt-2 hidden text-[16.500px] leading-[1.4] lg:block', ask === i ? 'text-bone/85' : 'text-[#51453e]')}>{x.q}</span></span>
                </button>
              ))}
            </div>

            <div className="app flex min-w-0 flex-col bg-white text-[#15161a] max-lg:border-t max-lg:border-coal">
              <div className="hidden grid-cols-3 border-b border-[#e6e6ea] sm:grid" role="img" aria-label={`${m} connects through MCP to your back office`}>
                {[
                  <><AnimatePresence mode="wait" initial={false}><motion.span key={m} initial={calm ? false : { y: 12, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: -12, opacity: 0 }} transition={{ duration: 0.16 }}><Logo n={m} className="h-6 w-6" /></motion.span></AnimatePresence><span>{m}</span></>,
                  <><img src="/logos/mcp.svg" alt="" className="h-6 w-6" /><span>Turbo MCP</span></>,
                  <><img src="/brand/snail.png" alt="" className="h-6 w-8 object-contain" /><span>Back office</span></>,
                ].map((c, i) => <span key={i} className={clsx('flex h-[76px] min-w-0 flex-col items-center justify-center gap-1.5 px-1 text-center text-[13.500px] font-semibold leading-none tracking-[-0.01em] sm:h-16 sm:flex-row sm:gap-2.5 sm:text-[15.500px]', i && 'border-l border-[#e6e6ea]')}>{c}</span>)}
              </div>
              <p className="flex h-14 items-center gap-2.5 px-5 text-[15.500px] sm:hidden"><Logo n={m} className="h-6 w-6" /><span className="font-semibold">{m}</span><span className="text-[#5c5e68]">through Turbo MCP</span></p>
              <Beam on={step < LAST && seen} />
              <div className="flex flex-1 flex-col p-5 sm:p-8 lg:p-10">
                <p className="text-[clamp(1.300rem,2.200vw,1.750rem)] font-semibold leading-[1.18] tracking-[-0.035em]">{A.q}</p>
                <div className="flex flex-1 flex-col pt-5 sm:min-h-[350px]">
                  <ul className="space-y-2.5">
                    {A.does.map((d, i) => {
                      const past = step > i + 1, now = step === i + 1
                      return (
                        <li key={`${ask}${m}${d}`} className={clsx('flex items-center gap-3 text-[16px] transition-colors duration-300', past || now ? 'text-[#2f3138]' : 'text-[#777a85]')}>
                          {past ? <Check className="h-5 w-5 shrink-0 text-[#0b8a55]" strokeWidth={3.200} /> : now ? <LoaderCircle className="h-5 w-5 shrink-0 animate-spin text-[#e8590c]" strokeWidth={2.500} /> : <span className="m-[3px] h-3.5 w-3.5 shrink-0 border-2 border-[#c9cad1]" />}{d}
                        </li>
                      )
                    })}
                  </ul>
                  {step < LAST && (
                    <div className="mt-5 flex flex-1 flex-col border-t-2 border-[#e6e6ea] pt-5" aria-hidden="true">
                      <span className="h-5 w-4/5 bg-[#ececf0]" /><div className="mt-5">{A.rows.map(([a]) => <span key={a} className="flex h-[45px] items-center justify-between border-t border-[#e6e6ea]"><span className="h-3 w-1/4 bg-[#ececf0]" /><span className="h-3 w-1/3 bg-[#ececf0]" /></span>)}</div><span className="mt-auto block h-[56px] w-full bg-[#f3f3f6] [clip-path:polygon(14px_0,100%_0,100%_100%,0_100%,0_14px)]" />
                    </div>
                  )}
                  {step >= LAST && (
                    <motion.div key={`${ask}${m}`} initial={calm ? false : { opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }} className="mt-5 flex flex-1 flex-col border-t-2 border-[#15161a] pt-4">
                      <p className="flex items-start gap-2.5 text-[18px] font-bold leading-snug tracking-[-0.025em]"><Logo n={m} className="mt-0.5 h-[22px] w-[22px]" />{A.a}</p>
                      <dl className="mt-3">{A.rows.map(([a, b]) => <div key={a} className="flex justify-between gap-4 border-t border-[#e6e6ea] py-2.5 text-[16px]"><dt className="text-[#5c5e68]">{a}</dt><dd className="text-right font-semibold">{b}</dd></div>)}</dl>
                      <button type="button" aria-pressed={done} onClick={() => setDone((d) => !d)} className={clsx('mt-auto flex min-h-[56px] w-full items-center justify-center gap-2.5 px-3 text-[17px] font-semibold transition-colors duration-300 [clip-path:polygon(14px_0,100%_0,100%_100%,0_100%,0_14px)]', done ? 'bg-[#cdeedd] text-[#07623d]' : 'bg-brand text-[#16100e] hover:bg-[#ff8420]')}>{done ? <><Check className="h-5 w-5" strokeWidth={3} />{A.done}. Undo</> : <><ShieldCheck className="h-5 w-5" />{A.ok}</>}</button>
                    </motion.div>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
        <p className="mt-4 text-[15.500px] text-[#5f534b]">Example conversation with invented data.</p>
      </div>
    </section>
  )
}
/** The request travelling along the seam between the connection and the conversation. */
const Beam = ({ on }: { on: boolean }) => <span className="relative h-[3px] overflow-hidden bg-[#e6e6ea]" aria-hidden="true"><span className={clsx('absolute inset-y-0 left-0 w-2/5 bg-[linear-gradient(90deg,transparent,#f07004,#ffc37d)] transition-opacity', on ? 'beam-x' : 'w-full !bg-brand opacity-100')} /></span>
