import { useEffect, useId, useLayoutEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react'
import { animate, useMotionValue, useReducedMotion } from 'motion/react'
import { Link } from 'react-router-dom'
import clsx from 'clsx'
import { contactHref, copyright } from '../content'
import { demo, type Question } from '../asks'
import { Spade, TrendingUp, Trophy } from 'lucide-react'
import { Arrow } from '../components/ui/Btn'
import Device from '../components/demo/Device'
import { CasinoScreen, MarketScreen, SportsScreen } from '../components/demo/Screens'
import { useMedia } from '../lib/media'
import Dither from '../components/brand/Dots'
import Floats, { type Float } from '../components/brand/Floats'
import Head from '../components/ui/Head'
import { BLENDS, blendOf, clearBrand, fill, KIT, nameBrand, setBrand, useBrand, worn, type Brand } from '../lib/brand'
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
/* the hero's pieces again, hanging round three phones instead of one */
const PIECES: Float[] = [
  { k: 'card', at: [-35.5, 1.6], s: 11, z: -190, turn: [-0.14, 0.24, -0.24], spin: [0.07, 0.3] },
  { k: 'lotto', at: [34.5, 1.2], s: 6.6, z: -230, turn: [0.12, -0.3, -0.22], spin: [0.1, 0.42] },
  { k: 'ball', at: [38.6, 12], s: 16, z: -60, turn: [0.4, 0.7, 0.2], spin: [0.055, 0], m: [10, -1.8, 5] },
  { k: 'chip', at: [-38, 14.6], s: 15, z: 60, turn: [-0.4, 0.5, 0.2], spin: [0.08, 0.3], m: [-10.2, -1.6, 4.8] },
  { k: 'die', at: [31.2, 27.4], s: 7.6, z: 170, turn: [0.5, 0.62, 0.18], spin: [0.09, 0.5] },
  { k: 'chip', at: [-30.6, 28.4], s: 8.4, z: 150, turn: [-0.62, -0.42, 0.5], spin: [0.1, 0.4] },
  { k: 'chip', at: [47, 25], s: 18, z: 560, turn: [0.72, -0.5, 0.5], spin: [0.06, 0.26] },
  { k: 'die', at: [-47, 26], s: 15, z: 540, turn: [0.5, 0.7, 0.3], spin: [0.06, 0.26] },
]
/** The three example apps in the light of the brand's own sun: one facing you, its neighbours turned toward it a step behind. */
function Trio({ brand, turn, next, glow, floats }: { brand: Brand; turn: number; next?: Brand; glow?: string; floats?: Brand }) {
  const wide = useMedia('(min-width: 1024px)'), mid = useMedia('(min-width: 640px)'), calm = useReducedMotion(), box = useRef<HTMLDivElement>(null), rise = useMotionValue(calm ? 1 : 0), go = useMotionValue(0)
  const size = wide ? 660 : mid ? 580 : 480, step = size * (mid ? 0.5 : 0.4)
  useEffect(() => {
    if (calm) { rise.set(1); return }
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { io.disconnect(); animate(rise, 1, { duration: 2, ease: [0.26, 0.4, 0.1, 1] }) } }, { rootMargin: '0px 0px -12% 0px' })
    io.observe(box.current!); return () => io.disconnect()
  }, [calm, rise])
  return (
    <div ref={box} className="aloft pointer-events-none relative mx-auto" style={{ height: size + (mid ? 132 : 112) }} aria-hidden="true" {...{ inert: '' }}>
      <Floats key={String(wide)} rise={rise} go={go} small={!wide} set={PIECES} brand={floats} />
      {[PHONES[0], PHONES[2], PHONES[1]].map((p) => {
        const n = PHONES.indexOf(p)
        return (
          <div key={p.t} className="absolute left-1/2 top-0 z-10" style={{ translate: `calc(-50% + ${p.x * step}px) ${Math.abs(p.x) * size * 0.075}px` }}>
            <Device pose={{ x: p.x ? 3 : 2, y: p.x * -27, z: p.x * 2.5 }} size={p.x ? size * 0.9 : size} brand={brand} lean={3} sway={0} glow={glow} splash={{ n: turn, brand: { ...(next ?? brand) } }} nav={
              <div className="relative z-10 grid grid-cols-3 border-t border-[var(--ln)] bg-[var(--bg)] px-5 pb-[22px] pt-2">
                {PHONES.map((t, k) => <span key={t.t} className={clsx('flex h-[46px] flex-col items-center justify-center gap-1 text-[12px] font-semibold', n === k ? 'text-[var(--at)]' : 'text-[var(--mu)]')}><t.I className="h-[21px] w-[21px]" strokeWidth={2} fill={n === k && k < 2 ? 'currentColor' : 'none'} />{['Casino', 'Sports', 'Markets'][k]}</span>)}
              </div>}><p.S /></Device>
          </div>
        )
      })}
    </div>
  )
}

/** The name, in the brand's own lettering and as large as it will go. It is the field: you type straight into the letters, and they shrink to keep a long name on one line. */
function BigName({ id, brand, onFocus }: { id: string; brand: Brand; onFocus: () => void }) {
  const own = useBrand(), box = useRef<HTMLDivElement>(null), [[px, wide], setPx] = useState([120, 600]), k = KIT[brand.mark], text = own.name || brand.name
  useLayoutEffect(() => {
    const fit = () => {
      const g = document.createElement('canvas').getContext('2d')!, w = box.current!.clientWidth; g.font = `800 100px ${k.font}, 'Schibsted Grotesk', sans-serif`
      const m = g.measureText(k.up ? text.toUpperCase() : text).width, z = Math.floor(Math.min(innerWidth < 640 ? 96 : 168, (w / (m + 16)) * 100)); setPx([z, (m * z) / 100])
    }
    let dead = false; fit(); document.fonts.load(`800 100px ${k.font}`, text).then(() => { if (!dead) fit() }).catch(() => {})
    const ro = new ResizeObserver(fit); ro.observe(box.current!); return () => { dead = true; ro.disconnect() }
  }, [text, k])
  return (
    <div ref={box} className="relative mx-auto flex h-[clamp(84px,14vw,176px)] w-full max-w-[1104px] items-center">
      <label htmlFor={id} className="sr-only">Your brand name</label>
      {/* a caret waiting at the end of the word, until the real one takes over */}
      <span className="bigcaret" style={{ left: `calc(50% + ${wide / 2 + px * 0.05}px)`, height: px * 0.78, width: Math.max(3, px * 0.03) }} aria-hidden="true" />
      <input id={id} value={own.name} maxLength={18} onFocus={onFocus} onChange={(e) => nameBrand(e.target.value)} placeholder={brand.name} autoComplete="off" autoCapitalize="words" spellCheck={false} enterKeyHint="done" className="bigname h-full w-full min-w-0 bg-transparent text-center" style={{ fontFamily: `${k.font}, 'Schibsted Grotesk', sans-serif`, fontSize: px, textTransform: k.up ? 'uppercase' : 'none' }} />
    </div>
  )
}

/* before anyone types, everything already says "your name", in the colour of the page */
const BASE: Brand = { name: 'Your name', acc: '#f07004', mark: 'letter', dark: true }
/* then the scene changes hands three times by itself, once, and comes back */
const HANDS: Brand[] = [{ name: 'Lumo', acc: '#2070ea', mark: 'cut', dark: true }, { name: 'Fern & Co', acc: '#0f9a62', mark: 'rosette', dark: true }, { name: 'Northline', acc: '#8b35e0', mark: 'stripe', dark: true }]
function useHands(ref: React.RefObject<HTMLElement>, off: boolean) {
  const [at, setAt] = useState(-1), [turn, setTurn] = useState(0), calm = useReducedMotion(), done = useRef(false), stop = useRef(() => {})
  useEffect(() => {
    if (off || calm || done.current) { done.current = true; setAt(-1); return }
    let t = 0, n = -1
    const next = () => { n += 1; setTurn((v) => v + 1); setAt(n < HANDS.length ? n : -1); if (n < HANDS.length) t = window.setTimeout(next, 2900); else done.current = true }
    const io = new IntersectionObserver(([e]) => { clearTimeout(t); if (e.isIntersecting && !done.current) t = window.setTimeout(next, 2400) }, { rootMargin: '-35% 0px -35% 0px' }); io.observe(ref.current!)
    stop.current = () => { done.current = true; clearTimeout(t); io.disconnect(); setAt(-1) }
    return () => { clearTimeout(t); io.disconnect() }
  }, [off, calm, ref])
  return { hand: at < 0 ? null : HANDS[at], turn, stop: () => stop.current() }
}

/* where the light gives way to the dark, and nowhere else, as in the opening */
const edge = (x: number, y: number, w: number, h: number) => { const m = Math.min(1, w / 1200), dx = (x - w / 2) / (620 * m + 130), dy = (y - h * 0.66) / (h * 0.4), v = Math.exp(-(dx * dx + dy * dy) * 1.1), t = Math.max(0, Math.min(1, (v - 0.12) / 0.42)); return t * (1 - t) * 3 * Math.max(0, Math.min(1, (y - h * 0.36) / 90)) }

/**
 * The last thing on the page and the offer in one move. It is the opening again, except that now the light, the chips and the three apps belong
 * to whoever's name is up there. Type one, pick a colour, book the demo.
 */
export function Cta({ title = 'Put your name on it', body = 'Type over the big letters. The apps, the chips and the light all change with it.', to = contactHref, show, base = BASE }: { title?: string; body?: string; to?: string; /** what wears the name, if not the three phones */ show?: ReactNode; /** the brand it wears before anyone types */ base?: Brand }) {
  const own = useBrand(), id = useId(), ref = useRef<HTMLElement>(null), { hand, turn, stop } = useHands(ref, own.on || !!show)
  const brand = worn(own) ?? hand ?? base, ours = brand === BASE, blend = blendOf(brand.acc), run = blend.run, splash = own.turn + turn
  const [g0, g1, g2, g3] = ours ? ['#3a1206', '#a43c04', '#ee6c06', '#ffb366'] : run, light = { '--g0': g0, '--g1': g1, '--g2': g2, '--g3': g3 } as CSSProperties
  return (
    <section ref={ref} id="cta" className="closing relative isolate overflow-hidden bg-[#0b0605] text-bone" style={light} onPointerDown={stop}>
      <div className="absolute inset-0 -z-10" aria-hidden="true"><div className="closing-haze" /><div className="closing-sun" /><div className="closing-low" /><Dither cell={2} color="#0d0604" fill={edge} className="opacity-[.16]" /><div className="stage-grain" /></div>
      <div className="relative z-20 px-5 pt-[60px] text-center md:px-8 lg:pt-[64px]">
        <h2 className="t-section">{title}</h2>
        <p className="mx-auto mt-3 max-w-[32rem] text-balance text-[17px] font-medium leading-[1.45] tracking-[-0.012em]">{body}</p>
        <div className="mt-3 lg:mt-4"><BigName id={id} brand={brand} onFocus={stop} /></div>
        {/* the same ticket as the bar at the top: your colour on the long half, the demo on the stub */}
        <div className="relative mx-auto mt-3 flex h-[60px] w-full max-w-[348px] items-stretch text-coal sm:mt-4 sm:max-w-fit">
          <div className="relative flex min-w-0 flex-1 items-center justify-center sm:px-5">
            <span className="bar-main absolute inset-0 -z-10 bg-[#fffdfa]" aria-hidden="true" />
            <div role="radiogroup" aria-label="Brand colour" className="flex">
              {SHOW.map((b) => {
                const on = !ours && blend.name === b.name
                return (
                  <label key={b.name} title={b.name} className="relative grid h-11 w-[33px] max-[359px]:w-6 cursor-pointer place-items-center rounded-[8px] has-[:focus-visible]:outline has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-coal sm:w-10">
                    <input type="radio" name={`blend-${id}`} aria-label={b.name} checked={on} onChange={() => setBrand({ acc: b.acc })} className="absolute inset-0 h-full w-full cursor-pointer opacity-0" />
                    <span className={clsx('h-6 w-6 max-[359px]:h-[18px] max-[359px]:w-[18px] rounded-full transition-shadow duration-200 sm:h-7 sm:w-7', on && 'shadow-[0_0_0_2px_#fffdfa,0_0_0_4px_#16100e]')} style={{ background: fill(b.acc) }} />
                  </label>
                )
              })}
            </div>
            {own.on && <button type="button" onClick={() => { document.getElementById(id)?.focus({ preventScroll: true }); clearBrand() }} className="min-h-[44px] px-2 text-[15px] font-semibold underline underline-offset-4 max-sm:absolute max-sm:left-1/2 max-sm:top-[62px] max-sm:text-bone sm:ml-2">Reset</button>}
          </div>
          <Link to={to} className="group relative flex shrink-0 items-center gap-2.5 whitespace-nowrap px-4 max-[359px]:px-3 text-[15px] font-semibold tracking-[-0.012em] sm:pl-7 sm:pr-6 sm:text-[16px]"><span className="bar-stub absolute inset-0 -z-10 bg-brand transition-colors duration-200 group-hover:bg-[#ff8a26]" aria-hidden="true" />Book a demo <Arrow className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-1 max-sm:hidden" /></Link>
        </div>
      </div>
      <div className={clsx('relative z-10', show ? 'wrap mt-6' : 'mt-12 sm:mt-9')}>{show ?? <Trio brand={brand} turn={splash} next={own.next} glow={ours ? undefined : run[2]} floats={ours ? undefined : own.next ?? brand} />}</div>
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
