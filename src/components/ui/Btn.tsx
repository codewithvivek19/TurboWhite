import type { CSSProperties, ReactNode } from 'react'
import { Link } from 'react-router-dom'
import clsx from 'clsx'

export function Arrow({ className = 'h-4 w-4' }: { className?: string }) {
  return (
    <svg viewBox="0 0 16 16" fill="none" aria-hidden="true" className={className}>
      <path d="M2 8h11M8.500 3 13.500 8l-5 5" stroke="currentColor" strokeWidth="1.9" strokeLinejoin="miter" />
    </svg>
  )
}

/** Turbo button: the 45° shoulder of the U. Amber takes ink text, never white. */
const TONE = {
  primary: { bg: '#f07004', h: '#ff8420', cls: 'text-coal' },
  ink: { bg: '#16100e', h: '#33251f', cls: 'text-bone' },
  line: { bg: '#e6dacf', h: '#dccdbf', cls: 'text-coal' },
  light: { bg: '#f6f0eb', h: '#ffffff', cls: 'text-coal' },
  ghost: { bg: 'rgba(246,240,235,.14)', h: 'rgba(246,240,235,.24)', cls: 'text-bone' },
} as const

export default function Btn({ to, children, variant = 'primary', size = 'md', className, arrow = true, onClick }: {
  /** where it goes, or leave it out and say what it does */ to?: string; onClick?: () => void; children: ReactNode; variant?: keyof typeof TONE; size?: 'md' | 'lg'; className?: string; arrow?: boolean
}) {
  const t = TONE[variant]
  const cls = clsx('cutbtn', size === 'md' && 'sm', t.cls, className)
  const style = { '--bg': t.bg, '--bg-h': t.h } as CSSProperties
  const inner = <><span>{children}</span>{arrow && <Arrow />}</>
  if (!to) return <button type="button" onClick={onClick} className={cls} style={style}>{inner}</button>
  if (/^(https?:|mailto:|#)/.test(to)) return <a href={to} className={cls} style={style}>{inner}</a>
  return <Link to={to} className={cls} style={style}>{inner}</Link>
}
