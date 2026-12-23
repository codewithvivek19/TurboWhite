import { createContext, useContext, type ReactNode } from 'react'
import clsx from 'clsx'
import { ChevronDown } from 'lucide-react'

/** Everything anyone does in the back office lands in one record. */
export const Log = createContext<(what: string) => void>(() => {})
export const useLog = () => useContext(Log)

export const usd = (n: number) => `$${Math.round(n).toLocaleString('en-US')}`
export const LINE = 'border-[var(--ln2)]'

export const Face = ({ n, c, className = 'h-8 w-8 text-[12px]' }: { n: string; c: string; className?: string }) => (
  <span className={clsx('grid shrink-0 place-items-center rounded-full font-semibold text-white', className)} style={{ background: c }} aria-hidden="true">{n}</span>
)
const TONE = { wait: ['#ffbf7a', '#f39a2e'], ok: ['#6fdcae', '#16a36a'], no: ['#ff9a8a', '#dc3b2c'] }
/** State as a word with a mark beside it: never colour alone. */
export const State = ({ children, tone = 'wait' }: { children: ReactNode; tone?: keyof typeof TONE }) => (
  <span className="inline-flex items-center gap-2 whitespace-nowrap text-[15.500px] font-semibold" style={{ color: TONE[tone][0] }}><span className={clsx('h-2 w-2', tone === 'ok' ? 'rounded-full' : tone === 'no' ? 'rotate-45' : '')} style={{ background: TONE[tone][1] }} />{children}</span>
)
export const Title = ({ t, state, children }: { t: string; state?: ReactNode; children?: ReactNode }) => (
  <div className={clsx('flex min-h-[84px] flex-wrap items-center gap-x-4 gap-y-3 border-b px-4 py-5 sm:px-7', LINE)}>
    <h3 className="text-[26px] font-semibold leading-tight tracking-[-0.035em]">{t}</h3>{state}<span className="flex gap-2 max-sm:w-full sm:ml-auto">{children}</span>
  </div>
)
export const Pane = ({ children, className }: { children: ReactNode; className?: string }) => <div className={clsx('min-w-0 p-4 sm:p-7', className)}>{children}</div>
export const Lab = ({ children, v }: { children: ReactNode; v?: ReactNode }) => (
  <span className="flex items-baseline justify-between gap-3 text-[15.500px] font-medium text-[var(--c2)]">{children}{v !== undefined && <span className="text-[16px] font-bold tabular-nums text-[var(--c1)]">{v}</span>}</span>
)
export const B = ({ children, ghost, className, ...r }: { ghost?: boolean } & React.ButtonHTMLAttributes<HTMLButtonElement>) => (
  <button type="button" {...r} className={clsx('h-11 whitespace-nowrap rounded-[8px] px-4 text-[15px] font-semibold transition-[background-color,transform,filter] duration-200 active:scale-[.98] disabled:opacity-45 max-sm:flex-1', ghost ? 'bg-[var(--s2)] hover:bg-[var(--s3)]' : '[background:var(--fill)] text-[var(--on)] shadow-[inset_0_0_0_1px_rgba(255,255,255,.14)] hover:brightness-[1.06]', className)}>{children}</button>
)
export const field = 'mt-1.5 h-11 w-full rounded-[8px] border border-[var(--ln2)] bg-[var(--s0)] px-3 text-[15.500px] font-medium text-[var(--c1)] transition-colors hover:border-[var(--s4)]'
export const Pick = ({ label, items }: { label: string; items: string[] }) => (
  <label className="block"><Lab>{label}</Lab><span className="relative block"><select className={clsx(field, 'appearance-none truncate !pr-9')}>{items.map((x) => <option key={x}>{x}</option>)}</select><ChevronDown className="pointer-events-none absolute right-3 top-[19px] h-4 w-4 text-[var(--c2)]" /></span></label>
)
/** A slider that reports once when it is let go, so the record holds decisions and not every step on the way. */
export const Slide = ({ label, v, done, ...r }: { label: string; v: ReactNode; done?: (n: number) => void } & React.InputHTMLAttributes<HTMLInputElement>) => {
  const say = (e: { currentTarget: HTMLInputElement }) => done?.(+e.currentTarget.value)
  return <label className="block"><Lab v={v}>{label}</Lab><input type="range" {...r} onPointerUp={say} onKeyUp={say} className="slider mt-1 w-full" /></label>
}
export const Toggle = ({ on, set, t, d }: { on: boolean; set: () => void; t: string; d: string }) => (
  <button type="button" role="switch" aria-checked={on} onClick={set} className="flex w-full items-center justify-between gap-4 py-4 text-left">
    <span><span className="block text-[15.500px] font-semibold leading-tight">{t}</span><span className="mt-0.5 block text-[15.500px] text-[var(--c2)]">{d}</span></span>
    <span className={clsx('relative h-[28px] w-[48px] shrink-0 rounded-full shadow-[inset_0_0_0_1px_rgba(255,255,255,.1)] transition-colors duration-300', on ? '[background:var(--fill)]' : 'bg-[var(--s4)]')}><span className={clsx('absolute left-[3px] top-[3px] h-[22px] w-[22px] rounded-full bg-white shadow-[0_2px_4px_rgba(40,20,0,.3)] transition-transform duration-300', on && 'translate-x-5')} /></span>
  </button>
)

/** A row of figures, each with its last twelve readings behind it. */
export type Stat = [string, string, number[]?]
export function Stats({ items }: { items: Stat[] }) {
  return (
    <dl className={clsx('grid grid-cols-2 border-b sm:grid-cols-4', LINE)}>
      {items.map(([t, v, s], i) => (
        <div key={t} className={clsx('relative overflow-hidden px-4 py-5 sm:px-7', LINE, i % 2 && 'border-l', i === 2 && 'sm:border-l', i > 1 && 'max-sm:border-t')}>
          <dt className="text-[15px] font-medium leading-tight text-[var(--c2)]">{t}</dt>
          <dd className="mt-2 text-[25px] font-semibold leading-none tracking-[-0.04em] tabular-nums">{v}</dd>
          {s && v.length < 7 && <span className="absolute bottom-5 right-5 hidden h-6 items-end gap-[2px] xl:flex" aria-hidden="true">{s.map((h, k) => <span key={k} className="w-[3px]" style={{ height: `${h * 100}%`, background: k === s.length - 1 ? 'var(--at)' : 'var(--s4)' }} />)}</span>}
        </div>
      ))}
    </dl>
  )
}
