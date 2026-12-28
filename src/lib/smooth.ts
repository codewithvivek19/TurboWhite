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
/** Every link lands with the section's heading clear of the bar, whatever padding the section has above it. */
const CLEAR = 40
export const barHeight = () => document.querySelector('header')?.getBoundingClientRect().height ?? 72
export const anchorOffset = (el: Element) => {
  const h = el.matches('li') ? el : el.querySelector('h1, h2') ?? el
  return h.getBoundingClientRect().top - el.getBoundingClientRect().top - barHeight() - (el.matches('li') ? 20 : CLEAR)
}
/** Goes to a section: glides, or is simply there when motion is reduced. */
export const goTo = (el: HTMLElement) => {
  const calm = prefersReducedMotion(), y = el.getBoundingClientRect().top + window.scrollY + anchorOffset(el)
  if (lenis && !calm) lenis.scrollTo(y, { duration: 0.8 })
  else window.scrollTo(0, y)
  /* the keyboard goes with it, so the next Tab carries on from here */
  if (!el.hasAttribute('tabindex')) el.tabIndex = -1
  el.focus({ preventScroll: true })
}

/** Moves the page by this much at once, to hold something still while the page changes around it. */
export const shift = (by: number) => {
  if (Math.abs(by) < 1) return
  if (lenis) { lenis.resize(); lenis.scrollTo(window.scrollY + by, { immediate: true, force: true }) } else window.scrollBy(0, by)
}

export function initSmoothScroll() {
  /* with motion reduced the browser scrolls by itself */
  lenis = prefersReducedMotion() ? null : new Lenis({ duration: 0.9, easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)) })
  if (lenis && import.meta.env.DEV) (window as unknown as { __lenis: Lenis }).__lenis = lenis
  lenis?.on('scroll', (e: Lenis) => {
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
    const el = document.getElementById(id.slice(1))
    if (!el) return
    e.preventDefault()
    goTo(el as HTMLElement)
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
