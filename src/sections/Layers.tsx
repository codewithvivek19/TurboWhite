import { useState, type ReactNode } from 'react'
import clsx from 'clsx'
import Silk from '../components/brand/Silk'
import Head from '../components/ui/Head'

/* each part is drawn the way the product icons are: one shape in ink, one in amber */
const ICON: Record<string, { solid: ReactNode; warm: ReactNode }> = {
  brand: { solid: <path d="M5 3h8v58H5zM17 5h20v18H17z" />, warm: <path d="M39 5h21l-9 18H39zM17 25h34l9 18H17z" /> },
  products: { solid: <path d="M11 4h18v25H4V11zM35 35h25v18l-7 7H35z" />, warm: <path d="M35 4h25v25H35zM4 35h25v25H4z" /> },
  account: { solid: <circle cx="32" cy="17" r="14" />, warm: <path d="M4 61V47l11-11h34l11 11v14z" /> },
  pay: { solid: <path d="M3 18h58v10H3zM10 41h15v7H10z" />, warm: <path d="M10 8h44l7 7v34l-7 7H10l-7-7V15z" /> },
  checks: { solid: <path d="M31 3v58C16 55 6 46 6 31V13z" />, warm: <path d="m33 3 25 10v18c0 15-10 24-25 30z" /> },
  ledger: { solid: <path d="M4 5h10v10H4zM4 27h10v10H4zM4 49h10v10H4zM20 27h40v10H20z" />, warm: <path d="M20 5h40v10H20zM20 49h40v10H20z" /> },
}
const Part = ({ k, tone, className }: { k: string; tone: string; className: string }) => (
  <svg viewBox="0 0 64 64" fill="currentColor" aria-hidden="true" className={clsx('shrink-0', className)}><g fill={tone}>{ICON[k].warm}</g>{ICON[k].solid}</svg>
)

/** The platform cut open, outside to inside, in the shell's own run of colour: each band is the same cloth under the same lamp. */
const L = [
  { k: 'brand', t: 'Your brand', d: 'The only layer players see.', c: ['#ef9a45','#fac684','#fde0b6','#fff1dc','#fffdf8'], calm: 0.74, tone: '#d8500a', ink: '#16100e', has: ['Site and app', 'Domain', 'Emails', 'Receipts'] },
  { k: 'products', t: 'Products', d: 'Switch on one or all six. They share everything further in.', c: ['#dd6212','#f7953a','#ffb560','#ffd092','#fff0d8'], calm: 0.6, tone: '#c03408', ink: '#16100e', has: ['Casino', 'Sportsbook', 'Markets', 'Poker', 'Lottery', 'Packs'] },
  { k: 'account', t: 'Player account', d: 'One verified identity and one balance that follow a player everywhere.', c: ['#a92e07','#dc5208','#f77f1c','#ffa650','#ffdca8'], calm: 0.52, tone: '#8f1c08', ink: '#16100e', has: ['Sign in', 'Balance', 'History', 'Rewards'] },
  { k: 'pay', t: 'Payments', d: 'Every way in and out, behind one integration.', c: ['#4c0909','#8a160b','#bd2b0d','#ec5c1e','#ffb06a'], calm: 0.3, tone: '#ffb56b', ink: '#fff4e8', has: ['Cards', 'ACH', 'Open banking', 'Stablecoins'] },
  { k: 'checks', t: 'Compliance', d: 'Checks that run before money moves, on every product.', c: ['#1a050d','#380b18','#641528','#a8343c','#ff9c78'], calm: 0.26, tone: '#ff8a55', ink: '#fff4e8', has: ['KYC', 'AML screening', 'Limits', 'Fraud review'] },
  { k: 'ledger', t: 'Ledger', d: 'A double-entry record of every bet, win, deposit and bonus, down to the cent.', c: ['#0b0706','#16100e','#331a11','#7a3515','#ff9a45'], calm: 0.2, tone: '#ff8a2b', ink: '#faf7f2', has: ['Bets', 'Wins', 'Deposits', 'Bonuses'] },
]
const Has = ({ l }: { l: string[] }) => <ul className="flex flex-wrap gap-x-2 gap-y-2">{l.map((h) => <li key={h} className="rounded-full px-4 py-2 text-[17px] font-medium tracking-[-0.015em] shadow-[inset_0_0_0_1px_color-mix(in_srgb,currentColor_24%,transparent)]">{h}</li>)}</ul>

/* one sheet of shell: lit along its upper edge, deepening towards the fold */
const sheet = (c: string[]) => `linear-gradient(${c[4]}59, ${c[4]}00 30px), radial-gradient(90% 130px at 78% 0, ${c[4]}5c, ${c[3]}00), linear-gradient(172deg, ${c[3]}, ${c[2]} 38%, ${c[1]})`

export default function Layers() {
  const [on, pick] = useState(0)
  return (
    <section id="platform" className="sec">
      <div className="wrap">
        <Head title="One shell. Everything inside."><strong>Six parts, already joined up.</strong> Add a product and the account, payments, checks and ledger behind it are there from day one.</Head>

        {/* wide: six attached bands, the chosen one opens */}
        <div className="panel mt-14 hidden h-[520px] shadow-[0_50px_80px_-50px_rgba(120,40,5,.55)] lg:mt-16 lg:flex">
          {L.map((l, i) => {
            const act = on === i
            return (
              <div key={l.k} onPointerEnter={(e) => e.pointerType === 'mouse' && pick(i)} className="relative isolate min-w-0 basis-0 overflow-hidden transition-[flex-grow] duration-700 ease-[cubic-bezier(.22,1,.36,1)]" style={{ flexGrow: act ? 5.2 : 1, color: l.ink }}>
                <Silk look={{ kind: 'shell', tones: l.c, calm: l.calm, center: [0.88, 1.04], scale: 1.1, lean: [0.05, 0.3], pool: [0.74, 0.74, 2.4], quiet: [0.5, 0.62, 0.4] }} className="absolute left-0 top-0 -z-10 h-full w-[760px]" />
                <button type="button" aria-expanded={act} aria-label={l.t} onClick={() => pick(i)} className="absolute inset-0 z-10 cursor-pointer !outline-offset-[-6px]" />
                <div className={clsx('absolute inset-0 flex flex-col items-center justify-between py-8 transition-opacity duration-300', act ? 'opacity-0' : 'opacity-100 delay-200')} aria-hidden={act}>
                  <Part k={l.k} tone={l.tone} className="h-10 w-10" />
                  <span className="rotate-180 whitespace-nowrap text-[23px] font-semibold leading-none tracking-[-0.03em] [writing-mode:vertical-rl]" aria-hidden="true">{l.t}</span>
                </div>
                <div className={clsx('absolute left-0 top-0 flex h-full w-[45vw] max-w-[600px] flex-col items-start justify-between p-9 pr-12 transition-[opacity,transform] duration-500 xl:p-11', act ? 'delay-200' : 'pointer-events-none translate-x-6 opacity-0')} aria-hidden={!act}>
                  <Part k={l.k} tone={l.tone} className="h-[84px] w-[84px]" />
                  <div>
                    <h3 className="t-section !text-[clamp(2.200rem,3.600vw,3.200rem)]">{l.t}</h3>
                    <p className="mt-4 max-w-[32ch] text-[20px] leading-[1.45] tracking-[-0.015em]">{l.d}</p>
                    <div className="mt-6"><Has l={l.has} /></div>
                  </div>
                </div>
              </div>
            )
          })}
        </div>

        {/* narrow: the shells lie one over the other, each tucked under the one before, and the light falls from the top */}
        <div className="mt-10 lg:hidden">
          {L.map((l, i) => {
            const act = on === i
            return (
              <div key={l.k} className="relative isolate -mt-7 rounded-t-[28px] pb-7 first:mt-0 last:rounded-b-[28px] last:pb-0" style={{ color: l.ink, background: sheet(l.c), boxShadow: `${i ? '0 -14px 26px -12px rgba(60,14,2,.42), ' : ''}inset 0 1.5px 0 ${l.c[4]}b3` }}>
                <button type="button" aria-expanded={act} onClick={() => pick(i)} className="flex min-h-[84px] w-full items-center gap-5 px-6 text-left sm:px-9">
                  <Part k={l.k} tone={l.tone} className="h-9 w-9" /><span className="t-card">{l.t}</span>
                  <span aria-hidden="true" className="relative ml-auto h-5 w-5 shrink-0 opacity-70"><span className="absolute left-0 top-[9px] h-[2px] w-5 bg-current" /><span className={clsx('absolute left-[9px] top-0 h-5 w-[2px] bg-current transition-transform duration-300', act && 'scale-y-0')} /></span>
                </button>
                <div className={clsx('grid transition-[grid-template-rows] duration-500 ease-[cubic-bezier(.22,1,.36,1)]', act ? 'grid-rows-[1fr]' : 'grid-rows-[0fr]')}>
                  <div className={clsx('overflow-hidden', !act && 'invisible')}><div className="px-6 pb-8 sm:px-9"><p className="max-w-[32ch] text-[18px] leading-[1.45]">{l.d}</p><div className="mt-5"><Has l={l.has} /></div></div></div>
                </div>
              </div>
            )
          })}
        </div>
      </div>
    </section>
  )
}
