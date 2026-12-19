import { useCallback, useEffect, useRef, useState, type FormEvent, type ReactNode } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import clsx from 'clsx'
import { Check } from 'lucide-react'
import { products } from '../products'
import { nameBrand, readable, useBrand } from '../lib/brand'
import { lit } from '../lib/lit'
import { getLenis } from '../lib/smooth'
import { BrandMark } from '../components/demo/kit'
import Blend from '../components/brand/Blend'
import DotField from '../components/brand/DotField'
import Glyph from '../components/brand/Glyph'
import ShellCanvas from '../components/brand/ShellCanvas'
import Btn, { Arrow } from '../components/ui/Btn'

const NEXT = [['We read it', 'A person, not a sequence of emails.'], ['We show you', 'The platform, with the products you picked.'], ['You get a plan', 'What launch would take in your markets.']]
type Err = Partial<Record<'name' | 'email' | 'brand' | 'products', string>>

export default function DemoPage() {
  const own = useBrand()
  const [f, setF] = useState({ name: '', email: '', markets: '', note: '', site: '' })
  const [picks, setPicks] = useState<string[]>([])
  const [err, setErr] = useState<Err>({})
  const [state, setState] = useState<'idle' | 'sending' | 'sent' | 'failed'>('idle')
  const form = useRef<HTMLFormElement>(null), box = useRef<HTMLDivElement>(null)
  useEffect(() => { document.title = 'Book a demo · Turbo White Label' }, [])
  const set = (k: keyof typeof f) => (v: string) => { setF((x) => ({ ...x, [k]: v })); setErr((e) => ({ ...e, [k]: undefined })) }

  /* the answer replaces a long form, so bring it into view and hand it the focus */
  const arrive = useCallback((h: HTMLHeadingElement | null) => {
    if (!h || !box.current) return
    h.focus({ preventScroll: true })
    const y = box.current.getBoundingClientRect().top + window.scrollY - 110, l = getLenis()
    if (l) l.scrollTo(y); else window.scrollTo(0, y)
  }, [])

  const submit = async (e: FormEvent) => {
    e.preventDefault()
    const bad: Err = {}
    if (!f.name.trim()) bad.name = 'Add your name.'
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(f.email.trim())) bad.email = f.email ? 'Check this address. It needs an @ and a domain.' : 'Add your work email.'
    if (!own.name.trim()) bad.brand = 'Add your brand or company name.'
    if (!picks.length) bad.products = 'Pick at least one product.'
    setErr(bad)
    const first = Object.keys(bad)[0]
    if (first) { (form.current?.querySelector(`[data-f="${first}"]`) as HTMLElement | null)?.focus(); return }
    setState('sending')
    try {
      const r = await fetch('/api/demo', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ ...f, brand: own.name, products: picks }) })
      if (!r.ok) throw 0
      setState('sent')
    } catch { setState('failed') }
  }

  return (
    <section className="relative overflow-hidden">
      <ShellCanvas className="absolute inset-0 h-full w-full max-lg:[mask-image:linear-gradient(180deg,transparent_40%,#000_52%)]" wide={{ center: [0.1, -0.12], scale: 0.9, fade: [-0.35, -1, 0.86], light: [0.3, 0.8] }} narrow={{ center: [0.9, 0.04], scale: 0.5, fade: [0, -1, 0.5], light: [0.3, 0.8] }} />
      <div className="wrap relative grid gap-12 pb-24 pt-[120px] lg:grid-cols-[minmax(0,.9fr)_minmax(0,1.1fr)] lg:gap-16 lg:pb-32 lg:pt-[150px]">
        <div>
          <h1 className="t-hero max-w-none">See it with your name on it.</h1>
          <p className="copy-lg mt-6 max-w-[30rem]"><strong>Tell us what you want to run and where.</strong> We’ll set up a walk through the platform around it.</p>
          <ol className="mt-10 max-w-[30rem] border-t border-coal lg:bg-bone">
            {NEXT.map(([t, d], i) => <li key={t} className="flex gap-5 border-b border-coal/25 px-1 py-4"><span className="font-brand w-8 shrink-0 text-[34px] leading-[.85] text-[#d94f0a]" aria-hidden="true">{i + 1}</span><span><span className="block text-[19px] font-bold tracking-[-0.025em]">{t}</span><span className="text-[17px] text-[#453a34]">{d}</span></span></li>)}
          </ol>
        </div>

        <div ref={box} className="drop-shadow-[0_30px_40px_rgba(90,40,10,.22)]"><div className="cutbox bg-coal p-px"><div className="cutbox bg-[#fffdfa]">
          <AnimatePresence mode="wait" initial={false}>
            {state === 'sent' ? (
              <motion.div key="sent" initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="relative isolate flex min-h-[620px] flex-col justify-between overflow-hidden p-8 sm:p-12">
                <DotField color={own.acc} from="bottom" beat="sent" className="absolute inset-0 -z-10 h-full w-full" />
                <div><BrandMark brand={own} ink={readable(own.acc, false)} className="h-20 w-20" />
                  <h2 ref={arrive} tabIndex={-1} className="t-section mt-8 !outline-none">We’ve got it, {f.name.trim().split(' ')[0]}.</h2>
                  <p className="copy-lg mt-5 max-w-[26rem]">Your request for {own.name} is with the team. We’ll reply to {f.email}.</p></div>
                <Btn to="/" variant="ink" size="lg" className="mt-10 self-start">Back to home</Btn>
              </motion.div>
            ) : (
              <motion.form key="form" ref={form} exit={{ opacity: 0 }} onSubmit={submit} noValidate>
                <div className="relative isolate overflow-hidden border-b border-[#d6c7b9]">
                  <Blend acc={own.acc} shape="right" clear={own.name.length > 10 ? 0.86 : 0.64} className="absolute inset-0 -z-10 h-full w-full" />
                  <label className="flex min-h-[112px] cursor-text items-center gap-4 px-6 pl-8 sm:px-8 sm:pl-10">
                    <BrandMark brand={{ ...own, name: own.name || 'Y' }} ink={readable(own.acc, false)} className="h-11 w-11" />
                    <span className="min-w-0 flex-1"><span className="block text-[15.500px] font-semibold text-[#51453e]">Brand or company</span>
                      <input data-f="brand" value={own.name} maxLength={40} autoComplete="organization" aria-invalid={!!err.brand} aria-describedby={err.brand ? 'e-brand' : undefined} onChange={(e) => { nameBrand(e.target.value); setErr((x) => ({ ...x, brand: undefined })) }} placeholder="Your brand" className="relative h-11 w-full bg-transparent text-[clamp(1.500rem,3vw,2rem)] font-bold tracking-[-0.04em] !outline-none placeholder:text-[#8d7d72]" /></span>
                  </label>
                  {err.brand && <Bad id="e-brand" className="px-8 pb-4 sm:px-10">{err.brand}</Bad>}
                </div>

                <div className="grid sm:grid-cols-2">
                  <Field k="name" label="Your name" value={f.name} set={set('name')} error={err.name} auto="name" className="border-b sm:border-r" />
                  <Field k="email" label="Work email" type="email" value={f.email} set={set('email')} error={err.email} auto="email" className="border-b" />
                </div>

                <fieldset className="border-b border-[#d6c7b9]">
                  <legend className="float-left w-full px-6 pb-3 pt-5 text-[15.500px] font-semibold text-[#51453e] sm:px-8">What do you want to launch?</legend>
                  <div className="clear-both grid grid-cols-2 border-t border-[#d6c7b9] sm:grid-cols-3">
                    {products.map((p, i) => {
                      const on = picks.includes(p.slug)
                      return (
                        <button key={p.slug} data-f={i ? undefined : 'products'} type="button" role="checkbox" aria-checked={on} onClick={() => { setPicks((x) => (on ? x.filter((s) => s !== p.slug) : [...x, p.slug])); setErr((x) => ({ ...x, products: undefined })) }} {...lit}
                          className={clsx('lit group relative flex min-h-[116px] flex-col items-start justify-between gap-3 border-[#d6c7b9] p-4 text-left transition-colors duration-300 sm:p-5', i % 2 && 'max-sm:border-l', i % 3 && 'sm:border-l', i > 1 && 'max-sm:border-t', i > 2 && 'sm:border-t', on && 'bg-coal text-bone')}>
                          <Glyph small slug={p.slug} tone={on ? '#ff8a2b' : '#f07004'} className="h-11 w-11" /><span className="text-[16.500px] font-semibold leading-tight tracking-[-0.025em]">{p.name}</span>
                          {on && <Check className="absolute right-3.5 top-3.5 h-5 w-5 text-[#ff9a3c]" strokeWidth={3.500} />}
                        </button>
                      )
                    })}
                  </div>
                  {err.products && <Bad className="border-t border-[#d6c7b9] px-6 py-3 sm:px-8">{err.products}</Bad>}
                </fieldset>

                <Field k="markets" label="Where do you want to launch?" hint="Countries or states, if you know" value={f.markets} set={set('markets')} className="border-b" />
                <Field k="note" label="Anything we should know?" hint="Optional" value={f.note} set={set('note')} area className="border-b" />
                <label className="absolute left-[-9999px]" aria-hidden="true">Website<input tabIndex={-1} autoComplete="off" value={f.site} onChange={(e) => set('site')(e.target.value)} /></label>

                {state === 'failed' && <p role="alert" className="border-b border-[#d6c7b9] bg-[#fde4dd] px-6 py-4 text-[16.500px] font-medium text-[#8c1c08] sm:px-8">That didn’t send. Everything you typed is still here, so please try again in a moment.</p>}
                <button type="submit" disabled={state === 'sending'} className="group flex min-h-[84px] w-full items-center justify-between bg-brand px-6 text-left font-brand text-[clamp(1.400rem,3vw,1.900rem)] text-coal transition-colors duration-300 hover:bg-coal hover:text-bone disabled:opacity-70 sm:px-8">{state === 'sending' ? 'Sending' : 'Request the demo'} <Arrow className={clsx('h-7 w-7 transition-transform duration-300 group-hover:translate-x-1.5', state === 'sending' && 'animate-pulse')} /></button>
              </motion.form>
            )}
          </AnimatePresence>
        </div></div></div>
      </div>
    </section>
  )
}

const Bad = ({ children, id, className }: { children: ReactNode; id?: string; className?: string }) => <p id={id} role="alert" className={clsx('text-[15.500px] font-semibold text-[#a32107]', className)}>{children}</p>
function Field({ k, label, hint, value, set, error, type = 'text', auto, area, className }: { k: string; label: string; hint?: string; value: string; set: (v: string) => void; error?: string; type?: string; auto?: string; area?: boolean; className?: string }) {
  const props = { id: `f-${k}`, 'data-f': k, value, autoComplete: auto, 'aria-invalid': !!error, 'aria-describedby': error ? `e-${k}` : undefined, onChange: (e: { target: { value: string } }) => set(e.target.value), className: 'mt-1 block w-full bg-transparent text-[19px] font-semibold tracking-[-0.02em] text-coal caret-brand !outline-none placeholder:font-normal placeholder:text-[#75675e]', placeholder: hint }
  return (
    <div className={clsx('relative min-w-0 border-[#d6c7b9] px-6 py-4 transition-colors after:absolute after:inset-x-0 after:bottom-[-1px] after:h-[3px] after:origin-left after:scale-x-0 after:bg-brand after:transition-transform after:duration-300 focus-within:bg-white focus-within:after:scale-x-100 sm:px-8', className)}>
      <label htmlFor={`f-${k}`} className="block text-[15.500px] font-semibold text-[#51453e]">{label}</label>
      {area ? <textarea {...props} rows={3} maxLength={1500} className={`${props.className} resize-none py-1.5 leading-[1.4]`} /> : <input {...props} type={type} maxLength={160} className={`${props.className} h-10`} />}
      {error && <Bad id={`e-${k}`}>{error}</Bad>}
    </div>
  )
}
