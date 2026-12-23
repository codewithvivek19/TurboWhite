import { useEffect, useRef, useState } from 'react'
import clsx from 'clsx'
import { Spade, TrendingUp, Trophy } from 'lucide-react'
import { contactHref } from '../content'
import Btn from '../components/ui/Btn'
import ShellCanvas from '../components/brand/ShellCanvas'
import Device from '../components/demo/Device'
import { CasinoScreen, MarketScreen, SportsScreen } from '../components/demo/Screens'
import { BRANDS } from '../components/demo/kit'
import { ladder, nameBrand, OWN_MARKS, setBrand, useBrand, type Brand } from '../lib/brand'
import { useMedia } from '../lib/media'
import BrandPanel from './BrandPanel'

const TABS = [
  { slug: 'online-casino', label: 'Casino', I: Spade, S: CasinoScreen },
  { slug: 'sportsbook', label: 'Sports', I: Trophy, S: SportsScreen },
  { slug: 'prediction-markets', label: 'Markets', I: TrendingUp, S: MarketScreen },
]

/** Says what Turbo is, then proves it: type a name and the product becomes yours. */
export default function HomeHero() {
  const own = useBrand()
  const touched = own.on
  const [i, setI] = useState(3)
  const [tab, setTab] = useState(0), at = useRef(3)
  const [cut, setCut] = useState({ n: 0, to: 3 }), wide = !useMedia('(max-width: 1023px)'), roomy = useMedia('(min-width: 1280px)')
  /* untouched, the phone stays put and opens another operator's app */
  useEffect(() => {
    if (touched || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    let swap = 0
    const id = setInterval(() => { if (document.hidden || window.scrollY > window.innerHeight) return; const to = (at.current % (BRANDS.length - 1)) + 1; at.current = to; setCut((c) => ({ n: c.n + 1, to })); swap = window.setTimeout(() => setI(to), 640) }, 6000)
    return () => { clearInterval(id); clearTimeout(swap) }
  }, [touched])
  const brand: Brand = touched ? { ...own, name: own.name || 'Your brand' } : BRANDS[i]
  const edit = (b: Partial<Brand>) => {
    if (b.name !== undefined) nameBrand(b.name)
    else setBrand(touched ? b : { acc: brand.acc, mark: OWN_MARKS[0], dark: brand.dark, ...b })
  }
  /* the splash outlives the moment the new look lands, so keep hold of it until it has lifted */
  const last = useRef<{ n: number; brand: Brand }>()
  if (own.next) last.current = { n: 1000 + own.turn, brand: own.next }
  else if (!touched) last.current = undefined
  const Screen = TABS[tab].S, worn = touched ? ladder(own.next?.acc ?? own.acc) : undefined
  const panel = (id: string) => <BrandPanel id={id} brand={brand} typed={own.name} edit={edit} />

  return (
    <section className="relative overflow-hidden lg:min-h-[min(1120px,100svh)]">
      <ShellCanvas
        tones={worn}
        className="absolute inset-0 h-full w-full"
        wide={{ center: [0.79, 0.46], scale: 0.7, fade: [1, 0.06, 0.69], edge: 0.1, light: [-0.4, 0.7] }}
        narrow={{ center: [0.5, 0.36], scale: 0.85, fade: [0, -1, 0.5], edge: 0.1, light: [-0.4, 0.7] }}
      />
      <div className="wrap relative grid grid-cols-[minmax(0,1fr)] gap-x-8 pb-16 pt-[116px] lg:min-h-[min(1120px,100svh)] lg:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)] lg:items-center lg:pb-8 lg:pt-[108px]">
        <div>
          <h1 className="t-hero rise max-w-[18ch]">Launch your own casino, sportsbook or prediction market.</h1>
          <p className="copy-lg mt-6 max-w-[34rem]">
            <strong>Turbo is white-label gaming software.</strong> You bring the brand and the players. We supply the games, odds, wallet, payments, identity checks and back office.
          </p>
          <div className="mt-8 flex flex-wrap gap-2.5 sm:gap-3">
            <Btn to={contactHref} size="lg">Book a demo</Btn>
            <Btn to="#products" variant="line" size="lg" arrow={false}>See the products</Btn>
          </div>
          <div className="mt-9 hidden max-w-[37rem] lg:block">{panel('wide')}</div>
        </div>

        <div className="relative mt-14 flex flex-col items-center gap-6 lg:mt-0 lg:items-end lg:pr-1 xl:pr-12">
          <Device pose={wide ? { x: 4, y: -21, z: 5 } : { x: 4, y: -15, z: 3 }} size={roomy ? 728 : 640} brand={brand} turn splash={touched ? (own.turn && own.next ? { n: 1000 + own.turn, brand: own.next } : last.current) : { n: cut.n, brand: BRANDS[cut.to] }} from={60} lean={8} nav={
                <div className="relative z-10 grid grid-cols-3 border-t border-[var(--ln)] bg-[var(--bg)] px-5 pb-[22px] pt-2" role="group" aria-label="Choose a product to preview">
                  {TABS.map((t, n) => (
                    <button key={t.slug} type="button" aria-pressed={tab === n} onClick={() => setTab(n)} className={clsx('flex h-[46px] flex-col items-center justify-center gap-1 text-[12px] font-semibold tracking-[-0.005em] transition-colors', tab === n ? 'text-[var(--at)]' : 'text-[var(--mu)]')}>
                      <t.I className="h-[21px] w-[21px]" strokeWidth={2} fill={tab === n && t.I !== TrendingUp ? 'currentColor' : 'none'} />{t.label}
                    </button>
                  ))}
                </div>
              }><Screen /></Device>
          <div className="w-full max-w-[26rem] sm:max-w-[35rem] lg:hidden">{panel('narrow')}</div>
        </div>
      </div>
    </section>
  )
}
