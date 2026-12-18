import type { PointerEvent } from 'react'
/** Feeds the pointer position to `.lit` cells. Spotlight idea from React Bits' SpotlightCard. */
export const lit = { onPointerMove: (e: PointerEvent<HTMLElement>) => { const r = e.currentTarget.getBoundingClientRect(); e.currentTarget.style.setProperty('--x', `${e.clientX - r.left}px`); e.currentTarget.style.setProperty('--y', `${e.clientY - r.top}px`) } }
