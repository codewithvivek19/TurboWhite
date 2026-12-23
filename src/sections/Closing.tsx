import { useState } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import { Link } from 'react-router-dom'
import { contactHref, faq, footer } from '../content'
import { hasPage, products } from '../products'
import Btn from '../components/ui/Btn'
import ShellCanvas from '../components/brand/ShellCanvas'
import Glyph from '../components/brand/Glyph'
import { BrandMark } from '../components/demo/kit'
import { nameBrand, night, readable, useBrand } from '../lib/brand'
import { Logo } from './Nav'
import Wordmark from './Wordmark'

export function Faq({ items = faq, title = 'Good questions, straight answers.' }: { items?: { q: string; a: string }[]; title?: string }) {
  const [open, setOpen] = useState<number | null>(0)
  return (
    <section id="faq" className="sec scroll-mt-16">
      <div className="wrap grid gap-10 lg:grid-cols-[0.85fr_1.15fr] lg:gap-20">
        <h2 className="t-section max-w-[11ch]">{title}</h2>
        <div className="border-t border-[#cdbcae]">
          {items.map((f, i) => {
            const on = open === i
            return (
              <div key={f.q} className="border-b border-[#cdbcae]">
                <h3>
                  <button type="button" onClick={() => setOpen(on ? null : i)} aria-expanded={on} className="flex w-full items-center justify-between gap-6 py-6 text-left text-[clamp(1.2rem,1.600vw,1.450rem)] font-semibold leading-[1.25] tracking-[-0.025em]">
                    {f.q}
                    <span aria-hidden="true" className={`relative grid h-10 w-10 shrink-0 place-items-center ${on ? 'text-[#c4420a]' : 'text-coal'}`}>
                      <span className="absolute h-[2.500px] w-6 bg-current" /><span className={`absolute h-6 w-[2.500px] bg-current transition-transform duration-300 ${on ? 'scale-y-0' : ''}`} />
                    </span>
                  </button>
                </h3>
                <AnimatePresence initial={false}>
                  {on && (
                    <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }} className="overflow-hidden">
                      <p className="copy max-w-[60ch] pb-7">{f.a}</p>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            )
          })}
        </div>
      </div>
    </section>
  )
}

const PLATFORM = [
  { t: 'What’s included', to: '/#included' }, { t: 'How it’s built', to: '/#platform' },
  { t: 'Back office', to: '/#back-office' }, { t: 'How launch works', to: '/#launch' }, { t: 'Turbo MCP', to: '/mcp' },
]

/** The call to action and the footer share one night scene, with the shell rising between them. */
export function Cta({ title, body = 'Tell us what you want to run and where. We’ll show you the platform and what launch would take.' }: { title?: string; body?: string }) {
  const brand = useBrand()
  return (
    <section id="cta" data-sky="night" className="relative overflow-hidden text-bone [--dusk:360] lg:[--dusk:460]">
      <ShellCanvas tones={brand.on && brand.name ? night(brand.acc) : undefined} className="absolute inset-0 h-full w-full" wide={{ center: [0.5, -0.12], scale: 0.84, dark: 1, fade: [0, -1, 0.65], edge: 0.09, light: [0, 0.9] }} narrow={{ center: [0.5, -0.02], scale: 1, dark: 1, fade: [0, -1, 0.66], edge: 0.08, light: [0, 0.9] }} />
      <span className="glass" aria-hidden="true" />
      <div className="wrap relative flex flex-col items-center pb-[600px] pt-[440px] text-center lg:pb-[820px] lg:pt-[560px]">
        <h2 className="font-brand max-w-[14ch] text-balance text-[clamp(2.700rem,7.600vw,7.500rem)] leading-[0.92]">{title ?? (brand.name ? <>Put <span className="transition-colors duration-500" style={{ color: readable(brand.acc, true) }}>{brand.name}</span> on it.</> : 'Put your name on it.')}</h2>
        <p className="copy-lg mt-6 max-w-[34rem] text-balance !text-bone/85">{body}</p>
        {title ? <Btn to={contactHref} size="lg" className="mt-9">Book a demo</Btn> : (
          <div className="mt-9 cutbox flex w-full max-w-[600px] flex-col gap-2.5 bg-bone p-2.5 pl-5 text-coal shadow-[0_40px_70px_-30px_rgba(0,0,0,.9)] sm:flex-row sm:items-center">
            <label className="flex min-w-0 flex-1 items-center gap-3 px-1"><BrandMark brand={{ ...brand, name: brand.name || 'Y' }} ink={readable(brand.acc, false)} className="h-9 w-9" /><span className="sr-only">Your brand name</span>
              <input value={brand.name} maxLength={18} onChange={(e) => nameBrand(e.target.value)} placeholder="Type your brand name" autoComplete="off" spellCheck={false} className="h-[52px] w-full min-w-0 bg-transparent text-[20px] max-[359px]:text-[17px] font-bold tracking-[-0.03em] !outline-none placeholder:font-semibold placeholder:text-[#6f6259]" /></label>
            <Btn to={contactHref} size="lg">Book a demo</Btn>
          </div>
        )}
      </div>
    </section>
  )
}

function ProductName({ slug, name }: { slug: string; name: string }) {
  const cls = 'group flex min-h-[62px] items-center gap-4 text-[18px] font-semibold tracking-[-0.02em]', inner = <><Glyph slug={slug} tone="#ff8a2b" className="h-11 w-11 shrink-0" />{name}</>
  return hasPage(slug) ? <Link to={`/products/${slug}`} className={`${cls} transition-colors hover:text-[#ffb066]`}>{inner}</Link> : <span className={cls}>{inner}</span>
}

export function Footer() {
  return (
    <footer className="foot overflow-hidden pt-16 text-bone lg:pt-24">
      <div className="wrap">
        <div className="grid gap-12 lg:grid-cols-[.85fr_1.7fr_.58fr] xl:grid-cols-[1.1fr_1.5fr_.62fr] lg:gap-10 xl:gap-14">
          <div>
            <Logo dark={false} className="h-12" />
            <p className="mt-7 max-w-[22ch] text-[clamp(1.500rem,2.200vw,1.950rem)] font-bold leading-[1.18] tracking-[-0.035em]">Your casino, sportsbook or market. Our software.</p>
            <Btn to={contactHref} size="lg" className="mt-7">Book a demo</Btn>
          </div>
          <nav aria-label="Products">
            <p className="text-[16px] font-semibold text-bone/85">Products</p>
            <ul className="mt-4 grid gap-x-6 gap-y-1 sm:grid-cols-2">{products.map((p) => <li key={p.slug}><ProductName slug={p.slug} name={p.name} /></li>)}</ul>
          </nav>
          <nav aria-label="Platform">
            <p className="text-[16px] font-semibold text-bone/85">Platform</p>
            <ul className="mt-3 grid grid-cols-2 gap-x-6 lg:block">{PLATFORM.map((i) => <li key={i.t}><Link to={i.to} className="inline-flex min-h-[44px] items-center text-[18px] font-medium tracking-[-0.015em] transition-colors hover:text-[#ffb066]">{i.t}</Link></li>)}</ul>
          </nav>
        </div>
        <div className="mt-14 flex flex-col justify-between gap-2 border-t border-white/15 py-6 text-[15.500px] text-bone/70 md:flex-row"><p>{footer.copy} <span className="mx-1.5">·</span> <a href="/models/CREDITS.txt" className="underline decoration-white/30 underline-offset-4 hover:text-bone">Credits</a></p><p>Play responsibly. 18+ or 21+ where applicable.</p></div>
      </div>
      <Wordmark />
    </footer>
  )
}
