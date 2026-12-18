import { useEffect, useRef, useState } from 'react'
import clsx from 'clsx'
import { contactHref } from '../content'
import Btn from '../components/ui/Btn'
import ShellCanvas from '../components/brand/ShellCanvas'
import Device from '../components/demo/Device'
import { CasinoScreen, MarketScreen, SportsScreen } from '../components/demo/Screens'
import { BRANDS } from '../components/demo/kit'
import { setBrand, useBrand, type Brand } from '../lib/brand'
import { useMedia } from '../lib/media'
import BrandPanel from './BrandPanel'

const TABS = [
  { slug: 'online-casino', label: 'Casino', S: CasinoScreen },
  { slug: 'sportsbook', label: 'Sports', S: SportsScreen },
  { slug: 'prediction-markets', label: 'Markets', S: MarketScreen },
]

/** Says what Turbo is, then proves it: type a name and the product becomes yours. */
export default function HomeHero() {
  const own = useBrand()
  const [touched, setTouched] = useState(() => !!own.name)
  const [i, setI] = useState(1)
  const [tab, setTab] = useState(0), at = useRef(1)
  const [cut, setCut] = useState({ n: 0, to: 1 }), wide = !useMedia('(max-width: 1023px)'), roomy = useMedia('(min-width: 1280px)')
  /* untouched, the phone stays put and opens another operator's app */
  useEffect(() => {
    if (touched || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    let swap = 0
    const id = setInterval(() => { if (document.hidden || window.scrollY > window.innerHeight) return; const to = (at.current % (BRANDS.length - 1)) + 1; at.current = to; setCut((c) => ({ n: c.n + 1, to })); swap = window.setTimeout(() => setI(to), 640) }, 6000)
    return () => { clearInterval(id); clearTimeout(swap) }
  }, [touched])
  const brand: Brand = touched ? { ...own, name: own.name || 'Your brand' } : BRANDS[i]
  const edit = (b: Partial<Brand>) => {
    if (!touched) setBrand({ acc: brand.acc, mark: brand.mark, dark: brand.dark })
    setTouched(true); setBrand(b)
  }
  const Screen = TABS[tab].S
  const panel = <BrandPanel brand={brand} typed={own.name} edit={edit} />

  return (
    <section className="relative overflow-hidden lg:min-h-[min(940px,100svh)]">
      <ShellCanvas
        className="absolute inset-0 h-full w-full"
        wide={{ center: [0.79, 0.46], scale: 0.7, fade: [1, 0.06, 0.7], light: [-0.4, 0.7], ground: 1 }}
        narrow={{ center: [0.5, 0.36], scale: 0.85, fade: [0, -1, 0.54], light: [-0.4, 0.7], ground: 1 }}
      />
      <div className="wrap relative grid gap-x-8 pb-16 pt-[116px] lg:min-h-[min(940px,100svh)] lg:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)] lg:items-center lg:pb-8 lg:pt-[108px]">
        <div>
          <h1 className="t-hero rise max-w-[18ch]">Launch your own casino, sportsbook or prediction market.</h1>
          <p className="copy-lg mt-6 max-w-[34rem]">
            <strong>Turbo is white-label gaming software.</strong> You bring the brand and the players. We supply the games, odds, wallet, payments, identity checks and back office.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Btn to={contactHref} size="lg">Book a demo</Btn>
            <Btn to="#products" variant="line" size="lg" arrow={false}>See the products</Btn>
          </div>
          <div className="mt-9 hidden max-w-[37rem] lg:block">{panel}</div>
        </div>

        <div className="relative mt-14 flex flex-col items-center gap-6 lg:mt-0 lg:items-end lg:pr-1 xl:pr-12">
          <Device pose={wide ? { x: 4, y: -21, z: 5 } : { x: 4, y: -15, z: 3 }} size={roomy ? 728 : 640} brand={brand} turn splash={touched ? undefined : { n: cut.n, brand: BRANDS[cut.to] }} from={60} lean={8} nav={
                <div className="relative z-10 grid grid-cols-3 border-t border-[var(--ln)] bg-[var(--bg)] px-3 pb-[18px] pt-1" role="group" aria-label="Choose a product to preview">
                  {TABS.map((t, n) => (
                    <button key={t.slug} type="button" aria-pressed={tab === n} onClick={() => setTab(n)} className={clsx('flex h-[46px] items-center justify-center text-[14px] font-semibold transition-colors', tab === n ? 'text-[var(--tx)]' : 'text-[var(--mu)]')}>
                      {t.label}
                    </button>
                  ))}
                </div>
              }><Screen /></Device>
          <div className="w-full max-w-[26rem] lg:hidden">{panel}</div>
        </div>
      </div>
    </section>
  )
}
