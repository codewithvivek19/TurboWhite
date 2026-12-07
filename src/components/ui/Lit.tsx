import { useRef, type CSSProperties, type PointerEvent, type ReactNode } from 'react'
import clsx from 'clsx'

/**
 * The Turbo light kit — the hero's light language, packaged for sections.
 *
 *  <Beam>        a falling column of light (needle core + warm sheath) that lands on an edge
 *  <EdgeLight>   the hot lit edge a beam leaves on a surface, with corner flares
 *  <DitherGlow>  Aria-style ordered-dither halo (CSS dot field, masked to a glow)
 *  <LitCard>     a dark card whose top edge catches a cursor-following light (Huly bento)
 */

export function Beam({ x = '50%', className, height = '100%', intensity = 1 }: { x?: string; className?: string; height?: string; intensity?: number }) {
  return (
    <div aria-hidden="true" className={clsx('pointer-events-none absolute top-0 -translate-x-1/2', className)} style={{ left: x, height, opacity: intensity }}>
      <span className="absolute inset-y-0 left-1/2 w-[140px] -translate-x-1/2 bg-[radial-gradient(50%_100%_at_50%_100%,rgba(255,110,50,0.22),transparent_75%)]" />
      <span className="absolute inset-y-0 left-1/2 w-[26px] -translate-x-1/2 bg-gradient-to-b from-transparent via-[rgba(255,150,90,0.35)] to-[rgba(255,190,140,0.75)] blur-[8px]" />
      <span className="absolute inset-y-0 left-1/2 w-[2px] -translate-x-1/2 bg-gradient-to-b from-transparent via-[#ffd9bf] to-white" />
      {/* trumpet flare where it lands */}
      <span className="absolute bottom-0 left-1/2 h-16 w-28 -translate-x-1/2 translate-y-1/2 rounded-[50%] bg-[radial-gradient(closest-side,#fff8f0,rgba(255,170,110,0.7)_35%,transparent)] blur-[2px]" />
    </div>
  )
}

export function EdgeLight({ at = 50, className, strength = 1 }: { at?: number; className?: string; strength?: number }) {
  return (
    <div aria-hidden="true" className={clsx('pointer-events-none absolute inset-0 rounded-[inherit]', className)} style={{ opacity: strength }}>
      <span
        className="absolute -top-px left-[2%] right-[2%] h-[1.5px] rounded-full"
        style={{ background: `linear-gradient(90deg, transparent, rgba(255,150,90,0.35) ${Math.max(0, at - 35)}%, #fff6ec ${at}%, rgba(255,150,90,0.35) ${Math.min(100, at + 35)}%, transparent)` }}
      />
      <span className="absolute -top-3 h-6 w-[45%] -translate-x-1/2 rounded-full bg-[radial-gradient(closest-side,rgba(255,170,110,0.45),transparent)] blur-[6px]" style={{ left: `${at}%` }} />
      <span className="absolute -left-px top-0 h-[38%] w-px bg-gradient-to-b from-[rgba(255,160,110,0.45)] to-transparent" />
      <span className="absolute -right-px top-0 h-[38%] w-px bg-gradient-to-b from-[rgba(255,160,110,0.45)] to-transparent" />
    </div>
  )
}

export function DitherGlow({ className, color = '255,110,50', size = 5, style }: { className?: string; color?: string; size?: number; style?: CSSProperties }) {
  return (
    <div
      aria-hidden="true"
      className={clsx('pointer-events-none absolute', className)}
      style={{
        backgroundImage: `radial-gradient(rgba(${color},0.9) 0.9px, transparent 1.25px), radial-gradient(rgba(${color},0.55) 0.9px, transparent 1.25px)`,
        backgroundSize: `${size}px ${size}px, ${size}px ${size}px`,
        backgroundPosition: `0 0, ${size / 2}px ${size / 2}px`,
        WebkitMaskImage: 'radial-gradient(closest-side, #000 0%, rgba(0,0,0,0.55) 45%, transparent 100%)',
        maskImage: 'radial-gradient(closest-side, #000 0%, rgba(0,0,0,0.55) 45%, transparent 100%)',
        imageRendering: 'pixelated',
        ...style,
      }}
    />
  )
}

export function LitCard({ children, className, as: Tag = 'article' }: { children: ReactNode; className?: string; as?: 'article' | 'div' }) {
  const ref = useRef<HTMLElement>(null)
  const move = (e: PointerEvent<HTMLElement>) => {
    const r = ref.current!.getBoundingClientRect()
    ref.current!.style.setProperty('--lx', `${((e.clientX - r.left) / r.width) * 100}%`)
    ref.current!.style.setProperty('--ly', `${((e.clientY - r.top) / r.height) * 100}%`)
  }
  return (
    <Tag
      ref={ref as never}
      onPointerMove={move}
      className={clsx(
        'lit-card group relative isolate overflow-hidden rounded-[28px] border border-white/[0.07] bg-[linear-gradient(180deg,#140a08,#0c0706)] [--lx:50%] [--ly:0%]',
        className,
      )}
    >
      {/* the edge catches light where the cursor is */}
      <span aria-hidden="true" className="pointer-events-none absolute inset-x-6 -top-px z-20 h-px opacity-40 transition-opacity duration-500 group-hover:opacity-100" style={{ background: 'radial-gradient(160px 2px at var(--lx) 0, #fff3e6, rgba(255,140,80,0.5) 40%, transparent 70%)' }} />
      <span aria-hidden="true" className="pointer-events-none absolute inset-0 z-0 opacity-0 transition-opacity duration-700 group-hover:opacity-100" style={{ background: 'radial-gradient(420px 260px at var(--lx) -10%, rgba(255,110,50,0.18), transparent 70%)' }} />
      <div className="relative z-10 h-full">{children}</div>
    </Tag>
  )
}
