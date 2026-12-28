import type { ReactNode } from 'react'

/**
 * One drawing per product, in the same idea as the photographs: the equipment is a plain ink line and the operator's part is the one thing in
 * colour. 40 unit square, two unit line, no tile behind.
 */
const ICONS: Record<string, ReactNode> = {
  /* a wheel seen from above, its cap in colour */
  'online-casino': <><circle cx="20" cy="20" r="16" /><circle cx="20" cy="20" r="10.500" /><path d="M20 4v5.500M20 30.500V36M4 20h5.500M30.500 20H36M8.700 8.700l3.900 3.900M27.400 27.400l3.900 3.900M31.300 8.700l-3.900 3.900M12.600 27.400l-3.900 3.900" /><circle className="own" cx="20" cy="20" r="5" /></>,
  /* the corner flag, and the arc at its foot */
  sportsbook: <><path className="own" d="M12 5.500 32 12 12 18.500Z" /><path d="M12 4v31M4 35h32M12 25.500A9.500 9.500 0 0 1 21.500 35" /></>,
  /* one question, two outcomes: the taller is in colour */
  'prediction-markets': <><path className="own" d="M7 13h10v22H7z" /><path d="M23 22h10v13H23zM4 35h32M8.500 7l3 3 5-5.500M25 13.500l6 6M31 13.500l-6 6" /></>,
  /* a ball over a ticket */
  lottery: <><path d="M5 22h30v4a3 3 0 0 0 0 6v4H5v-4a3 3 0 0 0 0-6v-4ZM12 29h16" /><circle className="own" cx="20" cy="11.500" r="7.500" /><path d="M18.300 10l2-1.700v7" /></>,
  /* a pack with its top torn off and a label in colour */
  'pack-ripping': <><path d="M9 12.500l3.700-2.500 3.600 3 3.700-3 3.700 3 3.600-3 3.700 2.500V36H9V12.500Z" /><path className="own" d="M9 19h22v9.500H9z" /><path d="M9.500 6.500 30 3.500" /></>,
  /* the table, its cloth in colour */
  poker: <><rect x="3" y="9" width="34" height="22" rx="11" /><rect className="own" x="8" y="14" width="24" height="12" rx="6" /><path d="M20 3.500v1M20 35.500v1M8 5.500l.6.900M32 5.500l-.6.900M8 34.500l.6-.9M32 34.500l-.6-.9" /></>,
  /* one ticket, two halves */
  split: <><path d="M4 10h15v20H4z" /><path className="own" d="M21 10h15v20H21z" /><path d="M8 16h7M8 21h5" /></>,
  /* the stamp on the desk */
  office: <><path className="own" d="M20 4a6.500 6.500 0 0 1 6.500 6.500c0 4-3.500 5.500-3.500 11h-6c0-5.500-3.500-7-3.500-11A6.500 6.500 0 0 1 20 4Z" /><path d="M8 21.500h24V29H8zM6 35h28" /></>,
  /* a question going in, an answer coming out */
  mcp: <><path d="M4 6h22v14H14l-5 5v-5H4V6Z" /><path className="own" d="M30 15h6v14h-4v5l-5-5H16v-4.500" /></>,
  /* four stages, the last one in colour */
  stages: <><path d="M4 28h7v7H4zM12.500 21h7v14h-7zM21 14h7v21h-7z" /><path className="own" d="M29.500 6h7v29h-7z" /></>,
  ask: <><circle cx="20" cy="20" r="16" /><path d="M15 15.500a5 5 0 1 1 7.500 4.300c-1.700 1-2.500 1.900-2.500 3.700" /><circle className="own" cx="20" cy="28.500" r="2.200" /></>,
}
export default function Icon({ id, className = 'h-10 w-10' }: { id: string; className?: string }) {
  return <svg viewBox="0 0 40 40" className={`icon shrink-0 ${className}`} fill="none" stroke="currentColor" strokeWidth="2" strokeLinejoin="round" strokeLinecap="round" aria-hidden="true">{ICONS[id]}</svg>
}
