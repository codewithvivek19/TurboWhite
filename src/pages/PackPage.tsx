import { useRef, useState } from 'react'
import clsx from 'clsx'
import { Minus, Plus } from 'lucide-react'
import { demo, type Question } from '../asks'
import Btn from '../components/ui/Btn'
import Head from '../components/ui/Head'
import Stage, { useRise } from '../components/brand/Stage'
import PackOpen, { PACK_BRAND, PackStill, usePackBrand, type Count } from '../components/brand/PackOpen'
import type { Moment } from '../components/brand/pack3d'
import { ladder } from '../lib/brand'
import { barHeight, shift } from '../lib/smooth'
import { useMeta } from '../lib/meta'
import { Cta, Questions } from '../sections/Closing'

const STEPS: { t: string; d: string; turbo: string; you: string; m: Moment; zoom?: number }[] = [
  { t: 'They choose a pack', d: 'They see the price and the odds first.', turbo: 'The shop and the pack page', you: 'Packs, prices and what’s inside', m: { tear: 0, off: 0, out: 0, turn: [0, 0, 0], rx: 0.05, ry: -0.42 } },
  { t: 'They tear it open', d: 'By hand, or with one tap.', turbo: 'The opening you just tried', you: 'The artwork and the pace', m: { tear: 0.62, off: 0, out: 0, turn: [0, 0, 0], rx: 0.1, ry: -0.2 } },
  { t: 'The cards turn over', d: 'One by one, with the best one last.', turbo: 'The draw and a record of it', you: 'The odds, and what counts as rare', m: { tear: 1, off: 1, out: 1, turn: [1, 0.36, 0], rx: 0, ry: 0 }, zoom: 0.86 },
  { t: 'They keep or send it', d: 'Kept in their account, posted or sold back.', turbo: 'The collection page and the requests', you: 'Which choices players get', m: { tear: 1, off: 1, out: 1, turn: [1, 1, 1], only: 1, rx: 0.06, ry: 0.4 } },
]
const FAQ: Question[] = [
  { q: 'Who holds and ships the cards?', a: 'Settle this first. It could be you, a storage company or a card shop you work with. Ask which setups Turbo supports.', ask: 'stock', link: 'Ask about stock' },
  { q: 'Does this count as gambling?', a: 'In some places it can. Get legal advice for each country you plan to sell in.', ask: 'licence', link: 'Ask about licences' },
  { q: 'Can players sell a card back?', a: 'The example shows it as a choice. Some regulators look closely at buying cards back, so take advice before you offer it.' },
]

/** Two hundred cards, one square each. Change how many of a card go in and the odds follow, because the odds are the count. */
function Run({ n, setN, play }: { n: number[]; setN: (f: (v: number[]) => number[]) => void; play?: () => void }) {
  const brand = usePackBrand(), t = ladder(brand.acc), total = 200
  const rows = [{ t: 'High roller', n: n[0], c: t[1], i: 0 }, { t: 'Lucky roll', n: n[1], c: t[3], i: 1 }, { t: 'Night match', n: total - n[0] - n[1], c: '#dccbbb', i: 2 }]
  const kind = (k: number) => (k < rows[0].n ? 0 : k < rows[0].n + rows[1].n ? 1 : 2)
  const set = (i: number, by: number) => setN((v) => v.map((x, k) => (k === i ? Math.max(1, Math.min(i ? 100 : 40, x + by)) : x)))
  return (
    <div className="panel mt-8 grid items-center gap-8 bg-[#f3eae0] p-5 sm:p-8 lg:mt-10 lg:grid-cols-[minmax(0,1fr)_400px] lg:gap-12 lg:p-10">
      <div className="grid grid-cols-[repeat(20,minmax(0,1fr))] gap-[3px] sm:gap-1.5" role="img" aria-label={rows.map((r) => `${r.n} ${r.t}`).join(', ')}>
        {/* scattered evenly, the way a shuffled run would be */}
        {Array.from({ length: total }, (_, i) => <span key={i} className="aspect-[5/7] rounded-[2px] transition-colors duration-300" style={{ background: rows[kind((i * 73) % total)].c }} />)}
      </div>
      <div>
        <p className="text-[16px] text-soft">200 cards in this run</p>
        <ul className="mt-3 border-t border-coal/80">
          {rows.map((r) => (
            <li key={r.t} className="flex min-h-[84px] items-center gap-4 border-b border-[#cdbcae]">
              <span className="h-10 w-[29px] shrink-0 rounded-[3px]" style={{ background: r.c }} />
              <span className="flex-1"><span className="block text-[17px] font-semibold tracking-[-0.02em]">{r.t}</span><span className="block text-[15px] leading-[1.4] text-soft"><span className="max-sm:block">{r.n} of 200<span className="max-sm:hidden">, </span></span><span className="max-sm:hidden">about</span><span className="sm:hidden">About</span> 1 in {total / r.n < 10 ? (Math.round((total / r.n) * 10) / 10).toString() : Math.round(total / r.n)} per card</span></span>
              {r.i < 2 && <span className="flex">{([[-1, 'Fewer', Minus], [1, 'More', Plus]] as const).map(([d, l, I]) => <button key={l} type="button" aria-label={`${l} ${r.t} cards`} onClick={() => set(r.i, d * (r.i ? 5 : 1))} className={clsx('grid h-11 w-11 place-items-center border border-[#bfab9b] transition-colors hover:bg-white', d < 0 ? 'rounded-l-[12px]' : '-ml-px rounded-r-[12px]')}><I className="h-4 w-4" /></button>)}</span>}
            </li>
          ))}
        </ul>
        {play && <Btn onClick={play} variant="ink" arrow={false} className="mt-6">Open a pack from this run</Btn>}
        <p className="mt-3 text-[15px] leading-[1.45] text-soft">An example. A pack takes three cards at random from the 200.</p>
      </div>
    </div>
  )
}

/** The last picture: a sealed pack on the paper with two of its cards tucked behind it, all in the visitor's brand. */
const Laid = () => (
  <div className="pointer-events-none relative mx-auto h-[590px] max-w-[900px] sm:h-[650px]" aria-hidden="true">
    {[0, 2].map((k) => <PackStill key={k} plain={`/pack/card-${k}.webp`} moment={{ tear: 1, off: 1, out: 1, turn: [1, 1, 1], only: k, rx: 0.04, ry: k ? -0.12 : 0.12 }} zoom={1} className={clsx('absolute left-1/2 top-[2%] h-[400px] sm:h-[496px] w-[380px] drop-shadow-[0_16px_16px_rgba(8,3,10,.5)] sm:w-[480px]', k ? '-translate-x-[18%] rotate-[13deg] sm:translate-x-[2%]' : '-translate-x-[82%] -rotate-[13deg] sm:-translate-x-[102%]')} />)}
    <PackStill plain="/pack/pack.webp" moment={{ tear: 0, off: 0, out: 0, turn: [0, 0, 0], rx: 0.03, ry: 0.1 }} zoom={1.24} className="absolute inset-x-0 mx-auto h-[430px] w-full sm:h-[533px] max-w-[560px] drop-shadow-[0_22px_20px_rgba(8,3,10,.6)]" />
  </div>
)

export default function PackPage() {
  useMeta('Pack ripping software under your own brand | Turbo White Label', 'Players buy a pack and tear it open on your site. Open an example pack, then see what Turbo provides and what you decide.')
  const { rise, go, begin } = useRise(), to = demo({ product: 'pack-ripping' }), [n, setN] = useState([5, 45]), [play, setPlay] = useState(0), [flat, setFlat] = useState(false), top = useRef<HTMLDivElement>(null)
  const count: Count = [n[0], n[1], 200 - n[0] - n[1]], open = () => { shift(top.current!.getBoundingClientRect().top - barHeight() - 8); setPlay((p) => p + 1) }
  return (
    <article>
      <header className="relative isolate overflow-hidden bg-[#0b0605] text-bone" onPointerEnter={begin}>
        <Stage rise={rise} go={go}>
          <div className="wrap relative z-20 pt-[108px] text-center lg:pt-[112px]">
            <h1 className="t-page mx-auto max-w-[18ch]">Pack ripping under your name</h1>
            <p className="mx-auto mt-4 max-w-[31rem] text-balance text-[17px] font-medium leading-[1.45] tracking-[-0.012em] text-bone">Players buy a pack and tear it open on your site. This one is an example. Try it.</p>
            <Btn to={to} size="lg" variant="light" className="mt-6">Book a demo</Btn>
          </div>
          <div className="relative z-10 mt-4 pb-20 lg:-mt-2 lg:pb-24" ref={top}><PackOpen count={count} play={play} onFlat={() => setFlat(true)} /></div>
        </Stage>
        <div className="lip" aria-hidden="true" />
      </header>

      <section className="sec">
        <div className="wrap">
          <Head title="From the shop to the shelf">What the player does, what Turbo provides and what you decide.</Head>
          <ol className="mt-8 grid gap-x-5 gap-y-9 sm:grid-cols-2 sm:gap-y-12 lg:mt-10 lg:grid-cols-4 lg:grid-rows-[auto_auto_auto_auto] lg:gap-y-0">
            {STEPS.map((s, i) => (
              <li key={s.t} className="max-sm:grid max-sm:grid-cols-[116px_minmax(0,1fr)] max-sm:gap-x-4 lg:row-span-4 lg:grid lg:grid-rows-subgrid">
                <div className="panel relative isolate h-[300px] bg-[#e9dccd] max-sm:row-span-2 max-sm:h-[158px] max-sm:!rounded-[16px]"><PackStill moment={s.m} plain={`/pack/${i}.webp`} zoom={s.zoom ?? 1.02} className="absolute inset-0 h-full w-full drop-shadow-[0_18px_16px_rgba(70,30,8,.32)]" /></div>
                <h3 className="t-card self-end sm:mt-5 lg:self-start">{s.t}</h3><p className="mt-1.5 text-[16px] leading-[1.45] text-soft">{s.d}</p>
                <dl className="mt-4 border-t border-[#cdbcae] text-[15px] leading-[1.4] max-sm:col-span-2 max-sm:grid max-sm:grid-cols-2 max-sm:gap-x-5"><div className="py-3 sm:border-b sm:border-[#cdbcae]"><dt className="text-[14px] text-soft">Turbo provides</dt><dd className="mt-0.5 font-medium">{s.turbo}</dd></div><div className="py-3"><dt className="text-[14px] text-soft">You decide</dt><dd className="mt-0.5 font-medium">{s.you}</dd></div></dl>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section className="sec !pt-0"><div className="wrap"><Head title="You set the odds">Choose how many of each card go in. Players see the odds before they buy.</Head><Run n={n} setN={setN} play={flat ? undefined : open} /></div></section>
      <div className="[&>section]:!pt-0"><Questions items={FAQ} title="Questions to settle first" product="pack-ripping" /></div>
      <Cta title="Put your name on it" body={flat ? 'Your packs and cards carry your name and colours. See how in a demo.' : 'Type a name and see it printed on a pack. Nothing is sent until you ask for a demo.'} to={to} show={<Laid />} base={PACK_BRAND} />
    </article>
  )
}
