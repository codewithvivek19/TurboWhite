import { useCallback, useEffect, useRef, useState, type FormEvent, type ReactNode } from 'react'
import { useLocation, useSearchParams } from 'react-router-dom'
import clsx from 'clsx'
import { Check, CircleAlert } from 'lucide-react'
import { ASKS, type Ask } from '../asks'
import { productBySlug, products } from '../products'
import { nameBrand, useBrand } from '../lib/brand'
import { useMeta } from '../lib/meta'
import { barHeight } from '../lib/smooth'
import Btn, { Arrow } from '../components/ui/Btn'

const NEXT = [['You send the form', 'Your answers go to Turbo.'], ['You get a reply', 'It comes to the email address you give.'], ['You see a demo', 'Bring your questions about licences, cost and timing.']]
const CHOICES = [...products.map((p) => ({ v: p.slug, t: p.name })), { v: 'not-sure', t: 'Not sure yet' }]
const LONG = 1500
type Key = 'brand' | 'name' | 'email' | 'products'
type Err = Partial<Record<Key, string>>
const ORDER: Key[] = ['brand', 'name', 'email', 'products']

/** A fresh form each time someone arrives, so “Book a demo” always means a form, even straight after sending one. */
export default function DemoPage() { return <Demo key={useLocation().key} /> }

function Demo() {
  const own = useBrand(), [query] = useSearchParams()
  /* a link from another page can bring its product and its question along */
  const [f, setF] = useState(() => {
    const ask = query.get('ask')
    const note = ask && Object.prototype.hasOwnProperty.call(ASKS, ask) ? ASKS[ask as Ask] : ''
    return { name: '', email: '', markets: '', note, site: '' }
  })
  const [picks, setPicks] = useState<string[]>(() => { const p = productBySlug(query.get('product') ?? ''); return p ? [p.slug] : [] })
  const [err, setErr] = useState<Err>({}), [tries, setTries] = useState(0)
  const [state, setState] = useState<'idle' | 'sending' | 'sent' | 'failed'>('idle'), [copied, setCopied] = useState<boolean>()
  const box = useRef<HTMLDivElement>(null), sum = useRef<HTMLDivElement>(null), fail = useRef<HTMLDivElement>(null)
  useMeta('Book a demo: Turbo White Label', 'Tell us which products and countries you have in mind and ask your questions about licences, cost and timing.')

  const clear = (k: string) => setErr((e) => { const n = { ...e }; delete n[k as Key]; return n })
  const set = (k: keyof typeof f) => (v: string) => { setF((x) => ({ ...x, [k]: v })); clear(k) }
  const bad = ORDER.filter((k) => err[k])
  /* after a failed check the list of problems takes the focus, and each line of it goes to its field */
  useEffect(() => { if (tries) sum.current?.focus() }, [tries])
  useEffect(() => { if (state === 'failed') fail.current?.focus() }, [state])
  /* the answer replaces a long form, so bring it into view and hand it the focus */
  const arrive = useCallback((h: HTMLHeadingElement | null) => {
    if (!h || !box.current) return
    h.focus({ preventScroll: true })
    window.scrollTo(0, box.current.getBoundingClientRect().top + window.scrollY - barHeight() - 24)
  }, [])

  const fresh = useRef(false)
  useEffect(() => { if (!fresh.current || state !== 'idle') return; fresh.current = false; document.getElementById('f-brand')?.focus({ preventScroll: true }); window.scrollTo(0, box.current!.getBoundingClientRect().top + window.scrollY - barHeight() - 24) }, [state])

  const chosen = CHOICES.filter((c) => picks.includes(c.v)).map((c) => c.t).join(', ')
  const rows = [['Brand', own.name.trim()], ['Products', chosen], ['Countries', f.markets.trim()], ['Question', f.note.trim()]].filter(([, v]) => v)
  const submit = async (e: FormEvent) => {
    e.preventDefault()
    if (state === 'sending') return
    const n: Err = {}, mail = f.email.trim()
    if (!own.name.trim()) n.brand = 'Enter a brand or company name'
    if (!f.name.trim()) n.name = 'Enter your name'
    if (!mail) n.email = 'Enter your email address'
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(mail)) n.email = 'Enter a full email address, like name@example.com'
    if (!picks.length) n.products = 'Choose a product, or “Not sure yet”'
    setErr(n)
    if (Object.keys(n).length) { setState('idle'); setTries((t) => t + 1); return }
    setState('sending'); setCopied(undefined)
    try {
      const r = await fetch('/api/demo', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ ...f, brand: own.name, products: picks }) })
      if (!r.ok) throw 0
      setState('sent')
    } catch { setState('failed') }
  }
  const copy = async () => {
    const text = ['Demo request for Turbo White Label', `Brand: ${own.name.trim()}`, `Name: ${f.name.trim()}`, `Email: ${f.email.trim()}`, `Products: ${chosen}`, `Countries: ${f.markets.trim() || 'not given'}`, `Question: ${f.note.trim() || 'none'}`].join('\n')
    try { await navigator.clipboard.writeText(text); setCopied(true) } catch { setCopied(false) }
  }
  const again = () => { setF({ name: f.name, email: f.email, markets: '', note: '', site: '' }); setPicks([]); setTries(0); setErr({}); setState('idle'); fresh.current = true }

  const steps = (
    <div>
      <h2 className="text-[18px] font-semibold tracking-[-0.02em]">What happens next</h2>
      <ol className="mt-4 border-t border-coal">
        {NEXT.map(([t, d], i) => <li key={t} className="flex gap-5 border-b border-coal/25 py-4"><span className="font-brand w-8 shrink-0 pt-0.5 text-[28px] leading-[.85]" aria-hidden="true">{i + 1}</span><span><span className="block text-[16px] font-semibold tracking-[-0.015em]">{t}</span><span className="text-[16px] text-[#453a34]">{d}</span></span></li>)}
      </ol>
    </div>
  )

  return (
    <section className="relative overflow-hidden">
      <div className="wrap relative grid grid-cols-[minmax(0,1fr)] gap-x-16 gap-y-8 pb-[164px] pt-[101px] lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:grid-rows-[auto_1fr] lg:pb-44 lg:pt-[136px]">
        <div>
          <h1 className="t-page">Book a demo</h1>
          <p className="copy-lg mt-5 max-w-[30rem]"><strong>For anyone starting a gaming brand or adding a product to one.</strong> An early idea is enough.</p>
        </div>

        <div ref={box} className="panel bg-[#fffdfa] shadow-[inset_0_0_0_1px_#cdbcae,0_30px_50px_-34px_rgba(60,24,6,.5)] lg:row-span-2">
          {state === 'sent' ? (
            <div className="p-6 sm:p-8">
              <Check className="h-10 w-10 text-[#0a7a4a]" strokeWidth={2.600} aria-hidden="true" />
              <h2 ref={arrive} tabIndex={-1} className="t-section mt-6">Your request has been sent</h2>
              <p className="copy-lg mt-4 max-w-[30rem] [overflow-wrap:anywhere]">Thanks, {f.name.trim().split(' ')[0]}. A reply will go to {f.email.trim()}.</p>
              <h3 className="mt-8 text-[18px] font-semibold tracking-[-0.02em]">What you sent</h3>
              <dl className="mt-3 border-b border-[#dccfc3] text-[16px]">{rows.map(([t, v]) => <div key={t} className="grid gap-x-6 border-t border-[#dccfc3] py-3 sm:grid-cols-[120px_minmax(0,1fr)]"><dt className="text-[#5a4e47]">{t}</dt><dd className="whitespace-pre-line font-medium [overflow-wrap:anywhere]">{v}</dd></div>)}</dl>
              <p className="copy mt-4">Wrong email address? Send the form again.</p>
              <div className="mt-7 flex flex-wrap items-center gap-x-7 gap-y-2"><Btn to="/" variant="ink" size="lg" className="max-sm:w-full">Back to home</Btn><button type="button" onClick={again} className="more">Send another</button></div>
            </div>
          ) : (
            <form onSubmit={submit} noValidate className="space-y-6 p-5 sm:p-8">
              {bad.length > 0 && tries > 0 && (
                <div ref={sum} tabIndex={-1} role="alert" className="rounded-[12px] border-2 border-[#a32107] bg-[#fff1ec] p-5">
                  <h2 className="text-[18px] font-semibold tracking-[-0.02em]">{bad.length === 1 ? 'There is 1 thing to fix' : `There are ${bad.length} things to fix`}</h2>
                  <ul className="mt-1">{bad.map((k) => <li key={k}><button type="button" onClick={() => { const el = document.getElementById(`f-${k}`); el?.scrollIntoView({ block: 'center' }); el?.focus({ preventScroll: true }) }} className="min-h-[44px] py-1 text-left text-[16px] font-medium leading-snug text-[#8c1c08] underline underline-offset-4">{err[k]}</button></li>)}</ul>
                </div>
              )}
              <Field k="brand" label="Brand or company name" need help="A working name is fine." value={own.name} set={(v) => { nameBrand(v); clear('brand') }} error={err.brand} auto="organization" max={40} />
              <div className="grid items-end gap-6 sm:grid-cols-2">
                <Field k="name" label="Your name" need value={f.name} set={set('name')} error={err.name} auto="name" />
                <Field k="email" label="Email address" need type="email" value={f.email} set={set('email')} error={err.email} auto="email" />
              </div>

              <fieldset className="min-w-0" aria-describedby={clsx('h-products', err.products && 'e-products')}>
                <legend className="w-full"><Label need>Which products interest you?</Label></legend>
                <p id="h-products" className="mt-0.5 text-[14px] text-[#5a4e47]">Choose one or more.</p>
                {err.products && <Bad id="e-products">{err.products}</Bad>}
                <div className="mt-2.5 grid gap-2.5 min-[400px]:grid-cols-2">
                  {CHOICES.map((c, i) => {
                    const on = picks.includes(c.v)
                    return (
                      <label key={c.v} className={clsx('relative flex min-h-[52px] cursor-pointer items-center gap-3 rounded-[12px] border px-3.5 py-2.5 text-[16px] font-medium leading-tight tracking-[-0.012em] transition-colors has-[:focus-visible]:outline has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-[#16100e]', on ? 'border-coal bg-coal text-bone' : clsx('bg-white hover:border-coal', err.products ? 'border-[#a32107]' : 'border-[#8d7a6c]'), i === 6 && 'min-[360px]:col-span-2')}>
                        <input id={i ? undefined : 'f-products'} type="checkbox" checked={on} onChange={() => { setPicks((x) => (on ? x.filter((s) => s !== c.v) : [...x, c.v])); clear('products') }} className="absolute inset-0 h-full w-full cursor-pointer opacity-0" />
                        <span aria-hidden="true" className={clsx('grid h-6 w-6 shrink-0 place-items-center rounded-[6px] border-2', on ? 'border-bone bg-bone text-coal' : 'border-[#8d7a6c]')}>{on && <Check className="h-4 w-4" strokeWidth={3.500} />}</span>{c.t}
                      </label>
                    )
                  })}
                </div>
              </fieldset>

              <Field k="markets" label="Countries or states" help="Where you’d like to open." value={f.markets} set={set('markets')} />
              <Field k="note" label="Your question" help="Ask about licences, cost, timing or anything else." value={f.note} set={set('note')} area max={LONG} />
              <label className="absolute left-[-9999px]" aria-hidden="true">Website<input tabIndex={-1} autoComplete="off" value={f.site} onChange={(e) => set('site')(e.target.value)} /></label>

              {state === 'failed' && (
                <div ref={fail} tabIndex={-1} role="alert" className="rounded-[12px] border-2 border-[#a32107] bg-[#fff1ec] p-5">
                  <h2 className="flex items-center gap-2.5 text-[18px] font-semibold tracking-[-0.02em]"><CircleAlert className="h-6 w-6 shrink-0 text-[#a32107]" aria-hidden="true" />Your request wasn’t sent</h2>
                  <p className="mt-1.5 text-[16px] leading-[1.45]">{navigator.onLine ? 'Everything you typed is still here. Try again, or copy what you wrote.' : 'You seem to be offline. Reconnect, then try again. Everything you typed is still here.'}</p>
                  <button type="button" onClick={copy} className="more mt-1">Copy what I wrote</button>
                  <p aria-live="polite" className="text-[16px] font-medium">{copied === undefined ? '' : copied ? 'Copied' : 'That didn’t copy. Select the text in the form instead.'}</p>
                </div>
              )}
              <div className="border-t border-[#dccfc3] pt-6">
                <p className="text-[16px] leading-[1.45] text-[#453a34]">We use these details to reply to you about the demo.</p>
                <button type="submit" aria-disabled={state === 'sending'} className="mt-4 flex min-h-[52px] w-full items-center justify-center gap-3 rounded-[12px] bg-brand px-6 text-[18px] font-semibold tracking-[-0.02em] text-coal transition-colors duration-150 hover:bg-[#ff8420] aria-disabled:cursor-wait aria-disabled:bg-[#efc193]"><span aria-live="polite">{state === 'sending' ? 'Sending…' : state === 'failed' ? 'Try again' : 'Send request'}</span>{state !== 'sending' && <Arrow className="h-5 w-5" />}</button>
              </div>
            </form>
          )}
        </div>

        <div className="max-w-[30rem] max-lg:mt-4">{steps}</div>
      </div>
    </section>
  )
}

const Bad = ({ children, id }: { children: ReactNode; id: string }) => <p id={id} className="mt-1.5 flex items-start gap-2 text-[16px] font-medium leading-snug text-[#a32107]"><CircleAlert className="mt-0.5 h-5 w-5 shrink-0" aria-hidden="true" /><span><span className="sr-only">Error: </span>{children}</span></p>
const Label = ({ children, need }: { children: ReactNode; need?: boolean }) => <span className="flex flex-wrap items-baseline justify-between gap-x-3 text-[16px] font-semibold tracking-[-0.012em]">{children}<span className="text-[14px] font-normal tracking-normal text-[#5a4e47]">{need ? 'Required' : 'Optional'}</span></span>
function Field({ k, label, help, need, value, set, error, type = 'text', auto, area, max = 160 }: { k: string; label: string; help?: string; need?: boolean; value: string; set: (v: string) => void; error?: string; type?: string; auto?: string; area?: boolean; max?: number }) {
  const left = max - value.length
  const props = {
    id: `f-${k}`, value, maxLength: max, autoComplete: auto, 'aria-required': need, 'aria-invalid': !!error, 'aria-describedby': clsx(help && `h-${k}`, error && `e-${k}`) || undefined, onChange: (e: { target: { value: string } }) => set(e.target.value),
    className: clsx('mt-2 block w-full rounded-[12px] border bg-white px-4 text-[16px] text-coal transition-colors focus-visible:!outline-[#16100e]', error ? 'border-2 border-[#a32107]' : 'border-[#8d7a6c] hover:border-coal', area ? 'min-h-[132px] resize-y py-3 leading-[1.45]' : 'h-[52px]'),
  }
  return (
    <div className="min-w-0">
      <label htmlFor={`f-${k}`}><Label need={need}>{label}</Label></label>
      {help && <p id={`h-${k}`} className="mt-0.5 text-[14px] text-[#5a4e47]">{help}</p>}
      {area ? <textarea {...props} rows={4} /> : <input {...props} type={type} />}
      {area && left <= 200 && <p className="mt-1.5 text-[14px] text-[#5a4e47]" aria-live="polite">{left} characters left</p>}
      {error && <Bad id={`e-${k}`}>{error}</Bad>}
    </div>
  )
}
