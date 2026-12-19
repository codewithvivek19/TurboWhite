import { useEffect, useId, useState } from 'react'
import { initials, KIT, type Mark } from '../../lib/brand'

/* centre of the capitals for each face, as a share of the type size */
const CAP: Partial<Record<Mark, number>> = { cut: 0.355, stripe: 0.35, rosette: 0.345, duo: 0.345, dots: 0.355 }
/* the tiles need a face whose widest letter still fits half a square */
const text = (mark: Mark, size: number) => ({ fontFamily: `${mark === 'duo' ? KIT.dots.font : KIT[mark].font}, sans-serif`, fontWeight: 800, fontSize: size, textAnchor: 'middle' as const })

/** The initial printed in the shell's halftone: whole squares only, largest at the top right. */
function Dots({ ch }: { ch: string }) {
  const [d, setD] = useState('')
  useEffect(() => {
    let dead = false
    const face = `800 240px ${KIT.dots.font}`
    document.fonts.load(face, ch).catch(() => null).then(() => {
      if (dead) return
      const c = document.createElement('canvas'); c.width = c.height = 240
      const g = c.getContext('2d', { willReadFrequently: true })!; g.font = face
      const m = g.measureText(ch), w = m.actualBoundingBoxRight + m.actualBoundingBoxLeft, h = m.actualBoundingBoxAscent + m.actualBoundingBoxDescent, k = Math.min(228 / w, 228 / h)
      g.setTransform(k, 0, 0, k, 120 - (w * k) / 2 + m.actualBoundingBoxLeft * k, 120 - (h * k) / 2 + m.actualBoundingBoxAscent * k); g.fillText(ch, 0, 0)
      const a = g.getImageData(0, 0, 240, 240).data, n = 13, step = 24 / n
      let out = ''
      for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
        const cx = (x + 0.5) * step, cy = (y + 0.5) * step
        if (a[(Math.round(cy * 10) * 240 + Math.round(cx * 10)) * 4 + 3] < 110) continue
        const s = step * (0.5 + 0.42 * ((cx + 24 - cy) / 48))
        out += `M${(cx - s / 2).toFixed(2)} ${(cy - s / 2).toFixed(2)}h${s.toFixed(2)}v${s.toFixed(2)}h-${s.toFixed(2)}z`
      }
      setD(out)
    })
    return () => { dead = true }
  }, [ch])
  return <path d={d} />
}

/** Five logos drawn from a name's own initials. With the plain display letter they make the six a visitor can pick from. */
export default function Monogram({ name, mark }: { name: string; mark: Mark }) {
  const id = useId(), two = initials(name), a = two[0], b = two[1] ?? a, y = (size: number) => 12 + size * (CAP[mark] ?? 0.35)
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className="h-full w-full overflow-visible" aria-hidden="true">
      {mark === 'cut' && <><mask id={id}><circle cx="12" cy="12" r="12" fill="#fff" /><text x="12" y={y(15)} {...text(mark, 15)} fill="#000">{a}</text></mask><rect width="24" height="24" mask={`url(#${id})`} /></>}
      {/* speed lines: the bars thin out as they climb */}
      {mark === 'stripe' && <><mask id={id}><rect width="24" height="24" fill="#fff" />{[0, 1, 2, 3, 4].map((i) => <rect key={i} y={[2.2, 6.1, 9.9, 13.6, 17.2][i]} width="24" height={[2.1, 1.75, 1.4, 1.05, 0.7][i]} fill="#000" />)}</mask><text x="12" y={y(33)} {...text(mark, 33)} mask={`url(#${id})`}>{a}</text></>}
      {mark === 'rosette' && Array.from({ length: 6 }, (_, i) => <text key={i} x="12" y="8.900" {...text(mark, 10.4)} transform={`rotate(${i * 60} 12 12)`}>{a}</text>)}
      {mark === 'duo' && <><mask id={id}><path d="M0 3h12v18H0z" fill="#fff" /><text x="6" y={y(11)} {...text(mark, 11)} fill="#000">{a}</text></mask><rect width="24" height="24" mask={`url(#${id})`} /><path d="M12 3h12v18H12zM13.300 4.300v15.400h9.400V4.300z" fillRule="evenodd" /><text x="18" y={y(10)} {...text(mark, 10)}>{b}</text></>}
      {mark === 'dots' && <Dots ch={a} />}
    </svg>
  )
}
