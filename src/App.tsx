import { useEffect } from 'react'
import { Route, Routes, useLocation } from 'react-router-dom'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { anchorOffset, getLenis, initSmoothScroll } from './lib/smooth'
import Preloader from './components/Preloader'
import Daylight from './components/brand/Daylight'
import Dressed from './components/Dressed'
import Nav from './sections/Nav'
import { Footer } from './sections/Closing'
import Home from './pages/Home'
import ProductPage from './pages/ProductPage'
import McpPage from './pages/McpPage'
import DemoPage from './pages/DemoPage'
import NotFound from './pages/NotFound'

/** Route changes land at the top, or on the #section a link points to. */
function RouteEffects() {
  const { pathname, hash, key } = useLocation()
  useEffect(() => {
    const id = window.setTimeout(() => {
      ScrollTrigger.refresh()
      const lenis = getLenis()
      lenis?.resize() /* the new page has a new height; measure it before aiming */
      const el = hash ? document.querySelector(hash) : null
      if (el) {
        if (lenis) lenis.scrollTo(el as HTMLElement, { offset: anchorOffset(el) })
        else el.scrollIntoView()
      } else if (lenis) lenis.scrollTo(0, { immediate: true, force: true })
      else window.scrollTo(0, 0)
    }, 30)
    return () => window.clearTimeout(id)
  }, [pathname, hash, key])
  return null
}

export default function App() {
  useEffect(() => initSmoothScroll(), [])

  return (
    <div className="min-h-screen text-coal">
      <Daylight />
      <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[200] focus:rounded-full focus:bg-coal focus:px-4 focus:py-2 focus:text-bone">Skip to content</a>
      <Preloader />
      <RouteEffects />
      <Nav />
      <main id="main">
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/products/:slug" element={<ProductPage />} />
          <Route path="/demo" element={<DemoPage />} />
          <Route path="/mcp" element={<McpPage />} />
          <Route path="*" element={<NotFound />} />
        </Routes>
      </main>
      <Footer />
      <Dressed />
    </div>
  )
}
