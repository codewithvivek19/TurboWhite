import { Link } from 'react-router-dom'
import clsx from 'clsx'
import { demo } from '../asks'
import { Arrow } from '../components/ui/Btn'
import Head from '../components/ui/Head'

/**
 * Six products and the two things that hold for all of them. Every picture is a moment of the product with its words physically in it: a price on a
 * card, numbers on a ticket, a name going up on a building. Close, in ordinary room light, with real hands. The words sit at the top left, on the empty part of
 * the picture. A product opens the demo form with itself already ticked.
 */
type Card = { id: string; t: string; d: string; /** how much of the row it takes, out of twelve */ span: 4 | 5 | 7 | 12; /** a light picture, with dark words: its wall */ wall?: string; pos?: string; to: string; link: string }
const product = (id: string, t: string, d: string, ask: string, x: Partial<Card> = {}): Card => ({ id, t, d, span: 4, to: demo({ product: id }), link: `Ask about ${ask}`, ...x })
const CARDS: Card[] = [
  product('online-casino', 'Open an online casino', 'Players pick a game and play against the house.', 'casinos', { span: 7, pos: '100% 100%' }),
  product('sportsbook', 'Open a sportsbook', 'Players bet on sports events. The odds show the return.', 'sportsbooks', { span: 5 }),
  product('prediction-markets', 'Run prediction markets', 'Players buy Yes or No on a real event.', 'prediction markets'),
  product('lottery', 'Run a lottery', 'Players pick numbers, buy a ticket and watch the draw.', 'lotteries'),
  product('pack-ripping', 'Sell packs to rip open', 'Players buy a pack and tear it open on screen.', 'pack ripping', { to: '/pack-ripping', link: 'Open an example pack' }),
  product('poker', 'Host poker tables', 'Players sit at a table and play each other.', 'poker', { span: 12, pos: '100% 60%' }),
  { id: 'your-brand', t: 'Your name on all of it', d: 'Players see your name, logo and colours on every product.', to: '#cta', link: 'Try your name', span: 5, wall: '#ece7e0' },
  { id: 'your-team', t: 'Your team runs it', d: 'One back office for payments, markets and player limits.', span: 7, to: '#back-office', link: 'Try four example jobs', wall: '#e9e5e1', pos: '100% 100%' },
]
const SPAN = { 4: 'md:col-span-3 lg:col-span-4 lg:h-[520px]', 5: 'md:col-span-3 lg:col-span-5 lg:h-[540px]', 7: 'md:col-span-3 lg:col-span-7 lg:h-[540px]', 12: 'md:col-span-6 lg:col-span-12 md:!h-[400px] lg:!h-[440px]' }
function Photo({ c }: { c: Card }) {
  const go = c.to.startsWith('#') ? { as: 'a' as const, href: c.to } : { as: Link, to: c.to }, { as: A, ...to } = go as { as: 'a'; href: string }
  return (
    <li id={c.id} className={clsx('photo panel group relative h-[460px] scroll-mt-24 sm:h-[600px] md:h-[500px]', c.wall ? 'text-coal' : 'bg-[#0c0503] text-bone', SPAN[c.span], c.id === 'your-brand' && '!h-[510px] sm:max-md:!h-[850px] md:!h-[540px] md:max-lg:order-1 lg:!h-[610px]', c.id === 'pack-ripping' && 'md:max-lg:!h-[540px]', c.id === 'poker' && 'md:max-lg:order-2', c.id === 'your-team' && 'md:max-lg:order-3 md:max-lg:!col-span-6 md:!h-[610px]')} style={{ backgroundColor: c.wall }}>
      <div className="photo-in absolute inset-0" aria-hidden="true">
        <picture><source media={`(max-width: ${c.span === 12 || c.id === 'your-team' ? 767 : 1023}px)`} srcSet={`/photo/${c.id}-s.webp`} /><img src={`/photo/${c.id}.webp`} alt="" loading="lazy" className="absolute inset-0 h-full w-full object-cover max-[359px]:top-auto max-[359px]:h-auto max-[359px]:[mask-image:linear-gradient(transparent,#000_24%)]" style={{ objectPosition: c.pos ?? '50% 100%' }} draggable={false} /></picture>
      </div>
      <div className="relative z-10 p-5 sm:p-7 md:p-6 lg:p-8">
        <h3 className={clsx("t-card !text-[25px]", c.span > 4 && "lg:!text-[28px]")}>{c.t}</h3>
        <p className={clsx('mt-2 max-w-[30ch] text-pretty text-[16px] font-medium leading-[1.42] tracking-[-0.012em]', c.span === 12 && 'md:max-w-[24ch]', c.id === 'your-team' && 'min-[360px]:max-md:max-w-[12rem]')}>{c.d}</p>
        <A {...to} className="more mt-1 after:absolute after:-inset-[600px]">{c.link} <Arrow className="h-3.5 w-3.5" /></A>
      </div>
    </li>
  )
}

export default function ProductGrid() {
  return (
    <section id="products" className="sec relative">
      <div className="wrap">
        <Head title="Six products to launch">Start with one or ask about several. Players see your brand on each.</Head>
        <ul className="mt-8 grid gap-4 md:grid-cols-6 lg:mt-10 lg:grid-cols-12 lg:gap-5">{CARDS.map((c) => <Photo key={c.id} c={c} />)}</ul>
        <p className="mt-4 text-center text-[14px] text-[#5f534b]">Illustrative pictures and an example screen, made for this site. Names and numbers are invented.</p>
      </div>
    </section>
  )
}
