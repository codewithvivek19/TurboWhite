import { useId, useLayoutEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react'
import { Link } from 'react-router-dom'
import clsx from 'clsx'
import { contactHref, copyright } from '../content'
import { demo, type Question } from '../asks'
import { Spade, TrendingUp, Trophy } from 'lucide-react'
import Btn, { Arrow } from '../components/ui/Btn'
import Device from '../components/demo/Device'
import { CasinoScreen, MarketScreen, SportsScreen } from '../components/demo/Screens'
import { BRANDS } from '../components/demo/kit'
import { useMedia } from '../lib/media'
import Dither from '../components/brand/Dots'
import Strewn from '../components/brand/Strewn'
import Head from '../components/ui/Head'
import { BLENDS, blendOf, clearBrand, fill, inkOn, KIT, nameBrand, setBrand, useBrand, worn } from '../lib/brand'
import { LAUNCH, Logo, PLATFORM, PRODUCTS } from './Nav'

/* six of the twelve colours; the rest come with a name */
const SHOW = ['Coral', 'Violet', 'Azure', 'Emerald', 'Gold', 'Graphite'].map((n) => BLENDS.find((b) => b.name === n)!)

const HOME: Question[] = [
  { q: 'What should I have ready?', a: 'A rough idea of the products and countries you want is enough to start. A name and logo can come later.' },
  { q: 'Do I need my own licence?', a: 'It depends on the country and the product. Tell us both, and any licence you hold.', ask: 'licence', link: 'Ask about licences' },
  { q: 'Which countries can I open in?', a: 'Local gambling law and your licence decide that. List your countries in the form and ask which ones Turbo supports.', ask: 'countries', link: 'Ask about countries' },
  { q: 'What stays with me?', a: 'Finding players and answering their questions. Your company also handles its own tax, legal advice and any licence it holds.' },
  { q: 'Which payment methods and game suppliers can I use?', a: 'They vary by product and country. Ask which are available for yours.', ask: 'suppliers', link: 'Ask about suppliers' },
  { q: 'What about cost, time and support?', a: 'All three depend on your products and countries. Licence and payment approval can take longer than the software work, so ask about them early.', ask: 'terms', link: 'Ask about cost, time and support' },
]

/**
 * What a buyer has to settle, in their words. Wide, every answer is simply there; on a phone they open one by one. Where
 * the answer depends on the operator, the link carries the question into the form.
 */
export function Questions({ items = HOME, title = 'Questions to settle first', lead, product }: { items?: Question[]; title?: string; lead?: string; product?: string }) {
  const [open, setOpen] = useState<number | null>(null), id = useId()
  const link = (f: Question) => f.link && <Link to={demo({ product, ask: f.ask })} className="more">{f.link} <Arrow className="h-4 w-4 shrink-0" /></Link>
  return (
    <section id="faq" className="sec relative isolate">
      <div className="wrap">
        <Head title={title}>{lead}</Head>
        <div className="mt-8 border-t border-coal lg:mt-10">
          {items.map((f, i) => {
            const on = open === i
            return (
              <div key={f.q} className="border-b border-[#cdbcae] md:grid md:grid-cols-12 md:gap-x-6 md:py-7">
                <h3 className="md:col-span-5 lg:col-span-4">
                  <span className="hidden max-w-[26ch] text-[17px] font-semibold leading-[1.25] tracking-[-0.02em] md:block">{f.q}</span>
                  <button type="button" onClick={() => setOpen(on ? null : i)} aria-expanded={on} aria-controls={`${id}${i}`} className="flex min-h-[56px] w-full items-center justify-between gap-6 py-4 text-left text-[16px] font-semibold leading-[1.3] tracking-[-0.018em] md:hidden">
                    {f.q}<span aria-hidden="true" className="relative h-5 w-5 shrink-0"><span className="absolute left-0 top-[9px] h-[2px] w-5 bg-current" /><span className={clsx('absolute left-[9px] top-0 h-5 w-[2px] bg-current', on && 'hidden')} /></span>
                  </button>
                </h3>
                <div id={`${id}${i}`} className={clsx('max-md:pb-5 md:col-span-7 md:block lg:col-span-8 lg:grid lg:grid-cols-[minmax(0,1fr)_264px] lg:items-start lg:gap-x-10', !on && 'max-md:hidden')}>
                  <p className="max-w-[56ch] text-pretty text-[16px] leading-[1.5] text-[#453a34]">{f.a}</p>
                  <div className="max-lg:mt-1.5 lg:-mt-2.5">{link(f)}</div>
                </div>
              </div>
            )
          })}
        </div>
      </div>
    </section>
  )
}

const PHONES = [
  { t: 'Casino', S: CasinoScreen, I: Spade, x: -1 },
  { t: 'Sportsbook', S: SportsScreen, I: Trophy, x: 0 },
  { t: 'Prediction markets', S: MarketScreen, I: TrendingUp, x: 1 },
]
/** The three example apps, laid over the foot of the name: one straight, its neighbours turned out by the same angle behind it. */
function Trio() {
  const own = useBrand(), brand = worn(own) ?? BRANDS[4], wide = useMedia('(min-width: 1024px)'), mid = useMedia('(min-width: 640px)')
  const size = wide ? 640 : mid ? 580 : 480, step = size * (mid ? 0.56 : 0.36), tilt = mid ? 8 : 13
  return (
    <div className="lying pointer-events-none relative mx-auto" style={{ height: size * (mid ? 0.86 : 1) + (mid ? 116 : 96) }} aria-hidden="true" {...{ inert: '' }}>
      {[PHONES[0], PHONES[2], PHONES[1]].map((p) => {
        const n = PHONES.indexOf(p)
        return (
          <div key={p.t} className="absolute left-1/2 top-0" style={{ translate: `calc(-50% + ${p.x * step}px) ${Math.abs(p.x) * size * (mid ? 0.06 : 0.115)}px` }}>
            <Device pose={{ x: p.x ? 6 : 4, y: p.x * -4, z: p.x * tilt }} size={p.x ? size * 0.93 : size} brand={brand} lean={1.2} sway={0} day splash={{ n: own.turn, brand: { ...(own.next ?? brand) } }} nav={
              <div className="relative z-10 grid grid-cols-3 border-t border-[var(--ln)] bg-[var(--bg)] px-5 pb-[22px] pt-2">
                {PHONES.map((t, k) => <span key={t.t} className={clsx('flex h-[46px] flex-col items-center justify-center gap-1 text-[12px] font-semibold', n === k ? 'text-[var(--at)]' : 'text-[var(--mu)]')}><t.I className="h-[21px] w-[21px]" strokeWidth={2} fill={n === k && k < 2 ? 'currentColor' : 'none'} />{['Casino', 'Sports', 'Markets'][k]}</span>)}
              </div>}><p.S /></Device>
          </div>
        )
      })}
    </div>
  )
}

/**
 * The name itself, painted across the whole paper in the brand's own lettering and as large as it will go. It is the field: you type straight
 * into the letters. The type shrinks to keep a long name on one line.
 */
function BigName({ id }: { id: string }) {
  const own = useBrand(), box = useRef<HTMLDivElement>(null), [[px, wide], setPx] = useState([120, 600]), mark = own.on ? own.mark : 'letter', k = KIT[mark], text = own.name || 'Your name'
  useLayoutEffect(() => {
    const fit = () => {
      const g = document.createElement('canvas').getContext('2d')!, w = box.current!.clientWidth; g.font = `800 100px ${k.font}, 'Schibsted Grotesk', sans-serif`
      const s = k.up ? text.toUpperCase() : text; const m = g.measureText(s).width, z = Math.floor(Math.min(innerWidth < 640 ? 128 : 216, (w / (m + 16)) * 100)); setPx([z, (m * z) / 100])
    }
    let dead = false; fit(); document.fonts.load(`800 100px ${k.font}`, text).then(() => { if (!dead) fit() }).catch(() => {})
    const ro = new ResizeObserver(fit); ro.observe(box.current!); return () => { dead = true; ro.disconnect() }
  }, [text, k])
  return (
    <div ref={box} className="relative mx-auto flex h-[clamp(96px,19vw,232px)] w-full max-w-[1360px] items-center px-0">
      <label htmlFor={id} className="sr-only">Your brand name</label>
      {/* a caret waiting at the end of the word, until the real one takes over */}
      <span className="bigcaret" style={{ left: `calc(50% + ${wide / 2 + px * 0.035}px)`, height: px * 0.74, width: Math.max(3, px * 0.035) }} aria-hidden="true" />
      <input id={id} value={own.name} maxLength={18} onChange={(e) => nameBrand(e.target.value)} placeholder="Your name" autoComplete="off" autoCapitalize="words" spellCheck={false} enterKeyHint="done" className="bigname h-full w-full min-w-0 bg-transparent text-center" style={{ fontFamily: `${k.font}, 'Schibsted Grotesk', sans-serif`, fontSize: px, textTransform: k.up ? 'uppercase' : 'none' }} />
    </div>
  )
}

/**
 * The last thing on the page and the offer in one move: type a name and it is painted across the paper, and three products wear it. Then the demo.
 */
export function Cta({ title = 'Put your name on it', body = 'Type over the big letters and see your brand on three example apps. Nothing is sent until you ask for a demo.', to = contactHref, show }: { title?: string; body?: string; to?: string; /** what wears the name, if not the three phones */ show?: ReactNode }) {
  const own = useBrand(), id = useId(), blend = own.on ? blendOf(own.acc) : null, white = !!blend && inkOn(blend.acc) === '#ffffff'
  const paper = blend ? { '--t1': white ? `color-mix(in srgb, ${blend.acc} 80%, #000)` : blend.name === 'Ember' ? '#ea6a35' : blend.acc } as CSSProperties : undefined
  return (
    <section id="cta" className={clsx('paper relative isolate overflow-hidden', white ? 'deep text-white' : 'text-coal')} style={paper}>
      <div className="paper-light" /><div className="paper-pane" aria-hidden="true" />
      {!show && <Strewn />}
      <div className="relative z-10 px-5 pt-14 md:px-8 lg:pt-[72px]">
        <div className="mx-auto max-w-[1104px] lg:flex lg:items-end lg:justify-between lg:gap-10">
          <div className="max-lg:text-center"><h2 className="t-section">{title}</h2><p className="mt-3 max-w-[30rem] text-pretty text-[17px] font-medium leading-[1.45] tracking-[-0.012em] max-lg:mx-auto">{body}</p></div>
          <div className="flex shrink-0 flex-wrap items-center justify-center gap-x-5 gap-y-3 max-lg:mt-5">
            <div className="flex items-center">
              <div role="radiogroup" aria-label="Brand colour" className="flex">
                {SHOW.map((b) => {
                  const on = blend?.name === b.name
                  return (
                    <label key={b.name} title={b.name} className="relative grid h-11 w-10 cursor-pointer place-items-center rounded-[8px] has-[:focus-visible]:outline has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-current">
                      <input type="radio" name={`blend-${id}`} aria-label={b.name} checked={on} onChange={() => setBrand({ acc: b.acc })} className="absolute inset-0 h-full w-full cursor-pointer opacity-0" />
                      <span className={clsx('h-7 w-7 rounded-full border-2 border-[#fffdfa] shadow-[0_1px_4px_rgba(50,14,0,.45)] transition-transform duration-200', on && 'scale-[1.24]')} style={{ background: fill(b.acc) }} />
                    </label>
                  )
                })}
              </div>
              {own.on && <button type="button" onClick={() => { document.getElementById(id)?.focus({ preventScroll: true }); clearBrand() }} className="min-h-[44px] pl-2 text-[15px] font-semibold underline underline-offset-4">Reset</button>}
            </div>
            <Btn to={to} size="lg" variant="ink">Book a demo</Btn>
          </div>
        </div>
        <div className="mt-3 lg:mt-4"><BigName id={id} /></div>
      </div>
      <div className={clsx('relative z-10', show ? 'wrap mt-2' : 'mt-[clamp(-34px,-2.4vw,-10px)]')}>{show ?? <Trio />}</div>
    </section>
  )
}

const item = 'inline-flex min-h-[32px] items-center text-[15px] font-medium leading-tight tracking-[-0.01em] transition-colors hover:text-[#a84306] max-lg:min-h-[44px] [@media(pointer:coarse)]:min-h-[44px]'
/** The page's own colour again, drawn up over the foot of the last scene, with a step in its edge for the logo. */
export function Footer() {
  const groups = [{ t: 'Products', items: PRODUCTS }, { t: 'Platform', items: PLATFORM }, { t: 'Launch', items: [...LAUNCH, { t: 'Book a demo', to: contactHref }] }]
  return (
    <footer className="foot relative z-10 text-coal">
      <div className="foot-tab"><Logo className="h-10 sm:h-12" /></div>
      <div className="foot-body">
        <div className="wrap">
          <div className="grid gap-x-8 gap-y-9 pt-10 max-sm:grid-cols-2 sm:grid-cols-[2fr_1fr_1.2fr] lg:grid-cols-[1.5fr_1.6fr_.8fr_1.1fr] lg:pt-12">
            <p className="max-w-[17ch] text-[24px] font-semibold leading-[1.16] tracking-[-0.03em] max-sm:col-span-2 sm:max-lg:col-span-3 sm:max-lg:max-w-none">You see our name here. Players see yours.</p>
            {groups.map((g, i) => (
              <nav key={g.t} aria-label={g.t} className={clsx(!i && 'max-sm:col-span-2')}>
                <p className="text-[14px] text-soft">{g.t}</p>
                <ul className={clsx('mt-2', !i && 'grid grid-cols-2 gap-x-6')}>{g.items.map((x) => <li key={x.t}><Link to={x.to} className={item}>{x.t}</Link></li>)}</ul>
              </nav>
            ))}
          </div>
          <div className="mt-10 grid gap-x-10 gap-y-2 border-t border-[#dccfc3] py-6 text-[14px] leading-[1.45] text-soft md:grid-cols-[1fr_auto]">
            <p>{copyright} <span className="mx-1.5">·</span> Gambling is for adults. Age limits vary by country.</p>
            <p>Pictures and example screens were made for this site. <a href="/models/CREDITS.txt" className="-my-3 inline-block py-3 underline underline-offset-4 hover:text-coal">Credits</a></p>
          </div>
        </div>
        {/* the page ends in the brand's colour, set in its dots */}
        <div className="relative h-[56px]"><Dither color="#f07004" cell={2} fill={(_x, y, _w, h) => (y / h) ** 1.6 * 1.02} /></div>
      </div>
    </footer>
  )
}
