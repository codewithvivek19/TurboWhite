import { useEffect, useRef } from 'react'
import { barHeight, shift } from './smooth'

/**
 * Some buttons remove themselves: Approve becomes Undo, a trade becomes a result. The keyboard follows. Put `ref` on what
 * they sit in, call `next(selector)` as you act, and the first match takes the focus once the page has changed.
 */
export function useFollowFocus<T extends HTMLElement>() {
  const ref = useRef<T>(null), want = useRef<string>()
  useEffect(() => {
    const s = want.current
    if (!s) return
    want.current = undefined
    const el = ref.current?.querySelector<HTMLElement>(s)
    if (!el) return
    el.focus({ preventScroll: true })
    /* only move the page when what was reached is out of sight */
    const b = el.getBoundingClientRect(), bar = barHeight()
    if (b.top < bar || b.bottom > window.innerHeight) shift(b.top - bar - 20)
  })
  return { ref, next: (selector: string) => { want.current = selector } }
}
