import type { ReactNode } from 'react'
import clsx from 'clsx'

/** How every section opens: the title, then what it means straight underneath, so the eye takes one path down. */
export default function Head({ title, children, action, dark, className, as: H = 'h2' }: { title: ReactNode; children?: ReactNode; action?: ReactNode; dark?: boolean; className?: string; as?: 'h1' | 'h2' }) {
  return (
    <div className={clsx('max-w-[46rem]', className)}>
      <H className="t-section">{title}</H>
      {children && <p className={clsx('copy-lg mt-5 max-w-[36rem] lg:mt-6', dark && '!text-bone/80 [&_strong]:!text-bone')}>{children}</p>}
      {action && <div className="mt-7">{action}</div>}
    </div>
  )
}
