import { useEffect, useRef, useState, type CSSProperties } from 'react'
import { Link } from 'react-router-dom'
import { useReducedMotion } from 'motion/react'
import clsx from 'clsx'
import { demo } from '../asks'
import { Arrow } from '../components/ui/Btn'
import Head from '../components/ui/Head'
import { BRANDS, BrandMark, typeOf } from '../components/demo/kit'
import { useBrand, worn, type Brand } from '../lib/brand'

/**
 * Six products and the two things that hold for all of them, as one interlocking board. Six cards are close views of the site's own modelled
 * objects (film/stills.ts); two are working interface: a market whose price moves, and a name that changes. The title is the link, and the whole card takes it.
 */
type Card = { id: string; t: string; d: string; to: string; ask: string; /** has a second picture, cut for a phone */ s?: boolean }
const CARDS: Card[] = [
  { id: 'online-casino', t: 'Open an online casino', d: 'Players pick a game and play against the house.', ask: 'Ask about casinos', to: demo({ product: 'online-casino' }), s: true },
  { id: 'sportsbook', t: 'Open a sportsbook', d: 'Players bet on sports events. The odds show the return.', ask: 'Ask about sportsbooks', to: demo({ product: 'sportsbook' }) },
  { id: 'prediction-markets', t: 'Run prediction markets', d: 'Players buy Yes or No on a real event.', ask: 'Ask about prediction markets', to: demo({ product: 'prediction-markets' }) },
  { id: 'lottery', t: 'Run a lottery', d: 'Players pick numbers and watch the draw.', ask: 'Ask about lotteries', to: demo({ product: 'lottery' }), s: true },
  { id: 'pack-ripping', t: 'Sell packs to rip open', d: 'Players buy a pack and tear it open.', ask: 'Open an example pack', to: '/pack-ripping' },
  { id: 'poker', t: 'Host poker tables', d: 'Players sit at a table and play each other.', ask: 'Ask about poker', to: demo({ product: 'poker' }), s: true },
  { id: 'your-brand', t: 'Your name on all of it', d: 'Your name, logo and colours on every product.', ask: 'Try your name', to: '#cta' },
  { id: 'your-team', t: 'Your team runs it', d: 'One back office for payments, markets and player limits.', ask: 'Try four example jobs', to: '#back-office', s: true },
]

/* ── the market ── */
const N = 26, X0 = 0, X1 = 340, Y = (v: number) => 168 - (v - 38) * 4.1
const FIRST = [44, 45, 43, 46, 48, 47, 50, 49, 47, 51, 54, 52, 53, 56, 55, 53, 57, 60, 58, 57, 59, 62, 60, 61, 63, 62]
const curve = (v: number[]) => v.map((p, i) => { const x = X0 + (i * (X1 - 14 - X0)) / (N - 1); if (!i) return `M${x} ${Y(p)}`; const a = x - (X1 - 14 - X0) / (N - 1) / 2; return `C${a.toFixed(1)} ${Y(v[i - 1]).toFixed(1)} ${a.toFixed(1)} ${Y(p).toFixed(1)} ${x.toFixed(1)} ${Y(p).toFixed(1)}` }).join('')
/** The price of Yes, moving a cent or two at a time. The line slides rather than jumps, and stops when it cannot be seen. */
function Market() {
  const root = useRef<HTMLDivElement>(null), calm = useReducedMotion(), [yes, setYes] = useState(62)
  useEffect(() => {
    if (calm) return
    const el = root.current!, line = el.querySelector<SVGPathElement>('.mk-line')!, area = el.querySelector<SVGPathElement>('.mk-area')!, dot = el.querySelector<SVGGElement>('.mk-dot')!
    let from = FIRST, to = FIRST, at = 0, raf = 0, last = 62, seed = 5
    const next = () => { seed = (seed * 16807) % 2147483647; const r = seed / 2147483647, v = Math.max(52, Math.min(71, last + (r < 0.5 ? -1 : 1) * (1 + Math.floor(r * 7) % 3) + (last > 65 ? -1 : last < 58 ? 1 : 0))); last = v; from = to; to = [...to.slice(1), v]; setYes(v) }
    const tick = (now: number) => {
      raf = requestAnimationFrame(tick); if (!at) at = now; let k = (now - at) / 1500; if (k >= 1) { at = now; k = 0; next() }
      const e = Math.min(1, k / 0.7), s = 1 - (1 - e) ** 3, v = to.map((p, i) => from[i] + (p - from[i]) * s), d = curve(v)
      line.setAttribute('d', d); area.setAttribute('d', `${d}V230H0Z`); dot.setAttribute('transform', `translate(${X1 - 14} ${Y(v[N - 1])})`)
    }
    const io = new IntersectionObserver((all) => { const e = all[all.length - 1];  cancelAnimationFrame(raf); at = 0; if (e.isIntersecting) raf = requestAnimationFrame(tick) }, { threshold: 0.2 }); io.observe(el)
    return () => { io.disconnect(); cancelAnimationFrame(raf) }
  }, [calm])
  const d = curve(FIRST)
  return (
    <div ref={root} className="mk">
      <svg viewBox="0 0 340 230" preserveAspectRatio="none" className="mk-plot">
        <defs>
          <linearGradient id="mkl" x1="0" x2="1"><stop offset="0" stopColor="#a83404" stopOpacity="0" /><stop offset=".35" stopColor="#f07004" /><stop offset="1" stopColor="#ffe9cf" /></linearGradient>
          <linearGradient id="mka" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stopColor="#f07004" stopOpacity=".62" /><stop offset="1" stopColor="#f07004" stopOpacity="0" /></linearGradient>
          <linearGradient id="mkm" x1="0" x2="1"><stop offset="0" stopColor="#000" /><stop offset=".55" stopColor="#fff" /><stop offset=".8" stopColor="#fff" /><stop offset=".95" stopColor="#000" /></linearGradient><mask id="mkf"><rect width="340" height="230" fill="url(#mkm)" /></mask>
        </defs>
        <path className="mk-area" d={`${d}V230H0Z`} fill="url(#mka)" mask="url(#mkf)" /><path className="mk-line" d={d} fill="none" stroke="url(#mkl)" strokeWidth="2.5" strokeLinecap="round" vectorEffect="non-scaling-stroke" />
        <g className="mk-dot" transform={`translate(${X1 - 14} ${Y(62)})`}><circle className="mk-ring" r="5" fill="none" stroke="#ffe9cf" /><circle r="4.5" fill="#fff6ea" /></g>
      </svg>
      <div className="mk-top"><p>Will it rain on Sunday?</p><strong>{yes}<small>%</small></strong></div>
      <div className="mk-buy"><span>Yes <b>{yes}¢</b></span><span>No <b>{100 - yes}¢</b></span></div>
    </div>
  )
}

/* ── the name ── */
/** One place, one set of rules, a different brand each time. If the visitor has typed a name it is theirs, and it stays. */
function Name() {
  const own = worn(useBrand()), calm = useReducedMotion(), [i, set] = useState(0), ref = useRef<HTMLDivElement>(null)
  useEffect(() => { if (own || calm) return; let id = 0; const io = new IntersectionObserver((all) => { const e = all[all.length - 1];  clearInterval(id); if (e.isIntersecting) id = window.setInterval(() => set((v) => (v + 1) % BRANDS.length), 2400) }); io.observe(ref.current!); return () => { io.disconnect(); clearInterval(id) } }, [own, calm])
  const b: Brand = own ?? { ...BRANDS[i], name: i ? BRANDS[i].name : 'Your name' }
  return (
    <div ref={ref} className="nm">
      <span key={b.name} className="nm-word"><i className="nm-guides" />{b.mark !== 'letter' && <BrandMark brand={b} ink="#16100e" className="nm-mark" />}<span style={{ ...typeOf(b, 1), fontSize: `calc(var(--nm) * ${((b.name.length > 10 ? 9.5 / b.name.length : 1) * (typeOf(b, 100).fontSize as number)) / 100})` } as CSSProperties}>{b.name}</span></span>
    </div>
  )
}

const LIVE: Record<string, () => JSX.Element> = { 'prediction-markets': Market, 'your-brand': Name }
function Tile({ c }: { c: Card }) {
  const Live = LIVE[c.id], words = <>{c.t}<span className="sr-only">. {c.ask}</span></>
  return (
    <li id={c.id} className={clsx('tile group scroll-mt-24', `tile-${c.id}`)}>
      <div className="tile-pic" aria-hidden="true">
        {Live ? <Live /> : <picture>{c.s && <source media="(max-width: 767px)" srcSet={`/shots/${c.id}-s.webp`} />}<img src={`/shots/${c.id}.webp`} alt="" loading="lazy" decoding="async" draggable={false} /></picture>}
      </div>
      <div className="tile-words">
        <h3>{c.to.startsWith('#') ? <a href={c.to}>{words}</a> : <Link to={c.to}>{words}</Link>}</h3>
        <p>{c.d}</p>
      </div>
      <span className="tile-go" aria-hidden="true"><Arrow className="h-4 w-4" /></span>
    </li>
  )
}

export default function ProductGrid() {
  return (
    <section id="products" className="sec relative">
      <div className="wrap">
        <Head title="Six products to launch">Start with one or ask about several. Players see your brand on each.</Head>
        <ul className="bento mt-8 lg:mt-10">{CARDS.map((c) => <Tile key={c.id} c={c} />)}</ul>
        <p className="mt-4 text-center text-[14px] text-[#5f534b]">Example screens and objects, made for this site. Names and numbers are invented.</p>
      </div>
    </section>
  )
}
