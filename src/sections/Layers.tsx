import { useState, type ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { AnimatePresence, motion, useReducedMotion } from 'motion/react'
import clsx from 'clsx'
import { ArrowLeftRight } from 'lucide-react'
import Head from '../components/ui/Head'
import Dither from '../components/brand/Dots'
import { Arrow } from '../components/ui/Btn'
import { tabs } from '../components/ui/tabs'
import { demo, type Ask } from '../asks'

/** `row`: what the software brings to you, then the answers you can give it. */
type Part = { t: string; turbo: string[]; you: string[]; ask?: Ask; link?: string; row: [string, string, string, string][] }
const PARTS: Part[] = [
  { t: 'Your brand', turbo: ['The player site', 'Your logo and colours on it'], you: ['Your name, logo and colours', 'How you speak to players'], row: [['The name on the app', 'Every page', 'Midnight', 'Parlor Nine'], ['The welcome line', 'After sign-in', 'Good evening', 'Hey, you’re back'], ['The button colour', 'Play, Bet, Buy', 'Orange', 'Violet']] },
  { t: 'Products', turbo: ['The products you choose', 'The screens players use'], you: ['Which products to offer first', 'The rules for each one'], row: [['Online casino', 'Lobby and game pages', 'Open first', 'Open later'], ['Sportsbook', 'Matches and bet slip', 'Open first', 'Open later'], ['Poker', 'Tables and seats', 'Open later', 'Open first']] },
  { t: 'Player accounts', turbo: ['Sign-in', 'Balance and bet history'], you: ['How to answer player requests', 'When to close an account'], ask: 'balance', link: 'Can products share one balance?', row: [['A player disputes a bet', 'Here is the bet history', 'Explain it', 'Refund it'], ['A player asks to leave', 'Here is the account', 'Close it today', 'Call them first'], ['A quiet account', 'No bets for a year', 'Keep it open', 'Close it']] },
  { t: 'Payments', turbo: ['The screens for paying in and withdrawing'], you: ['Which countries to serve', 'Who approves a withdrawal'], row: [['A $2,400 withdrawal', 'Waiting for an answer', 'Approve', 'Hold'], ['Withdrawals over $1,000', 'Need a person', 'Finance lead', 'Two people'], ['A new country', 'Players are asking', 'Not yet', 'Serve it']] },
  { t: 'Compliance', turbo: ['This depends on your countries'], you: ['Who reviews unclear cases', 'When to ask a player for proof'], ask: 'checks', link: 'Which checks are included?', row: [['An unclear identity check', 'Needs a person', 'Goes to Ana', 'Goes to Omar'], ['A new phone', 'First seen today', 'Ask for proof', 'Let it pass'], ['A player losing often', 'Seven days in a row', 'Get in touch', 'Set a limit']] },
  { t: 'Records', turbo: ['A list of money in and out', 'A list of bets and results'], you: ['Who checks the totals, and how often'], row: [['Money in and out', 'One list', 'Check daily', 'Check weekly'], ['Bets and results', 'One list', 'Finance checks', 'Owner checks'], ['A total looks wrong', 'Here are the entries', 'Ask Turbo', 'Look into it']] },
]
const ease = [0.22, 1, 0.36, 1] as const, step = (t: number) => { const v = Math.max(0, Math.min(1, t)); return v * v * (3 - 2 * v) }
const Side = ({ title, items, children, className }: { title: string; items: string[]; children?: ReactNode; className?: string }) => (
  <div className={className}>
    <h3 className="text-[24px] font-semibold leading-[1.1] tracking-[-0.03em]">{title}</h3>
    <ul className="mt-3 space-y-1.5 text-[16px] leading-[1.4] tracking-[-0.012em]">{items.map((x) => <li key={x}>{x}</li>)}</ul>
    {children}
  </div>
)

/** One line of the ticket, which is perforated down the middle: Turbo's half arrives from the left, your answer from the right, and they meet on the seam. */
function Row({ r, i, calm }: { r: Part['row'][number]; i: number; calm: boolean }) {
  const [alt, setAlt] = useState(false), at = { duration: 0.62, delay: i * 0.07, ease }
  return (
    <li className={clsx('relative grid grid-cols-2', i && 'before:absolute before:inset-x-5 before:top-0 before:z-10 before:h-px before:bg-[#8d7a6c]/45')}>
      <motion.div initial={calm ? false : { x: -46, opacity: 0 }} animate={{ x: 0, opacity: 1 }} transition={at} className="flex min-h-[86px] flex-col justify-center bg-[#2b201b] py-3 pl-4 pr-3 text-bone sm:pl-5">
        <p className="text-[15px] font-semibold leading-[1.2] tracking-[-0.015em]">{r[0]}</p><p className="mt-1 text-[13px] leading-[1.3] text-bone/75">{r[1]}</p>
      </motion.div>
      <motion.button type="button" onClick={() => setAlt((v) => !v)} aria-label={`${r[0]}: ${r[alt ? 3 : 2]}. Change to ${r[alt ? 2 : 3]}`} initial={calm ? false : { x: 46, opacity: 0 }} animate={{ x: 0, opacity: 1 }} transition={at}
        className="group flex min-h-[86px] items-center justify-between gap-2 overflow-hidden bg-bone py-3 pl-4 pr-3.5 text-left text-coal transition-colors !outline-offset-[-5px] hover:bg-white focus-visible:!outline-coal sm:pr-5">
        <AnimatePresence mode="wait" initial={false}><motion.span key={String(alt)} initial={calm ? false : { y: 14, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={calm ? undefined : { y: -14, opacity: 0 }} transition={{ duration: 0.16 }} className="text-[17px] font-semibold leading-[1.15] tracking-[-0.02em]">{r[alt ? 3 : 2]}</motion.span></AnimatePresence>
        <ArrowLeftRight className="h-4 w-4 shrink-0 text-[#8a4a12] transition-transform duration-300 group-hover:rotate-180" aria-hidden="true" />
      </motion.button>
    </li>
  )
}

/** Who does what. The panel is two colours that meet in the brand's dots: Turbo's side is dark, yours is lit, and the ticket between them needs both halves. */
export default function Layers() {
  const [on, set] = useState(0), p = PARTS[on], T = tabs('part', PARTS.length, on, set), calm = !!useReducedMotion()
  return (
    <section id="platform" className="sec relative !pt-0">
      <span id="included" className="block" />
      <div className="wrap">
        <Head title="Who does what">Turbo builds the software. You make the decisions. Pick a part, then change an answer.</Head>
        <div className="panel relative isolate mt-8 bg-coal lg:mt-10">
          <div {...T.list} aria-label="Parts of the business" className="relative z-10 grid grid-cols-2 bg-coal sm:grid-cols-3 lg:grid-cols-6">
            {PARTS.map((x, i) => (
              <button key={x.t} {...T.tab(i)} className={clsx('relative min-h-[52px] border-[#3a2c25] px-3 py-2 text-[15px] font-medium tracking-[-0.012em] !outline-offset-[-5px] transition-colors focus-visible:!outline-bone lg:min-h-[58px]', i % 2 ? 'border-l' : 'sm:border-l', i % 3 === 0 && 'sm:border-l-0 lg:border-l', i === 0 && 'lg:border-l-0', 'border-b', on === i ? 'bg-[#2b201b] font-semibold text-bone' : 'text-bone/75 hover:text-bone')}>{x.t}</button>
            ))}
          </div>
          <div {...T.panel} className="relative isolate !outline-offset-[-5px] focus-visible:!outline-bone">
            <div className="absolute inset-0 -z-10 max-lg:hidden"><Dither color="#f07004" cell={3} fill={(x, _y, w) => step((x - w / 2 + 70) / 140)} /></div>
            <div className="absolute inset-0 -z-10 lg:hidden"><Dither color="#f07004" cell={3} fill={(_x, y, _w, h) => step((y - h / 2 + 36) / 72)} /></div>
            <div className="grid items-center gap-7 px-4 py-8 sm:px-8 lg:min-h-[400px] lg:grid-cols-[minmax(0,1fr)_456px_minmax(0,1fr)] lg:gap-8 lg:py-12">
              <Side title="Turbo provides" items={p.turbo} className="text-bone">{p.link && <Link to={demo({ ask: p.ask })} className="more mt-2 !text-[15px] !text-bone">{p.link}</Link>}</Side>
              <div className="[filter:drop-shadow(0_18px_22px_rgba(20,6,0,.45))] max-lg:mx-auto max-lg:w-full max-lg:max-w-[480px]"><ul key={on} className="ticket">{p.row.map((r, i) => <Row key={r[0]} r={r} i={i} calm={calm} />)}</ul></div>
              <Side title="You decide" items={p.you} className="text-coal max-lg:pt-1" />
            </div>
          </div>
        </div>
        <div className="mt-4 flex flex-wrap items-center justify-between gap-x-6 gap-y-1 text-[14px] text-soft"><p>Examples, to show the split. Ask us what your setup includes.</p><a href="#faq" className="more">Licence, cost and time <Arrow className="h-4 w-4 rotate-90" /></a></div>
      </div>
    </section>
  )
}
