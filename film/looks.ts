import type { Brand } from '../src/lib/brand'
/** The brands the phone in the film goes through. The names are invented, as everywhere on the site. */
export const LOOKS: { brand: Brand; tab: number }[] = [
  { brand: { name: 'Your name', acc: '#f07004', mark: 'letter', dark: true }, tab: 0 },
  { brand: { name: 'Nordhall', acc: '#0f9a62', mark: 'petals', dark: true }, tab: 1 },
  { brand: { name: 'Ostra', acc: '#4340ee', mark: 'halves', dark: true }, tab: 2 },
  { brand: { name: 'Solenne', acc: '#f2a81d', mark: 'rays', dark: true }, tab: 0 },
]

/** Photographed as well, for the product grid: the same first brand with its sportsbook open. */
export const MORE: { brand: Brand; tab: number }[] = [{ brand: LOOKS[0].brand, tab: 1 }]
