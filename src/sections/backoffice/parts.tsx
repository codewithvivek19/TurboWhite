import type { ReactNode } from 'react'
import clsx from 'clsx'
import { ChevronDown } from 'lucide-react'

export const usd = (n: number) => `$${Math.round(n).toLocaleString('en-US')}`
export const LINE = 'border-[var(--ln2)]'

/** One job: what you can see and set on the left, the decision right under it, and what it leads to on the right. */
export const Task = ({ title, sees, sets, about, children, view, label, result, actions }: { title: string; sees: string; sets: string; about?: ReactNode; children: ReactNode; view: ReactNode; label: string; result: ReactNode; actions: ReactNode }) => (
  <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,7fr)_minmax(0,5fr)]">
    <div className="flex flex-col p-5 pb-7 sm:p-7 lg:min-h-[540px] lg:p-8">
      <h3 className="sr-only">{title}</h3>
      <dl className="grid gap-x-8 gap-y-4 sm:grid-cols-2">
        {[['You see', sees], ['You set', sets]].map(([a, b]) => <div key={a}><dt className="text-[14px] text-[var(--c2)]">{a}</dt><dd className="mt-1 text-pretty text-[16px] leading-[1.4] tracking-[-0.01em]">{b}</dd></div>)}
      </dl>
      {about && <p className={clsx('mt-6 border-t pt-6 text-pretty text-[16px] leading-[1.42] tracking-[-0.012em] lg:text-[18px]', LINE)}>{about}</p>}
      <div className={clsx('space-y-6', about ? 'mt-6' : 'mt-7')}>{children}</div>
      <div className="mt-auto pt-6">
        <p className="min-h-[24px] text-pretty text-[16px] leading-[1.4] tracking-[-0.01em]" aria-live="polite">{result}</p>
        <div className="mt-4 flex flex-wrap gap-3">{actions}</div>
      </div>
    </div>
    <div className={clsx('flex flex-col border-t bg-[var(--s0)] p-5 sm:p-7 lg:border-l lg:border-t-0 lg:p-8', LINE)}>
      <p className="text-[14px] text-[var(--c2)]">{label}</p>
      <div className="flex flex-1 flex-col pt-4">{view}</div>
    </div>
  </div>
)
export const Lab = ({ children, v }: { children: ReactNode; v?: ReactNode }) => (
  <span className="flex items-baseline justify-between gap-3 text-[16px] font-medium text-[var(--c2)]">{children}{v !== undefined && <span className="text-[22px] font-semibold leading-none tracking-[-0.03em] tabular-nums text-[var(--c1)]">{v}</span>}</span>
)
export const B = ({ children, ghost, className, ...r }: { ghost?: boolean; 'data-b'?: string } & React.ButtonHTMLAttributes<HTMLButtonElement>) => (
  <button type="button" {...r} className={clsx('min-h-[46px] rounded-[12px] px-6 py-2 leading-tight text-[16px] font-semibold tracking-[-0.012em] transition-[background-color,filter] duration-150 focus-visible:!outline-bone disabled:opacity-45 flex-1 max-sm:px-3 max-[359px]:basis-full', ghost ? 'bg-[var(--s2)] shadow-[inset_0_0_0_1px_var(--ln2)] hover:bg-[var(--s3)]' : '[background:var(--fill)] text-[var(--on)] shadow-[inset_0_0_0_1px_rgba(255,255,255,.14)] hover:brightness-[1.08]', className)}>{children}</button>
)
export const field = 'mt-2 h-14 w-full rounded-[12px] border border-[rgba(255,238,224,.22)] bg-[#16100e] px-4 text-[16px] font-medium text-[var(--c1)] transition-colors hover:border-[rgba(255,238,224,.4)] focus-visible:!outline-bone'
export const Pick = ({ label, items, value, set }: { label: string; items: string[]; value: string; set: (v: string) => void }) => (
  <label className="block min-w-0"><Lab>{label}</Lab><span className="relative block"><select value={value} onChange={(e) => set(e.target.value)} className={clsx(field, 'appearance-none truncate !pr-11')}>{items.map((x) => <option key={x}>{x}</option>)}</select><ChevronDown className="pointer-events-none absolute right-4 top-[27px] h-5 w-5 text-[var(--c2)]" aria-hidden="true" /></span></label>
)
export const Slide = ({ label, v, ...r }: { label: string; v: ReactNode } & React.InputHTMLAttributes<HTMLInputElement>) => (
  <label className="block"><Lab v={v}>{label}</Lab><input type="range" {...r} className="slider mt-2 w-full focus-visible:!outline-bone" /></label>
)
export const Toggle = ({ on, set, t, d }: { on: boolean; set: () => void; t: string; d: string }) => (
  <button type="button" role="switch" aria-checked={on} onClick={set} className="flex min-h-[60px] w-full items-center justify-between gap-5 rounded-[12px] border border-[rgba(255,238,224,.22)] bg-[#16100e] px-4 py-3 text-left focus-visible:!outline-bone sm:px-5">
    <span><span className="block text-[16px] font-semibold leading-tight">{t}</span><span className="mt-1 block text-[14px] text-[var(--c2)]">{d}</span></span>
    <span className={clsx('relative h-8 w-14 shrink-0 rounded-full shadow-[inset_0_0_0_1px_rgba(255,255,255,.2)] transition-colors duration-150', on ? '[background:var(--fill)]' : 'bg-[var(--s4)]')}><span className={clsx('absolute left-1 top-1 h-6 w-6 rounded-full bg-white transition-transform duration-150', on && 'translate-x-6')} /></span>
  </button>
)
