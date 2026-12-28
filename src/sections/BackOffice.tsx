import { useState, type CSSProperties } from 'react'
import { flushSync } from 'react-dom'
import clsx from 'clsx'
import { BRANDS, BrandScope } from '../components/demo/kit'
import Head from '../components/ui/Head'
import { tabs } from '../components/ui/tabs'
import { skin, useBrand, worn } from '../lib/brand'
import { barHeight, shift } from '../lib/smooth'
import { OpenMarket, Promo, Protect, Withdrawal } from './backoffice/jobs'
import { LINE } from './backoffice/parts'

/**
 * Four example jobs, one at a time. Each says what you can see and what you can set, then shows what it leads to. It wears the visitor's brand once they have typed one. Example data throughout, and labelled so.
 */
const JOBS = [
  { t: 'Approve a withdrawal', V: Withdrawal }, { t: 'Open a market', V: OpenMarket },
  { t: 'Protect a player', V: Protect }, { t: 'Run a promotion', V: Promo },
] satisfies { t: string; V: () => JSX.Element }[]

export default function BackOffice() {
  const [j, setJ] = useState(0), own = useBrand(), brand = worn(own) ?? BRANDS[4]
  const V = JOBS[j].V, T = tabs('job', JOBS.length, j, setJ)
  const next = () => {
    const n = (j + 1) % JOBS.length
    flushSync(() => setJ(n))
    const t = document.getElementById(`job-tab-${n}`)!, y = t.parentElement!.getBoundingClientRect().top - barHeight() - 20
    t.focus({ preventScroll: true })
    if (y < 0) shift(y)
  }
  return (
    <section id="back-office" className="sec relative isolate bg-night text-bone">
      <div className="lamp" aria-hidden="true" />
      <div className="wrap">
        <Head dark title="What you do in the back office">Your team runs the brand from here. Try four example jobs.</Head>

        <BrandScope.Provider value={brand}>
          <div className="console desk panel mt-8 bg-[#211814] text-[var(--c1)] panel-line panel-dark lg:mt-10" style={{ ...skin(brand.acc, true), '--brand': brand.acc } as CSSProperties}>
            <div {...T.list} aria-label="Back office jobs" className="grid grid-cols-2 lg:grid-cols-4">
              {JOBS.map((x, i) => (
                <button key={x.t} {...T.tab(i)} className={clsx('relative flex min-h-[56px] items-center gap-3 px-4 py-3 text-left max-sm:min-h-[60px] text-[16px] font-medium leading-tight tracking-[-0.015em] !outline-offset-[-5px] transition-colors duration-150 focus-visible:!outline-bone sm:px-7 lg:min-h-[60px] lg:text-[16px]', LINE, i % 2 && 'border-l', i === 2 && 'lg:border-l', i > 1 && 'max-lg:border-t', i === 0 && 'rounded-tl-[24px]', i === 1 && 'max-lg:rounded-tr-[24px]', i === 3 && 'lg:rounded-tr-[24px]', j === i ? 'tab-on font-semibold' : 'bg-[#16100e] text-[var(--c2)] hover:text-[var(--c1)]')}>
                  {x.t}
                </button>
              ))}
            </div>
            <div {...T.panel} className="focus-visible:!outline-bone !outline-offset-[-5px]"><V key={j} /></div>
          </div>
          <div className="relative z-10 mt-5 flex flex-wrap items-center justify-between gap-x-6 gap-y-2 text-[14px] text-bone/75">
            <p className="max-w-[62ch]">We drew these screens as examples. Names and numbers are invented. Ask to see the real back office in your demo.</p>
            <button type="button" onClick={next} className="more !text-bone">Next: {JOBS[(j + 1) % JOBS.length].t.toLowerCase()}</button>
          </div>
        </BrandScope.Provider>
      </div>
    </section>
  )
}
