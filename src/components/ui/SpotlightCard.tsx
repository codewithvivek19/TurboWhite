import { useRef, type ReactNode, type PointerEvent } from 'react'
import clsx from 'clsx'

/** Aceternity-style card: cursor-tracked spotlight + glowing border. */
export default function SpotlightCard({ children, className }: { children: ReactNode; className?: string }) {
  const ref = useRef<HTMLDivElement>(null)
  const onMove = (e: PointerEvent<HTMLDivElement>) => {
    const r = ref.current!.getBoundingClientRect()
    ref.current!.style.setProperty('--x', `${e.clientX - r.left}px`)
    ref.current!.style.setProperty('--y', `${e.clientY - r.top}px`)
  }
  return (
    <div
      ref={ref}
      onPointerMove={onMove}
      className={clsx(
        'group relative overflow-hidden rounded-3xl border border-white/[0.08] bg-white/[0.025] backdrop-blur-xl transition-colors duration-500 hover:border-turbo/30',
        className,
      )}
    >
      <div
        className="pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-500 group-hover:opacity-100"
        style={{ background: 'radial-gradient(420px circle at var(--x) var(--y), rgba(255,90,31,0.18), transparent 45%)' }}
      />
      <div className="relative h-full">{children}</div>
    </div>
  )
}
