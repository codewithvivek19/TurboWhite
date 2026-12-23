import { useLayoutEffect, useRef, type CSSProperties } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import RefractionWave from '../components/webgl/RefractionWave'

gsap.registerPlugin(ScrollTrigger)
const mask = { WebkitMask: 'url(/turbo-logo-light.png) top/100% auto no-repeat', mask: 'url(/turbo-logo-light.png) top/100% auto no-repeat' } as CSSProperties

/**
 * The sunrise wordmark. A real light source comes up behind the letters as the footer arrives;
 * the letters block it, throw shafts and catch it on their edges. The pointer pulls the sun along,
 * and a hover makes the word rev and settle.
 */
export default function Wordmark() {
  const root = useRef<HTMLDivElement>(null), dash = useRef<() => void>(() => {})
  useLayoutEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const ctx = gsap.context(() => {
      const trails = gsap.utils.toArray<HTMLElement>('.sl-trail')
      gsap.set('.sl-main', { x: '-112vw', skewX: -24, scaleX: 1.35 })
      const enter = gsap.timeline({ paused: true })
        .to('.sl-main', { x: 0, skewX: 0, scaleX: 1, duration: 1.15, ease: 'expo.out' }, 0)
        .fromTo(trails, { x: (i: number) => `${-18 - i * 13}vw`, opacity: (i: number) => 0.42 - i * 0.09 }, { x: 0, opacity: 0, duration: 1.3, stagger: 0.05, ease: 'expo.out' }, 0)
        .fromTo('.sl-main', { skewX: 0 }, { skewX: 5, duration: 0.12, yoyo: true, repeat: 1, ease: 'power2.out' }, 0.85)
      dash.current = () => {
        if (enter.progress() < 1) return
        gsap.timeline({ overwrite: true } as gsap.TimelineVars)
          .to('.sl-main', { x: 22, skewX: -11, duration: 0.16, ease: 'power3.in' }, 0).to('.sl-main', { x: 0, skewX: 0, duration: 0.8, ease: 'elastic.out(1, 0.45)' }, 0.16)
          .fromTo(trails, { x: (i: number) => `${-3 - i * 3}vw`, opacity: (i: number) => 0.34 - i * 0.07 }, { x: 0, opacity: 0, duration: 0.7, stagger: 0.03, ease: 'expo.out' }, 0.02)
      }
      ScrollTrigger.create({ trigger: root.current, start: 'top 92%', once: true, onEnter: () => enter.play() })
    }, root)
    return () => ctx.revert()
  }, [])
  return (
    <div className="relative">
      <RefractionWave className="absolute inset-x-0 bottom-0 top-[-60%] mix-blend-screen [mask-image:linear-gradient(transparent,#000_38%)]" />
      <div ref={root} aria-hidden="true" onMouseEnter={() => dash.current()} className="relative mx-auto mt-2 w-[min(1560px,95vw)] overflow-hidden" style={{ aspectRatio: '1207 / 300' }}>
        {[0, 1, 2, 3].map((i) => <div key={i} className="sl-trail absolute inset-0 bg-[#ff6a1f] opacity-0" style={{ ...mask, filter: `blur(${2 + i * 2}px)` }} />)}
        <div className="sl-main absolute inset-0 origin-left" />
      </div>
    </div>
  )
}
