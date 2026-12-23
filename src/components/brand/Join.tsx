import clsx from 'clsx'

/* half a plus with the U's 45 degree shoulders, and its mirror image */
const HALF = 'M24 3h-4l-4 4v9H7l-4 4v8l4 4h9v9l4 4h4Z'
/**
 * Turbo's half and your half of one plus. Apart at rest, they slide together and light up when the pair
 * is chosen. `flip` stands the seam level, for cards stacked one above the other.
 */
export default function Join({ on, flip, className = 'h-[60px] w-[60px]' }: { on: boolean; flip?: boolean; className?: string }) {
  const move = 'transition-[transform,fill] duration-500 ease-[cubic-bezier(.34,1.56,.64,1)]'
  return (
    <svg viewBox="0 0 48 48" className={clsx('overflow-visible', flip && 'rotate-90', className)} aria-hidden="true">
      <path d={HALF} className={move} fill={on ? '#ff8a2b' : '#faf7f2'} style={{ transform: on ? 'none' : 'translateX(-5px)' }} />
      <g transform="matrix(-1 0 0 1 48 0)"><path d={HALF} className={move} fill={on ? '#d8550a' : '#16100e'} style={{ transform: on ? 'none' : 'translateX(-5px)' }} /></g>
    </svg>
  )
}
