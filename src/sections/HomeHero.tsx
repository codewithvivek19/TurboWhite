import { useEffect, useState } from 'react'
import clsx from 'clsx'
import { motion, useTransform } from 'motion/react'
import { Spade, TrendingUp, Trophy } from 'lucide-react'
import { contactHref } from '../content'
import Btn from '../components/ui/Btn'
import Stage, { Lift, useRise } from '../components/brand/Stage'
import Floats from '../components/brand/Floats'
import Device from '../components/demo/Device'
import { CasinoScreen, MarketScreen, SportsScreen } from '../components/demo/Screens'
import { BRANDS } from '../components/demo/kit'
import { useBrand, worn } from '../lib/brand'
import { useMedia } from '../lib/media'

const TABS = [
  { label: 'Casino', I: Spade, S: CasinoScreen },
  { label: 'Sports', I: Trophy, S: SportsScreen },
  { label: 'Markets', I: TrendingUp, S: MarketScreen },
]
const fit = () => (innerHeight < 500 && innerWidth < 1024 ? 460 : innerWidth < 640 ? Math.min(540, innerWidth * 1.36) : innerWidth < 1024 ? 620 : 690)

/**
 * One line on what Turbo is, then the thing itself. A low sun comes up out of focus, the phone climbs into its light and its screen wakes, and
 * the camera draws back past the objects of the games until the phone is sharp. Scrolling only pushes the camera in again.
 */
export default function HomeHero() {
  const own = useBrand(), brand = { ...(worn(own) ?? BRANDS[4]), dark: true }, { rise, go, begin } = useRise()
  const [tab, setTab] = useState(0), [size, setSize] = useState(fit), small = useMedia('(max-width: 1023px)')
  useEffect(() => { const f = () => setSize(fit()); addEventListener('resize', f); return () => removeEventListener('resize', f) }, [])
  const level = useTransform(() => rise.get() * (small ? 0.84 : 0.74) + go.get() * (small ? 0.16 : 0.26)), off = useTransform(rise, [0.12, 0.4], [1, 0])
  const Screen = TABS[tab].S

  return (
    <section className="relative isolate overflow-hidden bg-[#0b0605] text-bone">
      <Stage rise={rise} go={go}>
        <div className="wrap relative z-20 pt-[108px] text-center [@media(max-height:500px)]:pt-[84px] lg:pt-[112px]">
          <h1 className="t-hero mx-auto max-w-[14ch] [@media(max-height:500px)]:max-w-none lg:max-w-none">Launch your own <br className="max-lg:hidden" />gaming brand.</h1>
          <p className="mx-auto mt-4 max-w-[31rem] text-balance text-[17px] font-medium leading-[1.45] tracking-[-0.012em] text-bone lg:text-[17px]">White-label software for casinos, sportsbooks and prediction markets. Players see your brand.</p>
          <Btn to={contactHref} size="lg" variant="light" className="mt-6 [@media(max-height:500px)]:mt-4">Book a demo</Btn>
        </div>

        <div className="relative mt-10 flex justify-center pb-24 [@media(max-height:500px)]:mt-5 lg:mt-9 lg:pb-28">
          <Floats key={String(small)} rise={rise} go={go} small={small} />
          <Lift rise={rise} go={go}>
            <Device pose={small ? { x: 44, y: -24, z: -11 } : { x: 50, y: -34, z: -15 }} level={level} onReady={begin} size={size} brand={brand} turn lean={5} sway={0} nav={<>
              <div className="relative z-10 grid grid-cols-3 border-t border-[var(--ln)] bg-[var(--bg)] px-5 pb-[22px] pt-2" role="group" aria-label="Choose an example screen">
                {TABS.map((t, n) => (
                  <button key={t.label} type="button" aria-pressed={tab === n} onClick={() => setTab(n)} className={clsx('flex h-[46px] flex-col items-center justify-center gap-1 text-[12px] font-semibold tracking-[-0.005em] transition-colors', tab === n ? 'text-[var(--at)]' : 'text-[var(--mu)]')}>
                    <t.I className="h-[21px] w-[21px]" strokeWidth={2} fill={tab === n && t.I !== TrendingUp ? 'currentColor' : 'none'} />{t.label}
                  </button>
                ))}
              </div>
              <motion.span className="pointer-events-none absolute inset-0 z-50 bg-black" style={{ opacity: off }} aria-hidden="true" />
            </>}><Screen /></Device>
          </Lift>
        </div>
      </Stage>
      <div className="absolute inset-x-0 bottom-0 z-10 h-24 bg-gradient-to-b from-transparent to-[#0b0605]" aria-hidden="true" />
    </section>
  )
}
