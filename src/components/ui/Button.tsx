import { useRef, type ReactNode, type PointerEvent } from 'react'
import gsap from 'gsap'
import clsx from 'clsx'

/** Magnetic pill button with a light sweep. variant: solid | ghost | paper | glow (lit edge + light trail) */
export default function Button({
  children, variant = 'solid', href = '#cta', className,
}: { children: ReactNode; variant?: 'solid' | 'ghost' | 'paper' | 'glow'; href?: string; className?: string }) {
  const ref = useRef<HTMLAnchorElement>(null)
  const move = (e: PointerEvent) => {
    const r = ref.current!.getBoundingClientRect()
    gsap.to(ref.current, { x: (e.clientX - r.left - r.width / 2) * 0.25, y: (e.clientY - r.top - r.height / 2) * 0.35, duration: 0.5, ease: 'power3.out' })
  }
  const leave = () => gsap.to(ref.current, { x: 0, y: 0, duration: 0.8, ease: 'elastic.out(1,0.4)' })
  return (
    <a
      ref={ref}
      href={href}
      onPointerMove={move}
      onPointerLeave={leave}
      className={clsx(
        'group relative inline-flex items-center gap-2 overflow-hidden rounded-full px-5 py-3 text-sm font-medium tracking-tight transition-colors',
        variant === 'solid' && 'bg-turbo text-void shadow-[0_10px_40px_-10px_rgba(255,90,31,0.8),inset_0_1px_0_rgba(255,255,255,0.4)] hover:bg-[#ff6d36]',
        variant === 'paper' && 'bg-paper text-void hover:bg-white',
        variant === 'ghost' && 'glass text-paper hover:bg-white/10',
        variant === 'glow' && '!overflow-visible bg-gradient-to-r from-[#e9e2d8] via-paper to-[#ffd9bf] text-void shadow-[0_0_0_1px_rgba(255,255,255,0.6),0_0_24px_rgba(255,120,60,0.45),0_0_70px_-10px_rgba(255,90,31,0.7)]',
        className,
      )}
    >
      {variant === 'glow' && (
        <>
          <span aria-hidden="true" className="pointer-events-none absolute -right-3 top-1/2 h-16 w-28 -translate-y-1/2 rounded-full bg-[radial-gradient(closest-side,rgba(255,170,110,0.95),rgba(255,90,31,0.45)_45%,transparent)] blur-md mix-blend-screen animate-[glowpulse_2.6s_ease-in-out_infinite]" />
          <span aria-hidden="true" className="pointer-events-none absolute -right-1 top-1/2 h-px w-40 -translate-y-1/2 translate-x-full bg-gradient-to-r from-[#ffd2b0] via-turbo/60 to-transparent blur-[0.5px]" />
          <style>{`@keyframes glowpulse{0%,100%{opacity:.75;transform:translateY(-50%) scale(1)}50%{opacity:1;transform:translateY(-50%) scale(1.15)}}`}</style>
        </>
      )}
      {variant !== 'glow' && <span className="pointer-events-none absolute inset-y-0 -left-1/2 w-1/3 -skew-x-12 bg-white/40 blur-md transition-transform duration-700 group-hover:translate-x-[420%]" />}
      <span className="relative">{children}</span>
      <span className="relative grid h-5 w-5 place-items-center overflow-hidden rounded-full bg-black/10">
        <span className="transition-transform duration-500 group-hover:translate-x-5">→</span>
        <span className="absolute -translate-x-5 transition-transform duration-500 group-hover:translate-x-0">→</span>
      </span>
    </a>
  )
}
