import Lenis from 'lenis'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'

gsap.registerPlugin(ScrollTrigger)

/** Shared, mutable scroll state read every frame by the WebGL scenes. */
export const scrollState = { progress: 0, velocity: 0, y: 0, mouseX: 0, mouseY: 0 }

export const prefersReducedMotion = () =>
  typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches

let lenis: Lenis | null = null
export const getLenis = () => lenis
/** clearance for the fixed nav (and the in-page index on product pages) */
export const anchorOffset = () => (document.querySelector('[data-subnav]') ? -124 : -68)

export function initSmoothScroll() {
  lenis = new Lenis({
    duration: 1.25,
    easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
    smoothWheel: !prefersReducedMotion(),
    wheelMultiplier: 0.9,
  })
  if (import.meta.env.DEV) (window as unknown as { __lenis: Lenis }).__lenis = lenis
  lenis.on('scroll', (e: Lenis) => {
    scrollState.progress = e.progress || 0
    scrollState.velocity = e.velocity || 0
    scrollState.y = e.scroll
    ScrollTrigger.update()
  })
  const raf = (time: number) => lenis?.raf(time * 1000)
  gsap.ticker.add(raf)
  gsap.ticker.lagSmoothing(0)

  const onMove = (e: PointerEvent) => {
    scrollState.mouseX = (e.clientX / window.innerWidth) * 2 - 1
    scrollState.mouseY = -((e.clientY / window.innerHeight) * 2 - 1)
  }
  window.addEventListener('pointermove', onMove, { passive: true })

  // anchor links go through Lenis
  const onClick = (e: MouseEvent) => {
    const a = (e.target as HTMLElement).closest('a[href^="#"]') as HTMLAnchorElement | null
    if (!a) return
    const id = a.getAttribute('href')!
    if (id.length < 2) return
    const el = document.querySelector(id)
    if (!el) return
    e.preventDefault()
    lenis?.scrollTo(el as HTMLElement, { offset: anchorOffset() })
  }
  document.addEventListener('click', onClick)

  return () => {
    gsap.ticker.remove(raf)
    window.removeEventListener('pointermove', onMove)
    document.removeEventListener('click', onClick)
    lenis?.destroy()
    lenis = null
  }
}
