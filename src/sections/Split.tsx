import { useEffect, useRef, useState } from 'react'
import { AnimatePresence, motion, useInView, useReducedMotion, useScroll, useSpring, useTransform } from 'motion/react'
import clsx from 'clsx'
import { BadgeCheck, CreditCard, Gamepad2, Gauge, LayoutDashboard, MonitorSmartphone, Scale, Sparkle, Stamp, Users, type LucideIcon } from 'lucide-react'
import { BRANDS, BrandMark, Wordmark } from '../components/demo/kit'
import Join from '../components/brand/Join'
import { readable, useBrand } from '../lib/brand'

type Half = { i: LucideIcon; t: string; d: string }
/** Who does what. Each thing Turbo supplies locks into one thing the operator brings. */
const PAIRS: { a: Half; b: Half; r: string }[] = [
  { a: { i: MonitorSmartphone, t: 'The player site', d: 'Web and mobile, on your domain' }, b: { i: Sparkle, t: 'The brand', d: 'Name, look and voice' }, r: 'Players only ever see your name.' },
  { a: { i: Gamepad2, t: 'Games, odds and markets', d: 'Studios and data feeds, one integration' }, b: { i: Gauge, t: 'The house rules', d: 'Margins, limits and bonuses' }, r: 'Every game runs to your numbers.' },
  { a: { i: CreditCard, t: 'Wallet and payments', d: 'Cards, ACH, open banking, stablecoins' }, b: { i: Users, t: 'The players', d: 'Marketing, community, partnerships' }, r: 'The players you bring pay in, play and cash out in one place.' },
  { a: { i: BadgeCheck, t: 'Identity and risk tools', d: 'KYC, AML screening, fraud queues' }, b: { i: Scale, t: 'The licence position', d: 'We map what each market needs with you' }, r: 'Checks and limits match each market you open in.' },
  { a: { i: LayoutDashboard, t: 'The back office', d: 'Players, campaigns, approvals, reports' }, b: { i: Stamp, t: 'The final say', d: 'Your team signs off every launch' }, r: 'Nothing goes live until your team approves it.' },
]

export default function Split() {
  const [on, setOn] = useState(0)
  const [hold, setHold] = useState(false)
  const ref = useRef<HTMLDivElement>(null)
  const seen = useInView(ref, { amount: 0.35 })
  const calm = useReducedMotion()
  const own = useBrand()
  const [k, setK] = useState(1)
  useEffect(() => {
    if (!seen || hold || calm) return
    const id = setInterval(() => { setOn((n) => (n + 1) % PAIRS.length); setK((n) => (n % 4) + 1) }, 3000)
    return () => clearInterval(id)
  }, [seen, hold, calm])
  const brand = own.name ? own : BRANDS[k]
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start 0.95', 'start 0.28'] })
  const p = useSpring(scrollYProgress, { stiffness: 120, damping: 24 })
  const l = useTransform(p, [0, 1], calm ? [0, 0] : [-120, 0]), r = useTransform(p, [0, 1], calm ? [0, 0] : [120, 0])
  const lr = useTransform(p, [0, 1], calm ? [0, 0] : [-4, 0]), rr = useTransform(p, [0, 1], calm ? [0, 0] : [4, 0])
  const pin = useTransform(p, [0.82, 1], calm ? [1, 1] : [0, 1])

  const half = (h: Half, dark: boolean, act: boolean) => (
    <span className={clsx('flex w-full items-center gap-4 transition-opacity duration-500', act ? 'opacity-100' : 'opacity-[.72]')}>
      <span className={clsx('grid h-10 w-10 shrink-0 place-items-center transition-colors duration-500', act ? (dark ? 'text-[#ff8a2b]' : 'text-[#c4420a]') : dark ? 'text-bone' : 'text-coal')}><h.i className="h-8 w-8" strokeWidth={1.500} /></span>
      <span><span className="block text-[19px] font-bold leading-tight tracking-[-0.025em]">{h.t}</span><span className={clsx('mt-0.5 block text-[16px] leading-snug', dark ? 'text-bone/80' : 'text-[#51453e]')}>{h.d}</span></span>
    </span>
  )

  return (
    <section id="included" className="scroll-mt-20 overflow-hidden">
      <div className="wrap">
        <h2 className="t-section max-w-[17ch]">You run the brand. We run the software.</h2>

        <div ref={ref} className="relative mt-12 lg:mt-16" onPointerLeave={() => setHold(false)}>
          <div className="grid gap-3 lg:grid-cols-2 lg:gap-0">
            <motion.div style={{ x: l, rotate: lr }} className="relative origin-bottom-right overflow-hidden rounded-[6px] bg-night text-bone max-lg:!transform-none lg:rounded-r-none">
              <div className="flex h-44 items-end bg-[linear-gradient(180deg,transparent_30%,rgba(22,16,14,.75)),url(/brand/shell-wide.webp)] bg-cover bg-[50%_30%] p-6 sm:p-9 lg:h-60"><h3 className="font-brand text-[clamp(2.100rem,3.900vw,3.500rem)] leading-[.92]">Turbo<br />provides</h3></div>
              <ul className="hidden px-9 py-5 lg:block">{PAIRS.map((x, n) => <li key={x.a.t} className="flex h-[92px] items-center border-white/15 pr-12 [&:not(:first-child)]:border-t">{half(x.a, true, on === n)}</li>)}</ul>
            </motion.div>
            <motion.div style={{ x: r, rotate: rr }} className="relative origin-bottom-left overflow-hidden rounded-[6px] bg-[#e6dacf] max-lg:!transform-none lg:rounded-l-none">
              <div className="relative flex h-44 items-end justify-between gap-4 overflow-hidden p-6 transition-colors duration-700 sm:p-9 lg:h-60 lg:pl-14" style={{ background: `linear-gradient(120deg, #fff 40%, color-mix(in oklab, ${brand.acc} 26%, white))` }}>
                <h3 className="font-brand text-[clamp(2.100rem,3.900vw,3.500rem)] leading-[.92]">You<br />bring</h3>
                <AnimatePresence mode="popLayout" initial={false}>
                  <motion.span key={brand.name + brand.mark} initial={calm ? false : { y: 90, opacity: 0, rotate: 6 }} animate={{ y: 0, opacity: 1, rotate: 0 }} exit={{ y: -90, opacity: 0, rotate: -6 }} transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }} className="flex min-w-0 flex-col items-end gap-3">
                    <BrandMark brand={brand} ink={readable(brand.acc, false)} className="h-14 w-14 lg:h-[84px] lg:w-[84px]" /><Wordmark brand={brand} px={24} className="max-w-[9ch] sm:max-w-none" />
                  </motion.span>
                </AnimatePresence>
              </div>
              <ul className="hidden px-9 py-5 pl-14 lg:block">{PAIRS.map((x, n) => <li key={x.b.t} className="flex h-[92px] items-center border-[#cbb9aa] [&:not(:first-child)]:border-t">{half(x.b, false, on === n)}</li>)}</ul>
            </motion.div>
          </div>

          {/* the seam: five joins that click the halves together */}
          <motion.div style={{ scale: pin, opacity: pin }} className="pointer-events-none absolute inset-x-0 top-60 hidden py-5 lg:block" aria-hidden="true">
            {PAIRS.map((x, n) => (
              <span key={x.r} className="relative flex h-[92px] items-center justify-center">
                <span className={clsx('absolute inset-x-5 inset-y-1.5 rounded-[3px] transition-[box-shadow,transform] duration-500', on === n ? 'scale-100 shadow-[inset_0_0_0_2px_#f07004]' : 'scale-[.97] shadow-[inset_0_0_0_2px_transparent]')} />
                <Join on={on === n} className="relative h-[54px] w-[54px]" />
              </span>
            ))}
          </motion.div>
          <div className="absolute inset-x-0 top-60 hidden py-5 lg:block">{PAIRS.map((x, n) => <button key={x.r} type="button" aria-pressed={on === n} aria-label={`${x.a.t} with ${x.b.t}: ${x.r}`} onPointerEnter={() => { setHold(true); setOn(n) }} onFocus={() => { setHold(true); setOn(n) }} onClick={() => setOn(n)} className="block h-[92px] w-full" />)}</div>

          {/* phones: each pair as one locked card */}
          <ul className="mt-3 space-y-3 lg:hidden">
            {PAIRS.map((x) => (
              <li key={x.r} className="relative overflow-hidden rounded-[6px]">
                <div className="bg-night p-5 pb-9 text-bone">{half(x.a, true, true)}</div>
                <span className="absolute left-1/2 z-10 -translate-x-1/2 -translate-y-1/2"><Join on flip className="h-12 w-12" /></span>
                <div className="bg-[#e6dacf] p-5 pt-9">{half(x.b, false, true)}</div>
              </li>
            ))}
          </ul>
        </div>

        <div className="relative mt-4 hidden min-h-[92px] items-center overflow-hidden rounded-[6px] bg-brand px-9 lg:flex" aria-live="off">
          <AnimatePresence mode="wait" initial={false}>
            <motion.p key={on} initial={calm ? false : { y: 26, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: -26, opacity: 0 }} transition={{ duration: 0.28 }} className="text-[clamp(1.400rem,2.100vw,1.850rem)] font-bold leading-tight tracking-[-0.035em] text-coal">{PAIRS[on].r}</motion.p>
          </AnimatePresence>
        </div>
      </div>
    </section>
  )
}
