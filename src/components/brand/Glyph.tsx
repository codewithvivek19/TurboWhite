import { useMemo } from 'react'

/**
 * The shell's halftone at icon size: whole squares on one grid, largest at the top right and shrinking toward
 * the bottom left. A square is kept only if its centre is inside the shape, so none is ever sliced.
 */
const cache = new Map<string, string>()
function dots(shape: string, step: number) {
  const key = step + shape, hit = cache.get(key)
  if (hit !== undefined) return hit
  const g = document.createElement('canvas').getContext('2d')!, path = new Path2D(shape)
  let d = ''
  const n = Math.round(24 / step)
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
    const cx = (x + 0.5) * step, cy = (y + 0.5) * step
    if (!g.isPointInPath(path, cx, cy, 'evenodd')) continue
    const k = Math.max(0, Math.min(1, 0.06 + (cx * 0.55 + (24 - cy)) / 30)), s = step * (0.4 + 0.52 * k)
    d += `M${(cx - s / 2).toFixed(2)} ${(cy - s / 2).toFixed(2)}h${s.toFixed(2)}v${s.toFixed(2)}h-${s.toFixed(2)}z`
  }
  cache.set(key, d)
  return d
}
/** Product marks: one solid shape in ink, one drawn in the halftone. They stand on their own, with no tile. */
const P: Record<string, [string, JSX.Element]> = {
  'prediction-markets': ['M3 14h4v7H3zM10 11h4v10h-4zM17 9h4v12h-4z', <path d="M15 2.500h6v6l-2.200-2.200-4.600 4.500-3.300-3.200L5 13 3.200 11.200l7.700-7.400 3.300 3.200 2.700-2.600L15 2.500Z" />],
  'online-casino': ['M12 2a10 10 0 1 1 0 20 10 10 0 0 1 0-20Zm0 4.200a5.800 5.800 0 1 0 0 11.600 5.800 5.800 0 0 0 0-11.600Z', <><path d="M10.200 2.200a10 10 0 0 1 3.600 0v4.300a5.800 5.800 0 0 0-3.600 0V2.200Zm0 15.300a5.800 5.800 0 0 0 3.600 0v4.300a10 10 0 0 1-3.600 0v-4.300ZM2.200 10.200h4.300a5.800 5.800 0 0 0 0 3.600H2.200a10 10 0 0 1 0-3.600Zm15.300 0h4.300a10 10 0 0 1 0 3.600h-4.300a5.800 5.800 0 0 0 0-3.600Z" /><circle cx="12" cy="12" r="3.700" /></>],
  sportsbook: ['M12 2a10 10 0 1 1 0 20 10 10 0 0 1 0-20Z', <path d="m12 7.400 4.400 3.200-1.700 5.200H9.300l-1.700-5.200L12 7.400ZM9.300 2.400 12 4.300l2.700-1.900a10 10 0 0 0-5.400 0ZM2.100 10.800l2.700 2 .1-3.400L3.600 6.600a10 10 0 0 0-1.500 4.200Zm3 8.500h3.100l-1.900-2.700-3.200.9a10 10 0 0 0 2 1.800Zm13.800 0a10 10 0 0 0 2-1.800l-3.200-.9-1.900 2.700h3.100Zm3-8.500a10 10 0 0 0-1.500-4.200l-1.300 2.800.1 3.400 2.700-2Z" />],
  lottery: ['M2 5h20v4.700a2.300 2.300 0 0 0 0 4.600V19H2v-4.700a2.300 2.300 0 0 0 0-4.600V5Z', <path d="m12 6.800 1.600 3.200 3.500.5-2.500 2.500.6 3.500-3.200-1.700-3.200 1.700.6-3.500-2.500-2.500 3.500-.5L12 6.800Z" />],
  poker: ['M9 2h11.500L22 17.500 17.500 18V5H9z', <path fillRule="evenodd" d="M4.500 6.500h9A2.500 2.500 0 0 1 16 9v10.500a2.500 2.500 0 0 1-2.500 2.500h-9A2.500 2.500 0 0 1 2 19.500V9a2.500 2.500 0 0 1 2.500-2.500ZM9 10c.5 1.700 4 3 4 5.500 0 1.300-.9 2.100-2 2.100-.5 0-.9-.2-1.200-.5.1.9.400 1.600 1 2.100H7.200c.6-.5.9-1.200 1-2.100-.3.300-.7.500-1.200.5-1.100 0-2-.8-2-2.100C5 13 8.500 11.700 9 10Z" />],
  /* a foil pack torn open: the pack is solid so its ragged mouth stays sharp, and the card coming out is the halftone */
  'pack-ripping': ['M6.667 1.333H17.333V11H6.667z', <path fillRule="evenodd" d="M4 10.600 6.100 8.700 8.500 11.100 11.300 8.300 13.800 10.900 16.700 8.100 20 10.800V23H4V10.600ZM12 12.200l-.97 1.970-2.180.320 1.580 1.530-.370 2.160L12 17.160l1.940 1.020-.370-2.160 1.580-1.530-2.180-.320L12 12.200ZM5.15 20.200h.900v2.800h-.900zM7.05 20.200h.900v2.800h-.900zM8.95 20.200h.900v2.800h-.900zM10.85 20.200h.900v2.800h-.900zM12.75 20.200h.900v2.800h-.900zM14.65 20.200h.900v2.800h-.900zM16.55 20.200h.900v2.800h-.900zM18.45 20.200h.900v2.800h-.900z" />],
}
export default function Glyph({ slug, className = 'h-6 w-6', tone = '#f07004', small, flat }: { slug: string; className?: string; tone?: string; small?: boolean; flat?: boolean }) {
  const [shape, solid] = P[slug]
  /* below about 32px the squares would blur together, so the shape is filled instead */
  const d = useMemo(() => (flat ? shape : dots(shape, small ? 2 : 1.333333)), [shape, small, flat])
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" className={className}>
      <path d={d} fill={tone} fillRule="evenodd" className="glyph-dots" />
      <g fill="currentColor">{solid}</g>
    </svg>
  )
}
