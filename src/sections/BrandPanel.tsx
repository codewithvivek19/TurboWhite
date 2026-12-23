import clsx from 'clsx'
import { Dices } from 'lucide-react'
import Blend from '../components/brand/Blend'
import { BrandMark, typeOf } from '../components/demo/kit'
import { BLENDS, blendOf, domain, fill, KIT, OWN_MARKS, readable, rollBrand, type Brand, type Mark } from '../lib/brand'

/* an example operator's logo stands in for the nearest one of ours until the visitor starts */
const NEAR: Partial<Record<Mark, Mark>> = { halves: 'cut', petals: 'stripe', rays: 'rosette', slant: 'duo', rings: 'dots' }

/** One ruled instrument: name, gradient, logo, theme. Everything set here is worn by the phone, the shell and the rest of the page. */
export default function BrandPanel({ brand, typed, edit, id }: { brand: Brand; typed: string; edit: (b: Partial<Brand>) => void; id: string }) {
  const at = blendOf(brand.acc), mark = NEAR[brand.mark] ?? brand.mark, type = typeOf(brand, 30)
  /* the name is set as large as its row allows, so eighteen letters fit as neatly as four */
  const wide = { cut: 0.8, duo: 0.72, letter: 0.74, rosette: 0.58, dots: 0.6, stripe: 0.44 }[mark as 'cut'] ?? 0.7, size = 30 * KIT[brand.mark].size
  return (
    <fieldset className="min-w-0 filter-none drop-shadow-[0_24px_30px_rgba(40,20,10,.22)]">
      <legend className="sr-only">Try it with your brand</legend>
      <div className="cutbox bg-[#bba998] p-px"><div className="cutbox bg-[#fffaf5]">
        <div className="flex">
          <label className="relative isolate min-w-0 flex-1 cursor-text overflow-hidden [container-type:inline-size]">
            <Blend acc={brand.acc} shape="right" clear={96 + (typed ? Math.max(typed.length, 5) * wide * size : 150) + 14} turn className="absolute inset-0 -z-10 h-full w-full" />
            <span className="flex h-[104px] items-center gap-3.5 pl-6 pr-3 sm:gap-4 sm:pl-7">
              <BrandMark brand={brand} ink={readable(brand.acc, false)} className="h-9 w-9 sm:h-11 sm:w-11" />
              <span className="sr-only">Your brand name</span>
              <span className="min-w-0 flex-1">
                <input value={typed} maxLength={18} onChange={(e) => edit({ name: e.target.value })} placeholder="Type your brand" autoComplete="off" spellCheck={false}
                  style={typed ? { ...type, fontSize: `min(${size}px, calc((100cqw - 96px) / ${(Math.max(typed.length, 5) * wide).toFixed(2)}))` } : undefined}
                  className="block h-[42px] w-full bg-transparent text-[clamp(1.050rem,5.400vw,1.750rem)] max-[359px]:text-[1rem] font-semibold tracking-[-0.04em] text-coal caret-brand !outline-none placeholder:text-[#5f534b]" />
                {typed.trim() && <span className="block truncate text-[16px] font-medium leading-tight text-[#51453e]"><span className="bg-[#fffaf5] pr-1.5">play.{domain(typed)}</span></span>}
              </span>
            </span>
            <span className="absolute inset-x-0 bottom-0 h-[3px] origin-left scale-x-0 transition-transform duration-500 ease-out [label:focus-within>&]:scale-x-100" style={{ background: fill(brand.acc) }} />
          </label>
          <button type="button" onClick={rollBrand} className="group flex w-[76px] shrink-0 flex-col items-center justify-center gap-1.5 border-l border-[#d6c7b9] text-[14px] font-semibold transition-colors hover:bg-white sm:w-[92px]" aria-label="Deal another look"><Dices className="h-6 w-6 transition-transform duration-500 ease-[cubic-bezier(.22,1,.36,1)] group-hover:rotate-[20deg] group-active:rotate-[200deg]" strokeWidth={1.700} />New look</button>
        </div>

        {/* twelve gradients side by side; the one being worn opens up */}
        <div role="radiogroup" aria-label="Brand gradient" className="flex h-[68px] gap-px border-y border-[#d6c7b9] bg-[#fffaf5]">
          {BLENDS.map((b) => {
            const on = b.name === at.name
            return (
              <label key={b.name} title={b.name} className={clsx('relative min-w-0 basis-0 cursor-pointer overflow-hidden transition-[flex-grow] duration-500 ease-[cubic-bezier(.22,1,.36,1)] has-[:focus-visible]:z-10 has-[:focus-visible]:outline has-[:focus-visible]:outline-[3px] has-[:focus-visible]:outline-offset-[-3px] has-[:focus-visible]:outline-coal', on ? 'grow-[3]' : 'grow hover:grow-[1.500]')}>
                <input type="radio" name={`blend-${id}`} aria-label={b.name} checked={on} onChange={() => edit({ acc: b.acc })} onClick={() => !on && edit({ acc: b.acc })} className="absolute inset-0 h-full w-full cursor-pointer opacity-0" />
                <Blend acc={b.acc} />
                <svg viewBox="0 0 8 8" aria-hidden="true" className={clsx('pointer-events-none absolute bottom-2.5 left-1/2 h-4 w-4 -translate-x-1/2 text-white transition-opacity duration-300', on ? 'opacity-100 delay-150' : 'opacity-0')} fill="currentColor" shapeRendering="crispEdges"><path d="M0 4h1v1h1v1h1V5h1V4h1V3h1V2h1V1h1v2H7v1H6v1H5v1H4v1H2V6H1V5H0z" /></svg>
              </label>
            )
          })}
        </div>

        <div className="flex">
          <div className="grid flex-1 grid-cols-6" role="group" aria-label="Logo style">
            {OWN_MARKS.map((m, i) => (
              <button key={m} type="button" aria-label={`Logo style ${i + 1}, drawn from your initials`} aria-pressed={mark === m} onClick={() => edit({ mark: m })} className={clsx('group relative grid h-[60px] place-items-center border-r border-[#d6c7b9] transition-colors', mark === m ? 'bg-white' : 'hover:bg-white/70')}>
                <BrandMark brand={{ ...brand, mark: m }} ink={mark === m ? readable(brand.acc, false) : '#85756a'} className="h-6 w-6 transition-transform duration-300 group-hover:scale-110" />
                <span className={clsx('absolute inset-x-0 bottom-0 h-[3px] origin-left transition-transform duration-300', mark === m ? '' : 'scale-x-0')} style={{ background: fill(brand.acc) }} />
              </button>
            ))}
          </div>
          <button type="button" role="switch" aria-checked={!!brand.dark} aria-label="Dark app theme" onClick={() => edit({ dark: !brand.dark })} className="flex h-[60px] w-[76px] shrink-0 items-center justify-center gap-2 text-[14.500px] font-semibold transition-colors hover:bg-white sm:w-[92px]">
            <span className="relative h-[18px] w-[18px] overflow-hidden rounded-full border-2 border-coal"><span className={clsx('absolute inset-y-0 left-0 w-full bg-coal transition-transform duration-500', !brand.dark && '-translate-x-1/2')} /></span>{brand.dark ? 'Dark' : 'Light'}
          </button>
        </div>
      </div></div>
    </fieldset>
  )
}
