import { useCallback, useEffect, useState } from 'react'
import { Route, Routes, useLocation } from 'react-router-dom'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { anchorOffset, getLenis, initSmoothScroll } from './lib/smooth'
import Preloader from './components/Preloader'
import Nav from './sections/Nav'
import { Footer } from './sections/Closing'
import Home from './pages/Home'
import ProductPage from './pages/ProductPage'
import McpPage from './pages/McpPage'
import NotFound from './pages/NotFound'

/** Route changes land at the top, or on the #section a link points to. */
function RouteEffects() {
  const { pathname, hash } = useLocation()
  useEffect(() => {
    const id = window.setTimeout(() => {
      ScrollTrigger.refresh()
      const lenis = getLenis()
      const el = hash ? document.querySelector(hash) : null
      if (el) {
        if (lenis) lenis.scrollTo(el as HTMLElement, { offset: anchorOffset() })
        else el.scrollIntoView()
      } else if (lenis) lenis.scrollTo(0, { immediate: true, force: true })
      else window.scrollTo(0, 0)
    }, 30)
    return () => window.clearTimeout(id)
  }, [pathname, hash])
  return null
}

export default function App() {
  // the race-start preloader plays once, only when the visit begins on the home page
  const [loaded, setLoaded] = useState(() => window.location.pathname !== '/')
  const done = useCallback(() => setLoaded(true), [])
  useEffect(() => {
    if (window.location.pathname !== '/') {
      ;(window as unknown as { __turboReady: boolean }).__turboReady = true
      window.dispatchEvent(new Event('turbo:ready'))
    }
    return initSmoothScroll()
  }, [])
  useEffect(() => { if (loaded) ScrollTrigger.refresh() }, [loaded])

  return (
    <div className="min-h-screen bg-bone text-coal">
      {!loaded && <Preloader onDone={done} />}
      <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[200] focus:rounded-full focus:bg-coal focus:px-4 focus:py-2 focus:text-bone">Skip to content</a>
      <RouteEffects />
      <Nav />
      <main id="main">
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/products/:slug" element={<ProductPage />} />
          <Route path="/mcp" element={<McpPage />} />
          <Route path="*" element={<NotFound />} />
        </Routes>
      </main>
      <Footer />
    </div>
  )
}
