import { useEffect, useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { AnimatePresence, motion } from 'motion/react'
import { contactHref } from '../content'
import { lit } from '../lib/lit'
import { getLenis } from '../lib/smooth'
import DotField from '../components/brand/DotField'
import Btn, { Arrow } from '../components/ui/Btn'

export function Logo({ className = 'h-9', dark = true }: { className?: string; dark?: boolean }) {
  return (
    <Link to="/" className="flex shrink-0 items-center" aria-label="Turbo White Label home">
      <img src={dark ? '/turbo-logo-dark.png' : '/turbo-logo-light.png'} alt="Turbo White Label" width={1207} height={394} className={`${className} w-auto select-none`} draggable={false} />
    </Link>
  )
}

const LINKS = [
  { label: 'Products', to: '/#products' },
  { label: 'Prediction markets', to: '/products/prediction-markets' },
  { label: 'What’s included', to: '/#included' },
  { label: 'Back office', to: '/#back-office' },
  { label: 'How launch works', to: '/#launch' },
  { label: 'Turbo MCP', to: '/mcp' },
]

/** One ruled bar. The cell for the section you are in carries the amber rule; dots light under the pointer. */
export default function Nav() {
  const [mobile, setMobile] = useState(false)
  const [scrolled, setScrolled] = useState(false)
  const [near, setNear] = useState('')
  const { pathname, hash } = useLocation()

  useEffect(() => { setMobile(false) }, [pathname, hash])
  useEffect(() => {
    let raf = 0
    const read = () => {
      raf = 0; setScrolled(window.scrollY > 8)
      if (pathname !== '/') return setNear('')
      let at = ''
      for (const l of LINKS) { if (!l.to.startsWith('/#')) continue; const r = document.getElementById(l.to.slice(2))?.getBoundingClientRect(); if (r && r.top < innerHeight * 0.4 && r.bottom > innerHeight * 0.25) at = l.to }
      setNear(at)
    }
    const on = () => { if (!raf) raf = requestAnimationFrame(read) }
    read(); window.addEventListener('scroll', on, { passive: true })
    return () => { cancelAnimationFrame(raf); window.removeEventListener('scroll', on) }
  }, [pathname])
  useEffect(() => {
    if (!mobile) return
    const esc = (e: KeyboardEvent) => e.key === 'Escape' && setMobile(false)
    const wide = matchMedia('(min-width: 1100px)'), shut = () => wide.matches && setMobile(false)
    getLenis()?.stop(); window.addEventListener('keydown', esc); wide.addEventListener('change', shut)
    return () => { getLenis()?.start(); window.removeEventListener('keydown', esc); wide.removeEventListener('change', shut) }
  }, [mobile])
  const here = (to: string) => near === to || pathname === to

  return (
    <header className="fixed inset-x-0 top-0 z-50 nav:px-6 nav:pt-4">
      <div className={`mx-auto max-w-[1360px] bg-[#fffdfa] transition-shadow duration-500 nav:border nav:border-coal ${scrolled || mobile ? 'max-nav:border-b max-nav:border-coal nav:shadow-[0_22px_30px_-24px_rgba(60,20,0,.7)]' : ''}`}>
        <nav className="flex h-[62px] items-stretch justify-between nav:justify-start" aria-label="Primary">
          <span className="flex items-center pl-5 nav:border-r nav:border-coal nav:px-5 xl:px-7"><Logo className="h-[34px] nav:h-9" /></span>

          <ul className="hidden flex-1 items-stretch nav:flex">
            {LINKS.map((l) => (
              <li key={l.label} className="flex-auto border-r border-[#dccfc3] last:border-r-0">
                <Link to={l.to} {...lit} aria-current={here(l.to) ? (l.to.includes('#') ? 'true' : 'page') : undefined} className="lit flex h-full items-center justify-center whitespace-nowrap px-2 text-[15px] font-semibold tracking-[-0.018em] text-coal xl:text-[16px]">
                  {l.label}
                  <span className={`absolute inset-x-0 bottom-[-1px] h-[4px] origin-left bg-brand transition-transform duration-500 ease-[cubic-bezier(.22,1,.36,1)] ${here(l.to) ? '' : 'scale-x-0'}`} />
                </Link>
              </li>
            ))}
          </ul>

          <Link to={contactHref} className="group hidden items-center gap-3 whitespace-nowrap border-l border-coal bg-brand px-5 text-[16px] font-bold tracking-[-0.018em] text-coal transition-colors duration-300 hover:bg-coal hover:text-bone nav:flex xl:gap-4 xl:px-8">Book a demo <Arrow className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1" /></Link>

          <button type="button" className="grid w-[64px] place-items-center border-l border-coal nav:hidden" onClick={() => setMobile((m) => !m)} aria-label={mobile ? 'Close menu' : 'Open menu'} aria-expanded={mobile}>
            <span className="relative block h-3 w-[26px]">
              <span className={`absolute left-0 h-[2.500px] w-full bg-coal transition-all duration-300 ${mobile ? 'top-[5px] rotate-45' : 'top-0'}`} />
              <span className={`absolute left-0 h-[2.500px] w-full bg-coal transition-all duration-300 ${mobile ? 'top-[5px] -rotate-45' : 'top-[10px]'}`} />
            </span>
          </button>
        </nav>
      </div>

      <AnimatePresence>
        {mobile && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.2 }} className="fixed inset-x-0 bottom-0 top-[63px] flex flex-col overflow-y-auto bg-[#fffdfa] nav:hidden" data-lenis-prevent>
            <ul>
              {LINKS.map((l) => (
                <li key={l.label} className="border-b border-[#dccfc3]">
                  <Link to={l.to} onClick={() => setMobile(false)} className="flex min-h-[68px] items-center justify-between px-5 font-brand text-[clamp(1.250rem,5.600vw,1.700rem)] text-coal">{l.label} <Arrow className="h-5 w-5 text-brand" /></Link>
                </li>
              ))}
            </ul>
            <div className="relative isolate mt-auto min-h-[190px] overflow-hidden px-5 pb-8 pt-16"><DotField from="bottom" className="absolute inset-0 -z-10 h-full w-full" /><Btn to={contactHref} variant="ink" size="lg" className="w-full">Book a demo</Btn></div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  )
}
