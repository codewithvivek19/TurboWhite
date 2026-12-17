import { useEffect, useState } from 'react'
import { Link, NavLink, useLocation } from 'react-router-dom'
import { AnimatePresence, motion } from 'motion/react'
import { products, infrastructure } from '../products'
import Btn, { Arrow } from '../components/ui/Btn'

export function Logo({ className = 'h-9', dark = true }: { className?: string; dark?: boolean }) {
  return (
    <Link to="/" className="flex shrink-0 items-center" aria-label="Turbo White Label home">
      <img src={dark ? '/turbo-logo-dark.png' : '/turbo-logo-light.png'} alt="Turbo White Label" width={1207} height={394} className={`${className} w-auto select-none`} draggable={false} />
    </Link>
  )
}

const LINKS = [
  { label: 'Platform', to: '/#platform' },
  { label: 'Infrastructure', to: '/#infrastructure' },
  { label: 'Turbo MCP', to: '/mcp' },
  { label: 'FAQ', to: '/#faq' },
]

const thumb = (p: string) => p.replace('.webp', '-480.webp')

export default function Nav() {
  const [menu, setMenu] = useState(false)
  const [mobile, setMobile] = useState(false)
  const [scrolled, setScrolled] = useState(false)
  const { pathname, hash } = useLocation()

  useEffect(() => { setMenu(false); setMobile(false) }, [pathname, hash])
  useEffect(() => {
    const on = () => setScrolled(window.scrollY > 8)
    on()
    window.addEventListener('scroll', on, { passive: true })
    return () => window.removeEventListener('scroll', on)
  }, [])
  useEffect(() => {
    if (!menu) return
    const esc = (e: KeyboardEvent) => e.key === 'Escape' && setMenu(false)
    window.addEventListener('keydown', esc)
    return () => window.removeEventListener('keydown', esc)
  }, [menu])

  const onProducts = pathname.startsWith('/products')

  return (
    <header className="fixed inset-x-0 top-0 z-50" onMouseLeave={() => setMenu(false)}>
      <div className={`border-b transition-colors duration-300 ${scrolled || menu || mobile ? 'border-line bg-bone/95 backdrop-blur-md' : 'border-transparent bg-bone'}`}>
        <nav className="wrap flex h-[68px] items-center justify-between gap-6" aria-label="Primary">
          <Logo className="h-8 md:h-9" />

          <ul className="hidden items-center gap-1 lg:flex">
            <li>
              <button
                type="button"
                aria-expanded={menu}
                aria-controls="products-menu"
                onMouseEnter={() => setMenu(true)}
                onClick={() => setMenu((m) => !m)}
                className={`flex h-10 items-center gap-1.5 rounded-full px-4 text-[15px] font-medium transition-colors hover:bg-sand ${onProducts || menu ? 'text-coal' : 'text-soft hover:text-coal'}`}
              >
                Products
                <svg viewBox="0 0 12 12" className={`h-3 w-3 transition-transform ${menu ? 'rotate-180' : ''}`} aria-hidden="true"><path d="M2.5 4.5 6 8l3.5-3.5" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" /></svg>
              </button>
            </li>
            {LINKS.map((l) => (
              <li key={l.label}>
                <NavLink
                  to={l.to}
                  onMouseEnter={() => setMenu(false)}
                  className={({ isActive }) => `flex h-10 items-center rounded-full px-4 text-[15px] font-medium transition-colors hover:bg-sand hover:text-coal ${isActive && !l.to.includes('#') ? 'text-coal' : 'text-soft'}`}
                >
                  {l.label}
                </NavLink>
              </li>
            ))}
          </ul>

          <div className="hidden items-center gap-2 lg:flex">
            <Btn to="/#cta" variant="primary">Book a call</Btn>
          </div>

          <button
            type="button"
            className="grid h-11 w-11 place-items-center rounded-full bg-sand lg:hidden"
            onClick={() => setMobile((m) => !m)}
            aria-label={mobile ? 'Close menu' : 'Open menu'}
            aria-expanded={mobile}
          >
            <span className="relative block h-3 w-[18px]">
              <span className={`absolute left-0 h-[1.5px] w-full bg-coal transition-all duration-300 ${mobile ? 'top-[5px] rotate-45' : 'top-0'}`} />
              <span className={`absolute left-0 h-[1.5px] w-full bg-coal transition-all duration-300 ${mobile ? 'top-[5px] -rotate-45' : 'top-[10px]'}`} />
            </span>
          </button>
        </nav>

        {/* desktop products menu */}
        <AnimatePresence>
          {menu && (
            <motion.div
              id="products-menu"
              initial={{ opacity: 0, y: -6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
              className="hidden border-t border-line lg:block"
            >
              <div className="wrap grid grid-cols-[1.5fr_1fr_0.9fr] gap-10 py-8">
                <div>
                  <p className="mb-3 text-[14px] font-medium text-faint">Products</p>
                  <ul className="grid grid-cols-2 gap-x-6">
                    {products.map((p) => (
                      <li key={p.slug}>
                        <Link to={`/products/${p.slug}`} className="group flex items-center gap-3.5 rounded-xl p-2.5 -ml-2.5 transition-colors hover:bg-sand">
                          <img src={thumb(p.poster)} alt="" width={48} height={60} className="h-[60px] w-12 shrink-0 rounded-md object-cover" />
                          <span>
                            <span className="block text-[16px] font-medium text-coal">{p.name}</span>
                            <span className="block text-[14px] leading-snug text-soft">{p.short}</span>
                          </span>
                        </Link>
                      </li>
                    ))}
                  </ul>
                </div>
                <div>
                  <p className="mb-3 text-[14px] font-medium text-faint">Infrastructure</p>
                  <ul>
                    {infrastructure.map((i) => (
                      <li key={i.t}>
                        <Link to="/#infrastructure" className="block rounded-xl p-2.5 -ml-2.5 transition-colors hover:bg-sand">
                          <span className="block text-[16px] font-medium text-coal">{i.t}</span>
                          <span className="block text-[14px] leading-snug text-soft">{i.d}</span>
                        </Link>
                      </li>
                    ))}
                  </ul>
                </div>
                <Link to="/mcp" className="group flex flex-col overflow-hidden rounded-2xl bg-night text-bone">
                  <img src="/graphics/worlds/operations-mcp-480.webp" alt="" width={480} height={600} className="h-48 w-full object-cover object-top" />
                  <span className="flex flex-1 flex-col justify-between gap-3 p-5">
                    <span>
                      <span className="block text-[17px] font-medium">Turbo MCP</span>
                      <span className="mt-1 block text-[14px] leading-snug text-bone/70">Agents draft campaigns, bonuses and fraud reviews. Your team approves.</span>
                    </span>
                    <span className="inline-flex items-center gap-1.5 text-[14px] font-medium text-[#ffb27a]">Explore Turbo MCP <Arrow className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" /></span>
                  </span>
                </Link>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* mobile menu */}
      <AnimatePresence>
        {mobile && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="fixed inset-x-0 bottom-0 top-[68px] overflow-y-auto bg-bone lg:hidden"
            data-lenis-prevent
          >
            <div className="wrap pb-10 pt-4">
              <p className="mb-1 text-[14px] font-medium text-faint">Products</p>
              <ul className="divide-y divide-line border-y border-line">
                {products.map((p) => (
                  <li key={p.slug}>
                    <Link to={`/products/${p.slug}`} className="flex items-center gap-4 py-3">
                      <img src={thumb(p.poster)} alt="" width={40} height={50} className="h-[50px] w-10 shrink-0 rounded-md object-cover" />
                      <span className="min-w-0 flex-1">
                        <span className="block text-[18px] font-medium text-coal">{p.name}</span>
                        <span className="block truncate text-[14px] text-soft">{p.short}</span>
                      </span>
                      <Arrow className="h-4 w-4 shrink-0 text-faint" />
                    </Link>
                  </li>
                ))}
              </ul>
              <ul className="mt-6">
                {LINKS.map((l) => (
                  <li key={l.label}>
                    <Link to={l.to} className="flex min-h-[52px] items-center justify-between text-[20px] font-medium text-coal">
                      {l.label} <Arrow className="h-4 w-4 text-faint" />
                    </Link>
                  </li>
                ))}
              </ul>
              <Btn to="/#cta" size="lg" className="mt-8 w-full">Book a call</Btn>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  )
}
