import type { ReactNode } from 'react'
import clsx from 'clsx'

/** How every section opens: a centred title with one plain line under it. */
export default function Head({ title, children, action, dark, wide, className }: { title: ReactNode; children?: ReactNode; action?: ReactNode; dark?: boolean; wide?: boolean; className?: string }) {
  return (
    <div className={clsx('mx-auto max-w-[46rem] text-center', className)}>
      <h2 className="t-section">{title}</h2>
      {children && <p className={clsx('copy-lg mx-auto mt-4 text-balance', wide ? 'max-w-[42rem]' : 'max-w-[36rem]', dark && '!text-bone/80 [&_strong]:!text-bone')}>{children}</p>}
      {action && <div className="mt-3">{action}</div>}
    </div>
  )
}
