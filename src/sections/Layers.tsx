import { useEffect, useRef, useState, type ReactNode } from 'react'
import { useInView, useReducedMotion } from 'motion/react'
import clsx from 'clsx'
import DotField from '../components/brand/DotField'

/* each part is drawn the way the product icons are: one solid shape, one in the shell's dots */
const ICON: Record<string, { solid: ReactNode; dots: ReactNode }> = {
  brand: { solid: <path d="M5 3h8v58H5zM17 5h20v18H17z" />, dots: <path d="M39 5h21l-9 18H39zM17 25h34l9 18H17z" /> },
  products: { solid: <path d="M11 4h18v25H4V11zM35 35h25v18l-7 7H35z" />, dots: <path d="M35 4h25v25H35zM4 35h25v25H4z" /> },
  account: { solid: <circle cx="32" cy="17" r="14" />, dots: <path d="M4 61V47l11-11h34l11 11v14z" /> },
  pay: { solid: <path d="M3 18h58v10H3zM10 41h15v7H10z" />, dots: <path d="M10 8h44l7 7v34l-7 7H10l-7-7V15z" /> },
  checks: { solid: <path d="M31 3v58C16 55 6 46 6 31V13z" />, dots: <path d="m33 3 25 10v18c0 15-10 24-25 30z" /> },
  ledger: { solid: <path d="M4 5h10v10H4zM4 27h10v10H4zM4 49h10v10H4zM20 27h40v10H20z" />, dots: <path d="M20 5h40v10H20zM20 49h40v10H20z" /> },
}
const Part = ({ k, at = 'w', className }: { k: string; at?: string; className: string }) => (
  <svg viewBox="0 0 64 64" fill="currentColor" aria-hidden="true" className={clsx('shrink-0', className)}>
    <defs><pattern id={`pt-${at}-${k}`} width="4" height="4" patternUnits="userSpaceOnUse"><rect x=".5" y=".5" width="2.900" height="2.900" fill="currentColor" /></pattern></defs>
    <g fill={`url(#pt-${at}-${k})`}>{ICON[k].dots}</g>{ICON[k].solid}
  </svg>
)

/** The platform cut open, outside to inside, in the shell's own run of colour. */
const L = [
  { k: 'brand', t: 'Your brand', d: 'The only layer players see.', c: '#ffdfb0', dot: '#f58a1f', ink: '#16100e', has: ['Site and app', 'Domain', 'Emails', 'Receipts'] },
  { k: 'products', t: 'Products', d: 'Switch on one or all six. They share everything further in.', c: '#ffac45', dot: '#e2470f', ink: '#16100e', has: ['Casino', 'Sportsbook', 'Markets', 'Poker', 'Lottery', 'Packs'] },
  { k: 'account', t: 'Player account', d: 'One verified identity and one balance that follow a player everywhere.', c: '#f5780f', dot: '#8f1c08', ink: '#16100e', has: ['Sign in', 'Balance', 'History', 'Rewards'] },
  { k: 'pay', t: 'Payments', d: 'Every way in and out, behind one integration.', c: '#c92a0e', dot: '#ffa24d', ink: '#fff4e8', has: ['Cards', 'ACH', 'Open banking', 'Stablecoins'] },
  { k: 'checks', t: 'Compliance', d: 'Checks that run before money moves, on every product.', c: '#6b1020', dot: '#f5501c', ink: '#fff4e8', has: ['KYC', 'AML screening', 'Limits', 'Fraud review'] },
  { k: 'ledger', t: 'Ledger', d: 'A double-entry record of every bet, win, deposit and bonus, down to the cent.', c: '#16100e', dot: '#ff8a2b', ink: '#f6f0eb', has: ['Bets', 'Wins', 'Deposits', 'Bonuses'] },
]
const Has = ({ l, c }: { l: string[]; c: string }) => <ul className="grid grid-cols-2 pl-px pt-px sm:flex sm:flex-wrap">{l.map((h) => <li key={h} style={{ background: c }} className="-ml-px -mt-px border border-current px-3.5 py-2 text-[16px] font-semibold tracking-[-0.015em]">{h}</li>)}</ul>

export default function Layers() {
  const [on, setOn] = useState(0), [held, setHeld] = useState(false)
  const ref = useRef<HTMLDivElement>(null), seen = useInView(ref, { amount: 0.5 }), calm = useReducedMotion()
  /* only the wide version plays by itself (the ref is hidden on phones), so nothing shifts under a thumb */
  useEffect(() => {
    if (!seen || held || calm) return
    const id = setInterval(() => setOn((n) => (n + 1) % L.length), 3600)
    return () => clearInterval(id)
  }, [seen, held, calm])
  const pick = (i: number) => { setHeld(true); setOn(i) }

  return (
    <section id="platform" className="sec">
      <div className="wrap">
        <div className="grid gap-6 lg:grid-cols-[1.25fr_1fr] lg:items-end lg:gap-16">
          <h2 className="t-section max-w-[13ch]">One shell. Everything inside.</h2>
          <p className="copy-lg max-w-[32rem]"><strong>Six parts, already joined up.</strong> Add a product and the account, payments, checks and ledger behind it are there from day one.</p>
        </div>

        {/* wide: six attached bands, the chosen one opens */}
        <div ref={ref} className="mt-14 hidden h-[560px] overflow-hidden border border-coal lg:flex">
          {L.map((l, i) => {
            const act = on === i
            return (
              <div key={l.k} onPointerEnter={(e) => e.pointerType === 'mouse' && pick(i)} className="relative isolate min-w-0 basis-0 overflow-hidden transition-[flex-grow] duration-700 ease-[cubic-bezier(.22,1,.36,1)]" style={{ flexGrow: act ? 5.2 : 1, background: l.c, color: l.ink }}>
                {act && <DotField color={l.dot} from="right" step={8} beat={on} className="absolute inset-0 -z-10 h-full w-full" />}
                <button type="button" aria-expanded={act} aria-label={l.t} onClick={() => pick(i)} className="absolute inset-0 z-10 cursor-pointer !outline-offset-[-6px]" />
                <div className={clsx('absolute inset-0 flex flex-col items-center justify-between py-8 transition-opacity duration-300', act ? 'opacity-0' : 'opacity-100 delay-200')} aria-hidden={act}>
                  <Part k={l.k} className="h-[52px] w-[52px]" />
                  <span className="rotate-180 whitespace-nowrap font-brand text-[30px] leading-none [writing-mode:vertical-rl]" aria-hidden="true">{l.t}</span>
                </div>
                <div className={clsx('absolute left-0 top-0 flex h-full w-[45vw] max-w-[600px] flex-col items-start justify-between p-9 pr-12 transition-[opacity,transform] duration-500 xl:p-11', act ? 'delay-200' : 'pointer-events-none translate-x-6 opacity-0')} aria-hidden={!act}>
                  <Part k={l.k} className="h-[116px] w-[116px] xl:h-[136px] xl:w-[136px]" />
                  <div>
                    <h3 className="font-brand text-[clamp(2.600rem,4.300vw,4rem)] leading-[.92]">{l.t}</h3>
                    <p className="mt-4 max-w-[30ch] text-[20px] font-medium leading-[1.4] tracking-[-0.015em]">{l.d}</p>
                    <div className="mt-6"><Has l={l.has} c={l.c} /></div>
                  </div>
                </div>
              </div>
            )
          })}
        </div>

        {/* narrow: the same cut, read downwards */}
        <div className="mt-10 border border-coal lg:hidden">
          {L.map((l, i) => {
            const act = on === i
            return (
              <div key={l.k} className="relative isolate overflow-hidden" style={{ background: l.c, color: l.ink }}>
                {act && <DotField color={l.dot} from="right" step={7} power={0.9} className="absolute inset-0 -z-10 h-full w-full" />}
                <button type="button" aria-expanded={act} onClick={() => pick(i)} className="flex min-h-[80px] w-full items-center gap-5 px-5 text-left sm:px-8">
                  <Part k={l.k} at="n" className="h-11 w-11" /><span className="font-brand text-[clamp(1.500rem,6.600vw,2.200rem)] leading-none">{l.t}</span>
                </button>
                <div className={clsx('grid transition-[grid-template-rows] duration-500 ease-[cubic-bezier(.22,1,.36,1)]', act ? 'grid-rows-[1fr]' : 'grid-rows-[0fr]')}>
                  <div className={clsx('overflow-hidden', !act && 'invisible')}><div className="px-5 pb-7 sm:px-8"><p className="max-w-[32ch] text-[18px] font-medium leading-[1.4]">{l.d}</p><div className="mt-5"><Has l={l.has} c={l.c} /></div></div></div>
                </div>
              </div>
            )
          })}
        </div>
      </div>
    </section>
  )
}
