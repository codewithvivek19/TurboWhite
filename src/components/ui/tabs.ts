import type { KeyboardEvent } from 'react'

/**
 * Tabs that work from the keyboard: arrows move to the next one, Home and End to the first and last, and Tab goes
 * straight on into the panel. Spread `list` on the row, `tab(i)` on each button and `panel` on what they show.
 */
export function tabs(id: string, count: number, on: number, pick: (i: number) => void, upright?: boolean) {
  const go = (i: number) => { const n = (i + count) % count; pick(n); document.getElementById(`${id}-tab-${n}`)?.focus() }
  const onKeyDown = (e: KeyboardEvent) => {
    /* leave the browser its own shortcuts, and up and down to the page when the tabs lie in a row */
    if (e.altKey || e.ctrlKey || e.metaKey || (!upright && (e.key === 'ArrowUp' || e.key === 'ArrowDown'))) return
    const to = { ArrowRight: on + 1, ArrowDown: on + 1, ArrowLeft: on - 1, ArrowUp: on - 1, Home: 0, End: count - 1 }[e.key]
    if (to === undefined) return
    e.preventDefault(); go(to)
  }
  return {
    list: { role: 'tablist', 'aria-orientation': upright ? 'vertical' : 'horizontal', onKeyDown } as const,
    tab: (i: number) => ({ id: `${id}-tab-${i}`, type: 'button', role: 'tab', 'aria-selected': on === i, 'aria-controls': `${id}-panel`, tabIndex: on === i ? 0 : -1, onClick: () => pick(i) }) as const,
    panel: { id: `${id}-panel`, role: 'tabpanel', 'aria-labelledby': `${id}-tab-${on}`, tabIndex: 0 } as const,
  }
}
