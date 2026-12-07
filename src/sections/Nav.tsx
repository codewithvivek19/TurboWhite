import { useEffect, useState } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import { announcement, megaMenu, nav } from '../content'
import Button from '../components/ui/Button'
import { scrollState } from '../lib/smooth'

export function Logo({ className = 'h-9' }: { className?: string }) {
  return (
    <a href="#top" className="flex shrink-0 items-center" aria-label="Turbo White Label home">
      <img src="/turbo-logo-light.png" alt="Turbo White Label" width={1207} height={394} className={`${className} w-auto select-none`} draggable={false} />
    </a>
  )
}

export default function Nav() {
  const [open, setOpen] = useState(false)
  const [mobile, setMobile] = useState(false)
  const [scrolled, setScrolled] = useState(false)
  useEffect(() => {
    let id = 0
    const tick = () => { setScrolled(scrollState.y > 40); id = requestAnimationFrame(tick) }
    id = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(id)
  }, [])

  return (
    <header className="fixed inset-x-0 top-0 z-50">
      <motion.div
        animate={{ height: scrolled ? 0 : 'auto', opacity: scrolled ? 0 : 1 }}
        className="overflow-hidden border-b border-white/5 bg-black/40 backdrop-blur-md"
      >
        <a href="#mcp" className="flex items-center justify-center gap-3 px-4 py-2 text-[12.5px] text-paper/80 hover:text-paper">
          <span className="rounded-full bg-turbo px-2 py-0.5 text-[10px] text-void">{announcement.tag}</span>
          <span className="truncate">{announcement.text}</span>
          <span className="hidden text-turbo sm:inline">{announcement.cta} →</span>
        </a>
      </motion.div>

      <div className="mx-auto mt-3 max-w-[1240px] px-4">
        <nav
          className={`flex items-center justify-between rounded-full px-3 py-2 pl-5 transition-all duration-500 ${scrolled ? 'glass' : 'border border-transparent'}`}
          onMouseLeave={() => setOpen(false)}
          aria-label="Primary"
        >
          <Logo />
          <ul className="hidden items-center gap-1 lg:flex">
            {nav.links.map((l) => (
              <li key={l}>
                <a
                    href={l === 'Products' ? '#products' : l === 'System' ? '#platform' : l === 'MCP' ? '#mcp' : '#faq'}
                    onMouseEnter={() => setOpen(l === 'Products')}
                    onFocus={() => setOpen(l === 'Products')}
                  className="rounded-full px-3.5 py-2 text-[13.5px] text-paper/75 transition hover:bg-white/5 hover:text-paper"
                >
                  {l}{l === 'Products' && <span className="ml-1 inline-block text-[10px] opacity-60">↘</span>}
                </a>
              </li>
            ))}
          </ul>
          <div className="hidden items-center gap-1 lg:flex">
            <a href="#platform" className="px-3 py-2 text-[13.5px] text-paper/75 hover:text-paper">{nav.login}</a>
            <Button className="!py-2.5">{nav.sales}</Button>
          </div>
          <button className="glass grid h-10 w-10 place-items-center rounded-full lg:hidden" onClick={() => setMobile((m) => !m)} aria-label="Menu" aria-expanded={mobile}>
            <span className="relative block h-3 w-4">
              <span className={`absolute left-0 top-0 h-px w-4 bg-paper transition ${mobile ? 'top-1.5 rotate-45' : ''}`} />
              <span className={`absolute bottom-0 left-0 h-px w-4 bg-paper transition ${mobile ? 'bottom-1.5 -rotate-45' : ''}`} />
            </span>
          </button>
        </nav>

        <AnimatePresence>
          {open && (
            <motion.div
              initial={{ opacity: 0, y: -8, filter: 'blur(6px)' }}
              animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
              exit={{ opacity: 0, y: -8, filter: 'blur(6px)' }}
              transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
              onMouseEnter={() => setOpen(true)}
              onMouseLeave={() => setOpen(false)}
              className="glass mt-2 hidden grid-cols-[1.2fr_1fr_1fr] gap-2 rounded-[28px] p-2 lg:grid"
              style={{ background: 'rgba(14,6,5,0.85)' }}
            >
              <div className="rounded-3xl p-4">
                <p className="eyebrow mb-3">Verticals</p>
                {megaMenu.verticals.map((v) => (
                  <a key={v.t} href="#products" className="block rounded-2xl p-3 transition hover:bg-white/5">
                    <p className="text-sm font-medium">{v.t}</p>
                    <p className="text-[12.5px] leading-snug text-mute">{v.d}</p>
                  </a>
                ))}
              </div>
              <div className="rounded-3xl p-4">
                <p className="eyebrow mb-3">Infrastructure</p>
                {megaMenu.infrastructure.map((v) => (
                  <a key={v.t} href="#rail" className="block rounded-2xl p-3 transition hover:bg-white/5">
                    <p className="text-sm font-medium">{v.t}</p>
                    <p className="text-[12.5px] leading-snug text-mute">{v.d}</p>
                  </a>
                ))}
              </div>
              <a href="#mcp" className="group relative overflow-hidden rounded-3xl bg-gradient-to-br from-blood via-crimson to-ember p-5">
                <div className="absolute -right-16 -top-16 h-56 w-56 rounded-full bg-turbo/40 blur-3xl transition group-hover:bg-amber/40" />
                <p className="eyebrow relative !text-paper/70">AI-native</p>
                <p className="relative mt-3 flex items-center gap-2 text-xl font-medium tracking-tight">
                  {megaMenu.ai.t}
                  <span className="rounded-full bg-paper px-2 py-0.5 text-[10px] text-void">NEW</span>
                </p>
                <p className="relative mt-2 text-[13px] leading-relaxed text-paper/80">{megaMenu.ai.d}</p>
                <div className="relative mt-6 flex flex-wrap gap-1.5">
                  {megaMenu.ai.models.map((m) => (
                    <span key={m} className="rounded-full border border-white/15 bg-black/20 px-2.5 py-1 text-[10.5px]">{m}</span>
                  ))}
                </div>
                <p className="relative mt-6 text-[12px] text-paper/70">{megaMenu.ai.foot} <span className="text-paper">Explore →</span></p>
              </a>
            </motion.div>
          )}
        </AnimatePresence>

        <AnimatePresence>
          {mobile && (
            <motion.div
              initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }}
              className="glass mt-2 rounded-3xl p-4 lg:hidden" style={{ background: 'rgba(14,6,5,0.92)' }}
            >
              {nav.links.map((l) => (
                <a key={l} href={l === 'Products' ? '#products' : l === 'System' ? '#platform' : l === 'MCP' ? '#mcp' : '#faq'} onClick={() => setMobile(false)} className="block border-b border-white/5 py-3 text-lg">{l}</a>
              ))}
              <div className="mt-4 flex gap-2">
                <Button>{nav.sales}</Button>
                <Button variant="ghost">{nav.login}</Button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </header>
  )
}
