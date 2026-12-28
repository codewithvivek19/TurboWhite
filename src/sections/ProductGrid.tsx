import type { ReactNode } from 'react'
import { Link } from 'react-router-dom'
import clsx from 'clsx'
import { demo } from '../asks'
import { Arrow } from '../components/ui/Btn'
import Head from '../components/ui/Head'

/**
 * Six products and the two things that hold for all of them, one photograph each. The equipment in every picture is plain; the one coral thing
 * is the part that belongs to the operator. The words always sit at the top left on the calm part of the picture. A product opens the demo form
 * with itself already ticked.
 */
type Card = { /** what a player would be looking at just then, on the stub under the picture */ stub?: ReactNode; id: string; t: string; d: string; /** how much of the row it takes, out of twelve */ span: 4 | 5 | 7 | 12; /** what colour the words are */ ink?: boolean; shade?: string; pos?: string; to: string; link: string }
const product = (id: string, t: string, d: string, ask: string, x: Partial<Card> = {}): Card => ({ id, t, d, span: 4, to: demo({ product: id }), link: `Ask about ${ask}`, stub: STUB[id], ...x })

const Say = ({ a, b }: { a: string; b: string }) => <span className="min-w-0"><span className="block truncate text-[16px] font-semibold leading-tight tracking-[-0.02em]">{a}</span><span className="block truncate text-[14px] leading-tight text-soft">{b}</span></span>
const Num = ({ n, c }: { n: number; c: string }) => <span className={clsx('grid h-7 min-w-[26px] place-items-center rounded-[5px] text-[13px] font-bold', c)}>{n}</span>
/* the price climbing from 38 to 62, one column a step */
const CLIMB = [3, 3, 4, 3, 4, 4, 5, 4, 5, 5, 6, 5, 6, 7, 6, 7, 7, 8]
const STUB: Record<string, ReactNode> = {
  'online-casino': <><Say a="Roulette" b="Bets close in 5 seconds" /><span className="flex gap-1">{[26, 3, 35].map((n) => <Num key={n} n={n} c={n === 3 ? 'bg-[#b3202b] text-white' : 'bg-coal text-white'} />)}</span></>,
  sportsbook: <><Say a="Harbour to win" b="$20 at 1.35" /><span className="text-right"><span className="block text-[21px] font-bold leading-none tracking-[-0.04em]">$27.00</span><span className="text-[14px] leading-tight text-soft">if they do</span></span></>,
  'prediction-markets': <><Say a="Rain on Friday?" b="Yes, 62¢" /><span className="flex h-9 items-end gap-[3px]" aria-hidden="true">{CLIMB.map((h, i) => <span key={i} className="flex flex-col-reverse gap-px">{Array.from({ length: h }, (_, k) => <span key={k} className="h-[3.5px] w-[5px]" style={{ background: k === h - 1 ? '#f07004' : '#d9b18d' }} />)}</span>)}</span></>,
  lottery: <><Say a="4 of 6 so far" b="Your line" /><span className="flex gap-1">{[3, 8, 17, 29, 36, 41].map((n) => <Num key={n} n={n} c={n === 8 || n === 41 ? 'text-soft' : 'bg-[#f07004] text-coal'} />)}</span></>,
  'pack-ripping': <><Say a="High roller" b="1 in 40 per card" /><span className="text-[14px] font-medium text-[#8a4a12]">Rarest card</span></>,
  poker: <><Say a="Table 4" b="Two seats open" /><span className="text-right"><span className="block text-[21px] font-bold leading-none tracking-[-0.04em]">$1 / $2</span><span className="text-[14px] leading-tight text-soft">blinds</span></span></>,
}

const CARDS: Card[] = [
  product('online-casino', 'Open an online casino', 'Players pick a game and play against the house.', 'casinos', { span: 7, ink: true, pos: '50% 100%' }),
  product('sportsbook', 'Open a sportsbook', 'Players bet on sports events. The odds show the return.', 'sportsbooks', { span: 5, shade: '24,52,96' }),
  product('prediction-markets', 'Run prediction markets', 'Players buy Yes or No on a real event.', 'prediction markets', { ink: true }),
  product('lottery', 'Run a lottery', 'Players pick numbers, buy a ticket and watch the draw.', 'lotteries'),
  product('pack-ripping', 'Sell packs to rip open', 'Players buy a pack and tear it open on screen.', 'pack ripping', { to: '/pack-ripping', link: 'Open an example pack', ink: true }),
  product('poker', 'Host poker tables', 'Players sit at a table and play each other.', 'poker', { span: 12, ink: true, pos: '60% 50%' }),
  { id: 'your-brand', t: 'Your name on all of it', d: 'The same app, in two brands.', to: '#cta', link: 'Try your name', span: 5, ink: true },
  { id: 'your-team', t: 'Your team runs it', d: 'One back office for payments, markets and player limits.', span: 7, to: '#back-office', link: 'Try four example jobs' },
]
const SPAN = { 4: 'md:col-span-3 lg:col-span-4 lg:h-[480px]', 5: 'md:col-span-3 lg:col-span-5 lg:h-[540px]', 7: 'md:col-span-3 lg:col-span-7 lg:h-[540px]', 12: 'md:col-span-6 lg:col-span-12 md:!h-[380px] lg:!h-[400px]' }
function Photo({ c }: { c: Card }) {
  const go = c.to.startsWith('#') ? { as: 'a' as const, href: c.to } : { as: Link, to: c.to }, { as: A, ...to } = go as { as: 'a'; href: string }
  return (
    <li id={c.id} className={clsx('photo panel group relative scroll-mt-24', c.ink ? 'text-coal' : 'text-bone', c.stub ? 'h-[430px] bg-[#efe4d4] sm:h-[520px] md:h-[500px]' : c.id === 'your-brand' ? 'h-[calc(142vw-24px)] max-h-[620px] bg-[#d5cec7] md:h-[520px]' : 'h-[450px] bg-[#1c2b21] sm:h-[620px] md:h-[520px]', SPAN[c.span], c.id === 'your-brand' && 'md:max-lg:order-1 md:max-lg:!h-[500px]', c.id === 'poker' && 'md:max-lg:order-2', c.id === 'your-team' && 'md:max-lg:order-3 md:max-lg:!col-span-6 md:max-lg:!h-[560px]')}>
      <div className={clsx('absolute inset-x-0 top-0 overflow-hidden', c.stub ? 'bottom-[66px]' : 'bottom-0')} aria-hidden="true"><div className="photo-in absolute inset-0">
        <picture><source media="(max-width: 767px)" srcSet={`/photo/${c.id}-s.webp`} /><img src={`/photo/${c.id}.webp`} alt="" loading="lazy" className="absolute inset-0 h-full w-full object-cover" style={{ objectPosition: c.pos ?? '50% 100%' }} draggable={false} /></picture>
      </div></div>
      {c.shade && <span className="absolute inset-x-0 top-0 h-[46%]" style={{ background: `linear-gradient(rgba(${c.shade},.74), rgba(${c.shade},.56) 55%, rgba(${c.shade},0))` }} aria-hidden="true" />}
      <div className="relative z-10 p-5 sm:p-7 md:p-6 lg:p-7">
        <h3 className="t-card">{c.t}</h3>
        <p className={clsx('mt-1.5 max-w-[32ch] text-pretty text-[15px] font-medium leading-[1.45] tracking-[-0.01em]', c.span === 12 && 'lg:max-w-[24ch]')}>{c.d}</p>
        <A {...to} className="more after:absolute after:-inset-[600px]">{c.link} <Arrow className="h-3.5 w-3.5" /></A>
      </div>
      {c.stub && <div className="absolute inset-x-0 bottom-0 [filter:drop-shadow(0_-1px_3px_rgba(10,4,0,.35))]"><div className="stub flex h-[72px] items-center justify-between gap-3 bg-[#efe4d4] px-5 pt-1.5 text-coal sm:px-7 md:px-6 lg:px-7">{c.stub}</div></div>}
    </li>
  )
}

export default function ProductGrid() {
  return (
    <section id="products" className="sec relative">
      <div className="wrap">
        <Head title="Six products to launch">Start with one or ask about several. Players see your brand on each.</Head>
        <ul className="mt-8 grid gap-4 md:grid-cols-6 lg:mt-10 lg:grid-cols-12 lg:gap-5">{CARDS.map((c) => <Photo key={c.id} c={c} />)}</ul>
        <p className="mt-4 text-center text-[14px] text-[#5f534b]">Staged pictures and example screens, made for this site. Names and numbers are invented.</p>
      </div>
    </section>
  )
}
