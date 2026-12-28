import { useEffect, useRef, useState, type ReactNode } from 'react'
import { Link, useLocation } from 'react-router-dom'
import clsx from 'clsx'
import { contactHref } from '../content'
import { products } from '../products'
import { getLenis } from '../lib/smooth'
import { Arrow } from '../components/ui/Btn'
import Icon from '../components/ui/Icons'

export function Logo({ className = 'h-9', dark = true }: { className?: string; dark?: boolean }) {
  return (
    <Link to="/" className="flex shrink-0 items-center" aria-label="Turbo White Label home">
      <img src={dark ? '/turbo-logo-dark.png' : '/turbo-logo-light.png'} alt="Turbo White Label" width={1207} height={394} className={`${className} w-auto select-none`} draggable={false} />
    </Link>
  )
}

/** The logo in the bar, in two pieces: on a fresh load the snail runs in along the letters and stops in the O. Nothing waits for it. */
const RunLogo = ({ className }: { className?: string }) => (
  <Link to="/" className={clsx('relative flex shrink-0 items-center overflow-hidden', className)} aria-label="Turbo White Label home">
    <span className="relative block h-[34px] nav:h-[34px]" style={{ aspectRatio: '1207 / 394' }}>
      <img src="/brand/turbo-letters.png" alt="" className="h-full w-full" draggable={false} />
      <img src="/brand/snail.png" alt="" className="snail-run absolute" style={{ left: '80.200%', top: '26.400%', width: '19.800%' }} draggable={false} />
    </span>
  </Link>
)

type Item = { t: string; d: string; to: string; icon?: ReactNode }
/* in the order they stand in on the page */
const ROW = ['online-casino', 'sportsbook', 'prediction-markets', 'lottery', 'pack-ripping', 'poker']
export const PRODUCTS: Item[] = [...products].sort((a, b) => ROW.indexOf(a.slug) - ROW.indexOf(b.slug)).map((p) => ({ t: p.name, d: p.short, to: p.slug === 'pack-ripping' ? '/pack-ripping' : `/#${p.slug}`, icon: <Icon id={p.slug} /> }))
export const PLATFORM: Item[] = [
  { t: 'Who does what', d: 'Turbo’s part and yours', to: '/#platform', icon: <Icon id="split" /> },
  { t: 'Back office', d: 'Try four example jobs', to: '/#back-office', icon: <Icon id="office" /> },
  { t: 'Turbo MCP', d: 'Connect an AI agent', to: '/mcp', icon: <Icon id="mcp" /> },
]
export const LAUNCH: Item[] = [
  { t: 'How a launch works', d: 'Four stages and who does each', to: '/#launch', icon: <Icon id="stages" /> },
  { t: 'Questions to settle first', d: 'Licence, cost, time and support', to: '/#faq', icon: <Icon id="ask" /> },
]
const GROUPS = [{ id: 'products', t: 'Products', items: PRODUCTS }, { id: 'platform', t: 'Platform', items: PLATFORM }, { id: 'launch', t: 'Launch', items: LAUNCH }]

const Chevron = ({ up }: { up: boolean }) => <svg viewBox="0 0 12 12" aria-hidden="true" className={clsx('h-3 w-3 transition-transform duration-200', up && 'rotate-180')}><path d="m2 4 4 4 4-4" fill="none" stroke="currentColor" strokeWidth="1.800" /></svg>

/** The bar is a ticket: the site on the long half, and Book a demo on the stub you tear off. The holes between them are punched right through. */
export default function Nav() {
  const [mobile, setMobile] = useState(false)
  const [open, setOpen] = useState('')
  const toggle = useRef<HTMLButtonElement>(null)
  const { pathname, hash, key } = useLocation()

  useEffect(() => { setMobile(false); setOpen('') }, [pathname, hash, key])
  /* a menu closes on Escape (and gives the focus back), on a press elsewhere, and when the focus walks out of it */
  useEffect(() => {
    if (!open) return
    const esc = (e: KeyboardEvent) => { if (e.key === 'Escape') { setOpen(''); document.getElementById(`menu-${open}`)?.focus() } }
    const away = (e: Event) => { if (!(e.target as HTMLElement).closest?.(`[data-menu="${open}"]`)) setOpen('') }
    window.addEventListener('keydown', esc); window.addEventListener('pointerdown', away); window.addEventListener('focusin', away)
    return () => { window.removeEventListener('keydown', esc); window.removeEventListener('pointerdown', away); window.removeEventListener('focusin', away) }
  }, [open])
  useEffect(() => {
    if (!mobile) return
    const esc = (e: KeyboardEvent) => { if (e.key === 'Escape') { setMobile(false); toggle.current?.focus() } }
    /* the page under the open menu is out of reach until it closes */
    const under = document.querySelectorAll('#main, footer, a[href="#main"]')
    under.forEach((n) => n.setAttribute('inert', ''))
    const wide = matchMedia('(min-width: 1024px)'), shut = () => wide.matches && setMobile(false)
    getLenis()?.stop(); document.documentElement.style.overflow = 'hidden'
    window.addEventListener('keydown', esc); wide.addEventListener('change', shut)
    return () => { under.forEach((n) => n.removeAttribute('inert')); getLenis()?.start(); document.documentElement.style.overflow = ''; window.removeEventListener('keydown', esc); wide.removeEventListener('change', shut) }
  }, [mobile])

  return (
    <header className="fixed inset-x-0 top-0 z-50 px-3 pt-3 text-coal md:px-6">
      <nav className="relative mx-auto flex h-[60px] max-w-[1144px] items-stretch [filter:drop-shadow(0_1px_0_rgba(60,20,0,.16))_drop-shadow(0_12px_18px_rgba(40,12,0,.16))]" aria-label="Primary">
        <div className="grid min-w-0 flex-1 grid-cols-[auto_minmax(0,1fr)] grid-rows-1">
          <span className="bar-main col-span-2 col-start-1 row-start-1 -z-10 bg-[#fffdfa]" aria-hidden="true" />
          <RunLogo className="col-start-1 row-start-1 pl-4 pr-3 sm:pl-5 lg:pr-8" />
          <ul className="col-start-2 row-start-1 hidden items-center gap-1 lg:flex">
            {GROUPS.map((g) => {
              const on = open === g.id
              return (
                <li key={g.id} data-menu={g.id}>
                  <button id={`menu-${g.id}`} type="button" aria-expanded={on} aria-controls={`panel-${g.id}`} onClick={() => setOpen(on ? '' : g.id)} className={clsx('flex h-11 items-center gap-2 whitespace-nowrap rounded-[10px] px-4 text-[16px] font-semibold tracking-[-0.012em] transition-colors', on ? 'bg-coal text-bone' : 'hover:bg-[#f1e6d9]')}>{g.t}<Chevron up={on} /></button>
                  <div id={`panel-${g.id}`} hidden={!on} className="absolute left-0 top-[68px] w-full">
                    <div className="bar-panel rounded-[20px] bg-[#fffdfa] p-3">
                      <ul className={clsx('grid gap-1', g.items.length === 2 ? 'grid-cols-2' : 'grid-cols-3')}>
                        {g.items.map((x) => <li key={x.t}><Link to={x.to} onClick={() => setOpen('')} className="menu-item flex h-full items-center gap-4 rounded-[12px] px-5 py-[18px] transition-colors hover:bg-[#f6ede2]">{x.icon}<span className="min-w-0"><span className="block text-[17px] font-semibold leading-tight tracking-[-0.018em]">{x.t}</span><span className="mt-1 block text-[14px] leading-snug text-soft">{x.d}</span></span></Link></li>)}
                      </ul>
                    </div>
                  </div>
                </li>
              )
            })}
          </ul>
          <button ref={toggle} type="button" className="col-start-2 row-start-1 grid w-14 place-items-center justify-self-end lg:hidden" onClick={() => setMobile((m) => !m)} aria-label={mobile ? 'Close menu' : 'Open menu'} aria-expanded={mobile} aria-controls="menu-phone">
            <span className="relative block h-3 w-6">
              <span className={`absolute left-0 h-[2px] w-full bg-coal transition-all duration-200 ${mobile ? 'top-[5px] rotate-45' : 'top-0'}`} />
              <span className={`absolute left-0 h-[2px] w-full bg-coal transition-all duration-200 ${mobile ? 'top-[5px] -rotate-45' : 'top-[10px]'}`} />
            </span>
          </button>
        </div>
        <Link to={contactHref} aria-current={pathname === contactHref ? 'page' : undefined} className="group relative flex shrink-0 items-center gap-2.5 whitespace-nowrap pl-4 pr-4 text-[15px] font-semibold tracking-[-0.012em] sm:pl-7 sm:pr-6 sm:text-[16px]">
          <span className="bar-stub absolute inset-0 -z-10 bg-brand transition-colors duration-200 group-hover:bg-[#ff8a26]" aria-hidden="true" />Book a demo <Arrow className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-1 max-sm:hidden" />
        </Link>
      </nav>

      <div id="menu-phone" hidden={!mobile} className="fixed inset-x-3 top-[80px] max-h-[calc(100dvh-92px)] overflow-y-auto rounded-[20px] bg-[#fffdfa] shadow-[0_24px_60px_-10px_rgba(30,8,0,.5)] md:inset-x-6 lg:!hidden" data-lenis-prevent>
        <div className="px-5 py-5 md:px-8">
          {GROUPS.map((g) => (
            <section key={g.id} className="border-b border-[#dccfc3] pb-3 pt-4 first:pt-0 last:border-0 last:pb-0">
              <h2 className="text-[15px] font-medium text-soft">{g.t}</h2>
              <ul className="mt-1 grid grid-cols-2 gap-x-4">
                {g.items.map((x) => <li key={x.t}><Link to={x.to} onClick={() => setMobile(false)} className="flex min-h-[52px] items-center gap-3 text-[15px] font-semibold leading-tight tracking-[-0.018em]"><span className="shrink-0 [&>svg]:h-8 [&>svg]:w-8">{x.icon}</span>{x.t}</Link></li>)}
              </ul>
            </section>
          ))}
        </div>
      </div>
      {mobile && <button type="button" tabIndex={-1} aria-hidden="true" onClick={() => setMobile(false)} className="fixed inset-0 -z-10 bg-[rgba(16,8,5,.5)] lg:hidden" />}
    </header>
  )
}
