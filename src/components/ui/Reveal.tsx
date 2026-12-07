import { useLayoutEffect, useRef, type ElementType, type ReactNode } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'

gsap.registerPlugin(ScrollTrigger)

/** Word-by-word masked rise for headings (SplitText-style, dependency free). */
export function SplitReveal({ text, as: Tag = 'h2', className, delay = 0, immediate = false }: {
  text: string; as?: ElementType; className?: string; delay?: number; immediate?: boolean
}) {
  const ref = useRef<HTMLElement>(null)
  useLayoutEffect(() => {
    const ctx = gsap.context(() => {
      const words = ref.current!.querySelectorAll('.w > span')
      gsap.fromTo(words, { yPercent: 110, rotate: 4, opacity: 0 }, {
        yPercent: 0, rotate: 0, opacity: 1, duration: 1.1, ease: 'expo.out', stagger: 0.045, delay,
        scrollTrigger: immediate ? undefined : { trigger: ref.current, start: 'top 85%' },
      })
    }, ref)
    return () => ctx.revert()
  }, [delay, immediate])
  return (
    <Tag ref={ref} className={className} aria-label={text}>
      {text.split(' ').map((w, i) => (
        <span key={i} className="w inline-block overflow-hidden pb-[0.08em] align-top" aria-hidden="true">
          <span className="inline-block will-change-transform">{w}&nbsp;</span>
        </span>
      ))}
    </Tag>
  )
}

/** Generic fade-up for blocks; children with [data-r] stagger. */
export function FadeUp({ children, className, as: Tag = 'div', stagger = 0.08 }: {
  children: ReactNode; className?: string; as?: ElementType; stagger?: number
}) {
  const ref = useRef<HTMLElement>(null)
  useLayoutEffect(() => {
    const ctx = gsap.context(() => {
      const items = ref.current!.querySelectorAll('[data-r]')
      const targets = items.length ? items : [ref.current]
      gsap.fromTo(targets, { y: 40, opacity: 0, filter: 'blur(8px)' }, {
        y: 0, opacity: 1, filter: 'blur(0px)', duration: 1.1, ease: 'expo.out', stagger,
        scrollTrigger: { trigger: ref.current, start: 'top 85%' },
      })
    }, ref)
    return () => ctx.revert()
  }, [stagger])
  return <Tag ref={ref} className={className}>{children}</Tag>
}
