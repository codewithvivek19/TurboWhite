import { useRef, useState } from 'react'
import clsx from 'clsx'
import DotField from '../components/brand/DotField'
import { BrandMark, typeOf } from '../components/demo/kit'
import { domain, HUES, KIT, readable, type Brand, type Mark } from '../lib/brand'

const MARKS = Object.keys(KIT) as Mark[]

/** One ruled instrument: name, colour, logo, theme. Everything set here is worn by the phone and the rest of the page. */
export default function BrandPanel({ brand, typed, edit }: { brand: Brand; typed: string; edit: (b: Partial<Brand>) => void }) {
  const [near, setNear] = useState<number | null>(null)
  const bars = useRef<HTMLDivElement>(null)
  const at = HUES.reduce((best, h, i) => (dist(h, brand.acc) < dist(HUES[best], brand.acc) ? i : best), 0)
  const focus = near ?? at
  return (
    <fieldset className="filter-none drop-shadow-[0_24px_30px_rgba(90,40,10,.2)]">
      <legend className="sr-only">Try it with your brand</legend>
      <div className="cutbox bg-[#bba998] p-px"><div className="cutbox bg-[#fffaf5]">
        <label className="relative isolate flex h-[104px] cursor-text items-center gap-4 overflow-hidden pl-7 pr-5 transition-colors focus-within:bg-white">
          <DotField color={brand.acc === '#e8e1d6' ? '#a08a72' : brand.acc} beat={`${typed}${brand.mark}`} step={6} className="absolute inset-0 -z-10 h-full w-full" />
          <BrandMark brand={brand} ink={readable(brand.acc, false)} className="h-10 w-10" />
          <span className="sr-only">Your brand name</span>
          <span className="relative min-w-0 flex-1">
            <input value={typed} maxLength={18} onChange={(e) => edit({ name: e.target.value })} placeholder="Type your brand name" autoComplete="off" spellCheck={false}
              style={typed ? typeOf(brand, 29) : undefined} className="block h-[60px] w-full bg-transparent text-[clamp(1.300rem,5.600vw,1.750rem)] font-semibold tracking-[-0.04em] text-coal caret-brand !outline-none placeholder:text-[#75675e]" />
          </span>
          {typed && <span className="hidden max-w-[11rem] shrink-0 truncate bg-[#fffaf5] px-2 py-0.5 text-[15px] font-medium text-[#51453e] sm:block">play.{domain(typed)}</span>}
        </label>

        {/* colour: a wheel unrolled into bars that rise under the pointer */}
        <div className="relative border-y border-[#d6c7b9] px-2.5" ref={bars} onPointerMove={(e) => { const r = bars.current!.getBoundingClientRect(); setNear(Math.max(0, Math.min(HUES.length - 1, Math.floor(((e.clientX - r.left - 10) / (r.width - 20)) * HUES.length)))) }} onPointerLeave={() => setNear(null)}>
          <div className="flex h-[64px] items-end gap-[2px]" aria-hidden="true">
            {HUES.map((h, i) => {
              const k = Math.exp(-((i - focus) ** 2) / 7), on = i === at
              return <span key={h + i} className="flex-1 origin-bottom transition-transform duration-300 ease-out" style={{ background: h, height: 52, transform: `scaleY(${on ? 1 : 0.3 + k * 0.5})` }} />
            })}
          </div>
          <input type="range" min={0} max={HUES.length - 1} value={at} aria-label="Brand colour" aria-valuetext={brand.acc} onChange={(e) => edit({ acc: HUES[+e.target.value] })} className="absolute inset-0 h-full w-full cursor-pointer opacity-0" />
        </div>

        <div className="flex">
          <div className="grid flex-1 grid-cols-6" role="group" aria-label="Logo style">
            {MARKS.map((m) => (
              <button key={m} type="button" aria-label={`Logo style ${MARKS.indexOf(m) + 1}`} aria-pressed={brand.mark === m} onClick={() => edit({ mark: m })} className={clsx('group relative grid h-[60px] place-items-center border-r border-[#d6c7b9] transition-colors', brand.mark === m ? 'bg-white' : 'hover:bg-white/70')}>
                <BrandMark brand={{ ...brand, mark: m }} ink={brand.mark === m ? readable(brand.acc, false) : '#85756a'} className="h-6 w-6 transition-transform duration-300 group-hover:scale-110" />
                <span className={clsx('absolute inset-x-0 bottom-0 h-[3px] origin-left transition-transform duration-300', brand.mark === m ? '' : 'scale-x-0')} style={{ background: brand.acc }} />
              </button>
            ))}
          </div>
          <button type="button" role="switch" aria-checked={!!brand.dark} aria-label="Dark app theme" onClick={() => edit({ dark: !brand.dark })} className="flex h-[60px] w-[92px] shrink-0 items-center justify-center gap-2.5 text-[15px] font-semibold transition-colors hover:bg-white">
            <span className="relative h-5 w-5 overflow-hidden rounded-full border-2 border-coal"><span className={clsx('absolute inset-y-0 left-0 w-full bg-coal transition-transform duration-500', !brand.dark && '-translate-x-1/2')} /></span>{brand.dark ? 'Dark' : 'Light'}
          </button>
        </div>
      </div></div>
    </fieldset>
  )
}
const ch = (h: string) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16))
const dist = (a: string, b: string) => { const x = ch(a), y = ch(b); return x.reduce((n, v, i) => n + (v - y[i]) ** 2, 0) }
