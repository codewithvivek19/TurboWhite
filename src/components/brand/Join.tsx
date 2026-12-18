import clsx from 'clsx'

/* half a plus with the U's 45 degree shoulders, and its mirror image drawn in the shell's dots */
const HALF = 'M24 3h-4l-4 4v9H7l-4 4v8l4 4h9v9l4 4h4Z'
const DOTS: [number, number][] = []
for (let y = 3; y < 45; y += 4) for (let x = 25; x < 45; x += 4) {
  const cx = x - 22.5, cy = Math.abs(y + 1.5 - 24), arm = cy < 8 && cx < 22 && cx + cy < 25, bar = cx < 8 && cy < 22 && cx + cy < 25
  if (arm || bar) DOTS.push([x, y])
}
/**
 * Turbo's half and your half of one plus. Apart at rest, they slide together and light up when the pair
 * is chosen. `flip` stands the seam level, for cards stacked one above the other.
 */
export default function Join({ on, flip, className = 'h-[60px] w-[60px]' }: { on: boolean; flip?: boolean; className?: string }) {
  const move = 'transition-[transform,fill] duration-500 ease-[cubic-bezier(.34,1.56,.64,1)]'
  return (
    <svg viewBox="0 0 48 48" className={clsx('overflow-visible', flip && 'rotate-90', className)} aria-hidden="true">
      <path d={HALF} className={move} fill={on ? '#ff8a2b' : '#f6f0eb'} style={{ transform: on ? 'none' : 'translateX(-5px)' }} />
      <g className={move} fill={on ? '#c4420a' : '#16100e'} style={{ transform: on ? 'none' : 'translateX(5px)' }}>{DOTS.map(([x, y]) => <rect key={`${x},${y}`} x={x} y={y} width="3.100" height="3.100" />)}</g>
    </svg>
  )
}
