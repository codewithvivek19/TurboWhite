import { useEffect } from 'react'
import { Navigate, Route, Routes, useLocation, useNavigate, useNavigationType, useParams } from 'react-router-dom'
import { MotionConfig } from 'motion/react'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { getLenis, goTo, initSmoothScroll } from './lib/smooth'
import Dressed from './components/Dressed'
import Nav from './sections/Nav'
import { Footer } from './sections/Closing'
import Home from './pages/Home'
import { productBySlug } from './products'
import McpPage from './pages/McpPage'
import PackPage from './pages/PackPage'
import DemoPage from './pages/DemoPage'
import NotFound from './pages/NotFound'

/* where each visited page was left, so Back returns there */
const left = new Map<string, number>()
const oldSections = new Map([
  ['/#rail', { hash: '#platform' }],
  ['/#mcp', { pathname: '/mcp', hash: '' }],
  ['/#solutions', { hash: '#products' }],
  ['/mcp#path', { hash: '#agents' }],
])

/** Route changes land at the top, on the #section a link points to, or, going back, where you were. */
function RouteEffects() {
  const { pathname, search, hash, key } = useLocation()
  const how = useNavigationType(), navigate = useNavigate()
  useEffect(() => {
    const path = pathname.toLowerCase().replace(/\/+$/, '') || '/'
    const moved = oldSections.get(path + hash)
    if (moved) {
      navigate({ pathname, search, ...moved }, { replace: true })
      return
    }

    const was = how === 'POP' ? left.get(key) : undefined
    const id = window.setTimeout(() => {
      ScrollTrigger.refresh()
      const lenis = getLenis()
      lenis?.resize() /* the new page has a new height; measure it before aiming */
      const el = hash ? document.getElementById(hash.slice(1)) : null
      const to = was ?? 0
      if (el && was === undefined) goTo(el)
      else if (lenis) lenis.scrollTo(to, { immediate: true, force: true })
      else window.scrollTo(0, to)
      window.addEventListener('scroll', keep, { passive: true })
    }, 30)
    const keep = () => left.set(key, window.scrollY)
    return () => { window.clearTimeout(id); window.removeEventListener('scroll', keep) }
  }, [pathname, search, hash, key, how, navigate])
  return null
}

/** The product pages became cards on the home page, except pack ripping; old links still arrive at the right one. */
function OldProduct() {
  const { slug } = useParams()
  const { search, hash } = useLocation()
  const product = productBySlug(slug)
  if (slug && !product) return <NotFound />
  if (product?.slug === 'pack-ripping') return <Navigate replace to={{ pathname: '/pack-ripping', search, hash }} />
  return <Navigate replace to={{ pathname: '/', search, hash: `#${product?.slug ?? 'products'}` }} />
}

export default function App() {
  useEffect(() => initSmoothScroll(), [])

  return (
    <MotionConfig reducedMotion="user">
    <div className="min-h-screen text-coal">
      <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[200] focus:rounded-full focus:bg-coal focus:px-4 focus:py-2 focus:text-bone">Skip to content</a>
      <RouteEffects />
      <Nav />
      <main id="main">
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/products/:slug?" element={<OldProduct />} />
          <Route path="/demo" element={<DemoPage />} />
          <Route path="/pack-ripping" element={<PackPage />} />
          <Route path="/mcp" element={<McpPage />} />
          <Route path="*" element={<NotFound />} />
        </Routes>
      </main>
      <Footer />
      <Dressed />
    </div>
    </MotionConfig>
  )
}
