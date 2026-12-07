import { useCallback, useEffect, useState } from 'react'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import SilkBackground from './components/webgl/SilkBackground'
import { initSmoothScroll } from './lib/smooth'
import Preloader from './components/Preloader'
import Nav from './sections/Nav'
import Hero from './sections/HeroIgnition'
import Statement from './sections/Statement'
import Products from './sections/Products'
import Platform from './sections/Platform'
import Rail from './sections/Rail'
import Mcp from './sections/Mcp'
import Solutions from './sections/Solutions'
import { Cta, Faq, Footer } from './sections/Closing'

export default function App() {
  const [loaded, setLoaded] = useState(false)
  const done = useCallback(() => setLoaded(true), [])
  useEffect(() => {
    const kill = initSmoothScroll()
    return kill
  }, [])
  useEffect(() => { if (loaded) ScrollTrigger.refresh() }, [loaded])

  return (
    <div className="grain">
      {!loaded && <Preloader onDone={done} />}
      <SilkBackground />
      <a href="#products" className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[200] focus:rounded-full focus:bg-paper focus:px-4 focus:py-2 focus:text-void">Skip to content</a>
      <Nav />
      <main>
        <Hero />
        <Statement />
        <Products />
        <Platform />
        <Rail />
        <Mcp />
        <Solutions />
        <Faq />
        <Cta />
      </main>
      <Footer />
    </div>
  )
}
