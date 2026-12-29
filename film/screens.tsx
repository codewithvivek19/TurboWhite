/* The live example apps, one per brand, laid out flat so film/shoot.mjs can photograph them for the phone in the film. */
import { createRoot } from 'react-dom/client'
import { MemoryRouter } from 'react-router-dom'
import { Spade, TrendingUp, Trophy } from 'lucide-react'
import '../src/index.css'
import { BrandScope, themeVars } from '../src/components/demo/kit'
import { CasinoScreen, MarketScreen, SportsScreen } from '../src/components/demo/Screens'
import { skin } from '../src/lib/brand'
import { LOOKS, MORE } from './looks'

const TABS = [{ l: 'Casino', I: Spade, S: CasinoScreen }, { l: 'Sports', I: Trophy, S: SportsScreen }, { l: 'Markets', I: TrendingUp, S: MarketScreen }]
createRoot(document.getElementById('root')!).render(<MemoryRouter><div style={{ display: 'flex', gap: 40 }}>{[...LOOKS, ...MORE].map(({ brand, tab }) => {
  const S = TABS[tab].S
  return (
    <BrandScope.Provider key={brand.name + tab} value={brand}>
      <div className="shot" style={{ ...skin(brand.acc, true), ...themeVars(brand), position: 'relative', width: 300, height: 649, borderRadius: 44, overflow: 'hidden', display: 'flex', flexDirection: 'column', background: 'var(--bg)', color: 'var(--tx)', font: "400 16px/1.35 -apple-system, BlinkMacSystemFont, 'SF Pro Text', 'Schibsted Grotesk', sans-serif", letterSpacing: 'normal' } as React.CSSProperties}>
        <div className="absolute inset-x-0 top-0 z-30 flex h-[50px] items-center justify-between px-[30px] pt-1.5 text-[14.5px] font-semibold"><span>9:41</span><span className="flex items-center gap-[5px]">
          <svg viewBox="0 0 18 12" className="h-[10px]" fill="currentColor"><rect y="8" width="3" height="4" rx=".8" /><rect x="5" y="5.5" width="3" height="6.5" rx=".8" /><rect x="10" y="3" width="3" height="9" rx=".8" /><rect x="15" width="3" height="12" rx=".8" /></svg>
          <svg viewBox="0 0 27 12" className="h-[11px]"><rect x=".5" y=".5" width="22" height="11" rx="3.5" fill="none" stroke="currentColor" opacity=".45" /><rect x="2" y="2" width="17" height="8" rx="2.2" fill="currentColor" /></svg></span></div>
        <div className="relative min-h-0 flex-1 overflow-clip pt-[50px]"><S /></div>
        <div className="relative z-10 grid grid-cols-3 border-t border-[var(--ln)] bg-[var(--bg)] px-5 pb-[22px] pt-2">{TABS.map((t, n) => <span key={t.l} className="flex h-[46px] flex-col items-center justify-center gap-1 text-[12px] font-semibold" style={{ color: n === tab ? 'var(--at)' : 'var(--mu)' }}><t.I className="h-[21px] w-[21px]" strokeWidth={2} fill={n === tab && n < 2 ? 'currentColor' : 'none'} />{t.l}</span>)}</div>
        <span className="absolute bottom-[7px] left-1/2 z-30 h-[4.5px] w-[112px] -translate-x-1/2 rounded-full bg-[var(--tx)] opacity-80" />
      </div>
    </BrandScope.Provider>
  )
})}</div></MemoryRouter>)
