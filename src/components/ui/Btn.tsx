import type { ReactNode } from 'react'
import { Link } from 'react-router-dom'
import clsx from 'clsx'

export function Arrow({ className = 'h-4 w-4' }: { className?: string }) {
  return (
    <svg viewBox="0 0 16 16" fill="none" aria-hidden="true" className={className}>
      <path d="M3 8h9.5M8.5 3.5 13 8l-4.5 4.5" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}

/**
 * Light-system button.
 *  primary  orange fill, ink label (white on this orange fails contrast)
 *  ink      solid ink, bone label
 *  line     ink outline
 *  light    bone fill, for dark bands
 */
export default function Btn({
  to, children, variant = 'primary', size = 'md', className, arrow = true,
}: {
  to: string; children: ReactNode; variant?: 'primary' | 'ink' | 'line' | 'light'; size?: 'md' | 'lg'; className?: string; arrow?: boolean
}) {
  const cls = clsx(
    'group inline-flex items-center justify-center gap-2 rounded-full font-medium tracking-[-0.01em] transition-[background-color,color,box-shadow,transform] duration-300 ease-out active:translate-y-px',
    size === 'md' ? 'h-11 px-5 text-[15px]' : 'h-[52px] px-6 text-[16px]',
    variant === 'primary' && 'bg-brand text-coal shadow-[0_1px_0_rgba(255,255,255,0.35)_inset,0_8px_20px_-10px_rgba(168,67,6,0.55)] hover:bg-brand-hover',
    variant === 'ink' && 'bg-coal text-bone hover:bg-[#2a201c]',
    variant === 'line' && 'text-coal shadow-[inset_0_0_0_1.5px_#16100e] hover:bg-coal hover:text-bone',
    variant === 'light' && 'bg-bone text-coal hover:bg-white',
    className,
  )
  const inner = (
    <>
      <span>{children}</span>
      {arrow && <Arrow className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-0.5" />}
    </>
  )
  if (/^(https?:|mailto:)/.test(to)) return <a href={to} className={cls}>{inner}</a>
  return <Link to={to} className={cls}>{inner}</Link>
}
