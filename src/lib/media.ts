import { useEffect, useState } from 'react'

/** Follows a media query. */
export function useMedia(q: string) {
  const [on, setOn] = useState(() => window.matchMedia(q).matches)
  useEffect(() => { const m = window.matchMedia(q), f = () => setOn(m.matches); f(); m.addEventListener('change', f); return () => m.removeEventListener('change', f) }, [q])
  return on
}
/** True where a phone mockup should hold still: touch screens and narrow windows. */
export const STILL = '(max-width: 1023px), (hover: none)'
