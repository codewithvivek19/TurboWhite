import { useEffect, useRef, useState, type ReactNode } from 'react'

/**
 * TURBO OPERATOR — the console that lifts out of the MacBook.
 * Laid out at a fixed design size (1080 × 675) and scaled to its container,
 * so it reads identically inside the laptop lid and full-size in the hero.
 *
 * It tells the product's story: one operator, many white-label brands,
 * every vertical on one wallet.
 */

const W = 1080
const H = 675

const brands = [
  { n: 'Nova Casino', d: 'play.novacasino.com', c: '#ff5a1f', g: '$212.4k', s: 'live' },
  { n: 'Pulse Markets', d: 'pulse.markets', c: '#f5b14a', g: '$148.9k', s: 'live' },
  { n: 'Kite Sports', d: 'kitesports.io', c: '#c42a12', g: '$96.3k', s: 'live' },
  { n: 'Ace Poker', d: 'acepoker.club', c: '#e9e1d6', g: '—', s: 'deploying' },
]

type Entry = { a: string; r: string; t: string; p: string; b: string }
const ledgerSeed: Entry[] = [
  { a: '+$2,400.00', r: 'USDC', t: 'Withdrawal settled', p: 'player_48213', b: 'Pulse' },
  { a: '+$180.00', r: 'Card', t: 'Deposit', p: 'player_10947', b: 'Nova' },
  { a: '−$640.00', r: 'Ledger', t: 'Market payout · Fed cut', p: '312 players', b: 'Pulse' },
  { a: '+$1,120.00', r: 'ACH', t: 'Deposit', p: 'player_77310', b: 'Kite' },
]
const ledgerPool: Entry[] = [
  { a: '+$95.00', r: 'Open bank', t: 'Deposit', p: 'player_22981', b: 'Nova' },
  { a: '+$4,800.00', r: 'USDC', t: 'Deposit', p: 'player_00412', b: 'Pulse' },
  { a: '−$250.00', r: 'Card', t: 'Withdrawal', p: 'player_61620', b: 'Kite' },
  { a: '+$35.00', r: 'Card', t: 'Pack purchase · Grail tier', p: 'player_19004', b: 'Nova' },
  { a: '+$600.00', r: 'ACH', t: 'Deposit', p: 'player_53318', b: 'Kite' },
]

const mix = [
  { k: 'Casino', v: 41, c: '#ff5a1f' },
  { k: 'Markets', v: 27, c: '#f58220' },
  { k: 'Sportsbook', v: 18, c: '#c42a12' },
  { k: 'Poker', v: 9, c: '#7d140d' },
  { k: 'Packs', v: 5, c: '#fcdf68' },
]

// smooth path through points (Catmull-Rom → cubic Bézier)
function smooth(pts: [number, number][]) {
  let d = `M${pts[0][0]},${pts[0][1]}`
  for (let i = 0; i < pts.length - 1; i++) {
    const p0 = pts[i - 1] || pts[i], p1 = pts[i], p2 = pts[i + 1], p3 = pts[i + 2] || p2
    const c1 = [p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6]
    const c2 = [p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6]
    d += ` C${c1[0].toFixed(1)},${c1[1].toFixed(1)} ${c2[0].toFixed(1)},${c2[1].toFixed(1)} ${p2[0]},${p2[1]}`
  }
  return d
}
const today = [118, 112, 116, 104, 108, 96, 99, 88, 84, 90, 76, 72, 78, 64, 58].map((y, i) => [i * 40, y] as [number, number])
const yday = [120, 118, 114, 116, 110, 112, 104, 106, 100, 98, 101, 94, 92, 95, 90, 86, 88, 84, 80, 82, 78].map((y, i) => [i * 40, y] as [number, number])

function Panel({ children, className = '' }: { children: ReactNode; className?: string }) {
  return <div className={`rounded-[14px] border border-white/[0.06] bg-[linear-gradient(180deg,rgba(255,255,255,0.035),rgba(255,255,255,0.012))] ${className}`}>{children}</div>
}
function Label({ children }: { children: ReactNode }) {
  return <p className="text-[12px] font-medium tracking-[-0.005em] text-[#a99d95]">{children}</p>
}

export default function HeroConsole({ compact = false }: { compact?: boolean }) {
  const DW = compact ? 640 : W
  const DH = compact ? 400 : H
  const host = useRef<HTMLDivElement>(null)
  const [k, setK] = useState(1)
  const [ggr, setGgr] = useState(482190)
  const [ledger, setLedger] = useState(ledgerSeed)

  useEffect(() => {
    const el = host.current!
    const ro = new ResizeObserver(([e]) => setK(e.contentRect.width / DW))
    ro.observe(el)
    return () => ro.disconnect()
  }, [DW])

  useEffect(() => {
    let i = 0
    const id = setInterval(() => {
      const next = ledgerPool[i++ % ledgerPool.length]
      setLedger((l) => [next, ...l].slice(0, 4))
      setGgr((g) => g + Math.round(40 + Math.random() * 260))
    }, 2600)
    return () => clearInterval(id)
  }, [])

  if (compact) {
    return (
      <div ref={host} className="relative h-full w-full overflow-hidden rounded-[inherit]">
        <div className="absolute left-0 top-0 origin-top-left text-[#f5efe6]" style={{ width: DW, height: DH, transform: `scale(${k})` }}>
          <div className="flex h-full flex-col bg-[radial-gradient(120%_80%_at_70%_-10%,#1d0d09_0%,#0d0807_50%,#0a0606_100%)]">
            <div className="flex h-[46px] shrink-0 items-center gap-3 border-b border-white/[0.06] px-4">
              <img src="/turbo-snail-hd.png" alt="" className="h-[20px] w-auto" />
              <span className="flex items-center gap-1.5 rounded-[8px] border border-white/[0.08] bg-white/[0.03] py-1 pl-1 pr-2 text-[14px]">
                <span className="grid h-5 w-5 place-items-center rounded-[5px] bg-[#ff5a1f] text-[11px] font-semibold text-[#160806]">N</span>Nova Casino
              </span>
              <span className="ml-auto flex items-center gap-1.5 rounded-full border border-[#5fd394]/25 bg-[#5fd394]/[0.08] px-2.5 py-1 text-[13px] text-[#9ce6bb]">
                <span className="h-1.5 w-1.5 rounded-full bg-[#5fd394]" /> Live
              </span>
            </div>
            <div className="flex min-h-0 flex-1 flex-col gap-2.5 p-3">
              <Panel className="relative flex-[1.25] overflow-hidden px-4 pt-3.5">
                <Label>Net gaming revenue · today</Label>
                <div className="mt-1 flex items-baseline gap-2.5">
                  <span className="text-[48px] font-medium leading-none tracking-[-0.045em] tabular-nums">${ggr.toLocaleString()}</span>
                  <span className="rounded-full bg-[#5fd394]/10 px-2 py-0.5 text-[14px] text-[#9ce6bb]">+12.4%</span>
                </div>
                <svg viewBox="0 0 560 120" preserveAspectRatio="none" className="absolute inset-x-0 bottom-5 h-[78px] w-full">
                  <defs><linearGradient id="tcAreaC" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stopColor="#ff5a1f" stopOpacity="0.35" /><stop offset="1" stopColor="#ff5a1f" stopOpacity="0" /></linearGradient></defs>
                  <path d={`${smooth(today)} L560,140 L0,140 Z`} fill="url(#tcAreaC)" />
                  <path d={smooth(today)} fill="none" stroke="#ff7a40" strokeWidth="3" vectorEffect="non-scaling-stroke" />
                  <circle cx="560" cy="58" r="6" fill="#fff4ea" />
                </svg>
                <div className="absolute inset-x-4 bottom-3 flex h-1.5 overflow-hidden rounded-full">
                  {mix.map((m) => <span key={m.k} style={{ width: `${m.v}%`, background: m.c }} className="h-full border-r-2 border-[#0d0807] last:border-0" />)}
                </div>
              </Panel>
              <div className="grid flex-1 grid-cols-2 gap-2.5">
                <Panel className="px-3.5 py-3">
                  <Label>Your brands</Label>
                  {brands.slice(0, 3).map((b) => (
                    <div key={b.n} className="mt-2 flex items-center gap-2 text-[14px]">
                      <span className="h-4 w-4 rounded-[4px]" style={{ background: b.c }} />
                      <span className="flex-1 truncate">{b.n}</span>
                      <span className="tabular-nums text-[#f5efe6]/70">{b.g}</span>
                    </div>
                  ))}
                </Panel>
                <Panel className="overflow-hidden px-3.5 py-3">
                  <Label>Ledger</Label>
                  {ledger.slice(0, 3).map((l, i) => (
                    <div key={l.p + l.a + i} className={`mt-2 flex items-center justify-between gap-2 text-[14px] ${i === 0 ? 'animate-[ledgerIn_.6s_cubic-bezier(.22,1,.36,1)]' : ''}`}>
                      <span className="truncate text-[#f5efe6]/70">{l.t}</span>
                      <span className={`tabular-nums ${l.a.startsWith('+') ? 'text-[#9ce6bb]' : 'text-[#f5efe6]/70'}`}>{l.a.replace('.00', '')}</span>
                    </div>
                  ))}
                </Panel>
              </div>
            </div>
          </div>
        </div>
        <style>{`@keyframes ledgerIn{from{opacity:0;transform:translateY(-10px)}to{opacity:1;transform:none}}`}</style>
      </div>
    )
  }

  return (
    <div ref={host} className="relative h-full w-full overflow-hidden rounded-[inherit]">
      <div className="absolute left-0 top-0 origin-top-left text-[#f5efe6]" style={{ width: W, height: H, transform: `scale(${k})` }}>
        <div className="flex h-full flex-col bg-[radial-gradient(120%_70%_at_70%_-10%,#1d0d09_0%,#0d0807_45%,#0a0606_100%)]">
          {/* top bar */}
          <div className="flex h-[52px] shrink-0 items-center gap-4 border-b border-white/[0.06] px-5">
            <div className="flex items-center gap-2">
              <img src="/turbo-snail-hd.png" alt="" className="h-[22px] w-auto" />
              <span className="text-[14px] font-semibold tracking-[-0.04em]">Turbo</span>
            </div>
            <span className="h-5 w-px bg-white/10" />
            <span className="flex items-center gap-2 rounded-[9px] border border-white/[0.08] bg-white/[0.03] py-1.5 pl-1.5 pr-2.5 text-[13px]">
              <span className="grid h-5 w-5 place-items-center rounded-[5px] bg-[#ff5a1f] text-[10px] font-semibold text-[#160806]">N</span>
              Nova Casino
              <svg width="10" height="10" viewBox="0 0 10 10" className="opacity-50"><path d="M2 4l3 3 3-3" stroke="currentColor" fill="none" strokeWidth="1.4" /></svg>
            </span>
            <nav className="ml-3 flex items-center gap-1 text-[13px] text-[#f5efe6]/55">
              {['Overview', 'Markets', 'Casino', 'Poker', 'Packs', 'Players'].map((n, i) => (
                <span key={n} className={`rounded-[8px] px-2.5 py-1.5 ${i === 0 ? 'bg-white/[0.08] text-[#f5efe6]' : ''}`}>{n}</span>
              ))}
            </nav>
            <div className="ml-auto flex items-center gap-3">
              <span className="flex items-center gap-2 rounded-full border border-[#5fd394]/25 bg-[#5fd394]/[0.08] px-2.5 py-1 text-[12px] text-[#9ce6bb]">
                <span className="h-1.5 w-1.5 rounded-full bg-[#5fd394] shadow-[0_0_8px_#5fd394]" /> Live
              </span>
              <span className="flex w-[214px] items-center gap-2 rounded-[9px] border border-white/[0.07] bg-black/30 px-3 py-1.5 text-[12.5px] text-[#f5efe6]/40">
                <svg width="12" height="12" viewBox="0 0 12 12"><circle cx="5" cy="5" r="3.6" stroke="currentColor" fill="none" strokeWidth="1.3" /><path d="M8 8l2.6 2.6" stroke="currentColor" strokeWidth="1.3" /></svg>
                Search or ask Turbo MCP
                <span className="ml-auto rounded border border-white/10 px-1 text-[10.5px]">⌘K</span>
              </span>
              <span className="h-7 w-7 rounded-full bg-[conic-gradient(from_200deg,#ff5a1f,#fcdf68,#7d140d,#ff5a1f)] p-[1.5px]"><span className="block h-full w-full rounded-full bg-[#2a0b07]" /></span>
            </div>
          </div>

          {/* body */}
          <div className="grid min-h-0 flex-1 grid-cols-[1.55fr_1fr] gap-3 p-3.5">
            <div className="flex min-h-0 flex-col gap-3">
              <Panel className="relative flex-[1.35] overflow-hidden p-5">
                <div className="flex items-start justify-between">
                  <div>
                    <Label>Net gaming revenue · all brands · today</Label>
                    <div className="mt-2 flex items-baseline gap-3">
                      <span className="text-[46px] font-medium leading-none tracking-[-0.045em] tabular-nums">${ggr.toLocaleString()}</span>
                      <span className="rounded-full bg-[#5fd394]/10 px-2 py-0.5 text-[12px] text-[#9ce6bb]">+12.4% vs last Mon</span>
                    </div>
                  </div>
                  <div className="flex gap-1 rounded-[9px] border border-white/[0.07] p-0.5 text-[12px] text-[#f5efe6]/55">
                    {['Today', '7d', '30d'].map((r, i) => <span key={r} className={`rounded-[7px] px-2.5 py-1 ${i === 0 ? 'bg-[#f5efe6] text-[#120807]' : ''}`}>{r}</span>)}
                  </div>
                </div>

                <svg viewBox="0 0 800 160" className="mt-3 h-[150px] w-full overflow-visible">
                  <defs>
                    <linearGradient id="tcArea" x1="0" x2="0" y1="0" y2="1">
                      <stop offset="0" stopColor="#ff5a1f" stopOpacity="0.32" />
                      <stop offset="1" stopColor="#ff5a1f" stopOpacity="0" />
                    </linearGradient>
                  </defs>
                  {[35, 70, 105].map((y) => <line key={y} x1="0" x2="800" y1={y} y2={y} stroke="rgba(255,255,255,0.045)" />)}
                  <path d={smooth(yday)} fill="none" stroke="rgba(245,239,230,0.22)" strokeWidth="1.3" strokeDasharray="3 4" />
                  <path d={`${smooth(today)} L560,140 L0,140 Z`} fill="url(#tcArea)" />
                  <path d={smooth(today)} fill="none" stroke="#ff7a40" strokeWidth="2" />
                  <line x1="560" x2="560" y1="0" y2="140" stroke="rgba(255,255,255,0.18)" />
                  <circle cx="560" cy="58" r="9" fill="#ff5a1f" opacity="0.25"><animate attributeName="r" values="6;12;6" dur="2.2s" repeatCount="indefinite" /></circle>
                  <circle cx="560" cy="58" r="4" fill="#fff4ea" />
                  <g transform="translate(574,30)">
                    <rect width="108" height="40" rx="9" fill="#1a0e0b" stroke="rgba(255,255,255,0.1)" />
                    <text x="12" y="17" fill="rgba(245,239,230,0.5)" fontSize="11" fontFamily="Geist">14:32 · now</text>
                    <text x="12" y="32" fill="#f5efe6" fontSize="13" fontWeight="500" fontFamily="Geist">$401,880</text>
                  </g>
                  {['00:00', '04:00', '08:00', '12:00', '16:00', '20:00'].map((t, i) => (
                    <text key={t} x={i * 152} y="158" fill="rgba(245,239,230,0.3)" fontSize="11" fontFamily="Geist">{t}</text>
                  ))}
                </svg>

                <div className="mt-5">
                  <div className="flex h-2 overflow-hidden rounded-full">
                    {mix.map((m) => <span key={m.k} style={{ width: `${m.v}%`, background: m.c }} className="h-full border-r-2 border-[#0d0807] last:border-0" />)}
                  </div>
                  <div className="mt-2.5 flex gap-5 text-[12px] text-[#f5efe6]/60">
                    {mix.map((m) => (
                      <span key={m.k} className="flex items-center gap-1.5">
                        <span className="h-2 w-2 rounded-[3px]" style={{ background: m.c }} />{m.k}<span className="text-[#f5efe6]/35">{m.v}%</span>
                      </span>
                    ))}
                  </div>
                </div>
              </Panel>

              <div className="grid flex-1 grid-cols-2 gap-3">
                <Panel className="flex flex-col p-4">
                  <div className="flex items-center justify-between">
                    <Label>Market · Pulse</Label>
                    <span className="text-[11.5px] text-[#f5efe6]/40">closes Mar 19</span>
                  </div>
                  <p className="mt-1.5 text-[15px] font-medium tracking-[-0.02em]">Will the Fed cut rates in March?</p>
                  <div className="mt-auto flex items-end justify-between gap-3">
                    <div>
                      <p className="text-[30px] font-medium leading-none tracking-[-0.04em]">64<span className="text-[18px] text-[#f5efe6]/50">¢</span></p>
                      <p className="mt-1 text-[12px] text-[#9ce6bb]">Yes · +6.2% today</p>
                    </div>
                    <svg viewBox="0 0 120 44" className="h-11 w-[130px]">
                      <path d={smooth([[0, 36], [20, 33], [40, 35], [60, 24], [80, 26], [100, 14], [120, 9]])} fill="none" stroke="#ff7a40" strokeWidth="1.8" />
                    </svg>
                  </div>
                  <div className="mt-3 grid grid-cols-2 gap-2 text-[12.5px]">
                    <span className="rounded-[9px] bg-[#5fd394]/10 py-2 text-center text-[#9ce6bb]">Yes 64¢</span>
                    <span className="rounded-[9px] bg-[#ff5a1f]/12 py-2 text-center text-[#ffab85]">No 36¢</span>
                  </div>
                </Panel>
                <Panel className="flex flex-col p-4">
                  <div className="flex items-center justify-between">
                    <Label>Pack rips · Nova</Label>
                    <span className="flex items-center gap-1.5 text-[11.5px] text-[#ffab85]"><span className="h-1.5 w-1.5 animate-pulse rounded-full bg-[#ff5a1f]" />Live</span>
                  </div>
                  <div className="mt-3 flex flex-1 items-end justify-center gap-2.5">
                    {[
                      { t: 'Base', o: '78%', s: 'from-white/[0.07] to-white/[0.02] border-white/10' },
                      { t: 'Grail', o: '0.4%', s: 'from-[#fcdf68]/45 via-[#ff5a1f]/30 to-[#7d140d]/50 border-[#fcdf68]/60 shadow-[0_0_30px_rgba(252,223,104,0.35)] -translate-y-2' },
                      { t: 'Rare', o: '6%', s: 'from-[#ff5a1f]/25 to-[#7d140d]/30 border-[#ff5a1f]/40' },
                    ].map((c) => (
                      <div key={c.t} className={`flex h-[92px] w-[64px] flex-col justify-between rounded-[9px] border bg-gradient-to-b p-2 ${c.s}`}>
                        <span className="text-[11px] font-medium">{c.t}</span>
                        <span className="text-[10.5px] text-[#f5efe6]/55">{c.o}</span>
                      </div>
                    ))}
                  </div>
                  <p className="mt-3 text-[12px] text-[#f5efe6]/50">Grail pulled 12s ago · seed verified</p>
                </Panel>
              </div>
            </div>

            <div className="flex min-h-0 flex-col gap-3">
              <Panel className="p-4">
                <div className="mb-2.5 flex items-center justify-between">
                  <Label>Your brands</Label>
                  <span className="text-[12px] text-[#ffab85]">+ Launch brand</span>
                </div>
                {brands.map((b) => (
                  <div key={b.n} className="flex items-center gap-3 border-t border-white/[0.05] py-2">
                    <span className="grid h-7 w-7 place-items-center rounded-[7px] text-[11px] font-semibold text-[#160806]" style={{ background: b.c }}>{b.n[0]}</span>
                    <div className="min-w-0 flex-1">
                      <p className="text-[13px] leading-tight">{b.n}</p>
                      {b.s === 'live' ? (
                        <p className="text-[11.5px] text-[#f5efe6]/40">{b.d}</p>
                      ) : (
                        <div className="mt-1 flex items-center gap-2">
                          <span className="relative h-1 w-24 overflow-hidden rounded-full bg-white/10"><span className="absolute inset-y-0 left-0 w-[82%] rounded-full bg-[#f5efe6]" /></span>
                          <span className="text-[11px] text-[#f5efe6]/50">Deploying · 82%</span>
                        </div>
                      )}
                    </div>
                    <span className="text-[13px] tabular-nums text-[#f5efe6]/80">{b.g}</span>
                  </div>
                ))}
              </Panel>

              <Panel className="min-h-0 flex-1 overflow-hidden p-4">
                <div className="mb-1.5 flex items-center justify-between">
                  <Label>Ledger</Label>
                  <span className="text-[11.5px] text-[#f5efe6]/40">double-entry · real time</span>
                </div>
                {ledger.map((l, i) => (
                  <div key={l.p + l.a + i} className={`flex items-center gap-3 border-t border-white/[0.05] py-[7px] ${i === 0 ? 'animate-[ledgerIn_.6s_cubic-bezier(.22,1,.36,1)]' : ''}`}>
                    <span className="w-[62px] shrink-0 text-[11px] text-[#f5efe6]/40">{l.r}</span>
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-[12.5px]">{l.t}</p>
                      <p className="truncate text-[11px] text-[#f5efe6]/35">{l.b} · {l.p}</p>
                    </div>
                    <span className={`text-[13px] tabular-nums ${l.a.startsWith('+') ? 'text-[#9ce6bb]' : 'text-[#f5efe6]/70'}`}>{l.a}</span>
                  </div>
                ))}
              </Panel>

              <div className="rounded-[14px] border border-[#ff5a1f]/30 bg-[linear-gradient(135deg,rgba(255,90,31,0.16),rgba(125,20,13,0.12))] p-4">
                <p className="flex items-center gap-2 text-[12px] font-medium text-[#ffab85]">
                  <span className="h-1.5 w-1.5 rounded-full bg-[#ffab85]" /> Turbo MCP · needs your approval
                </p>
                <p className="mt-1.5 text-[13.5px] leading-snug text-[#f5efe6]/90">Weekend reload for 1,284 EU poker regulars on Ace. Projected +€61k NGR.</p>
                <div className="mt-3 flex gap-2 text-[12.5px]">
                  <span className="rounded-[8px] bg-[#f5efe6] px-3 py-1.5 font-medium text-[#120807]">Approve</span>
                  <span className="rounded-[8px] border border-white/15 px-3 py-1.5">Review</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
      <style>{`@keyframes ledgerIn{from{opacity:0;transform:translateY(-10px)}to{opacity:1;transform:none}}`}</style>
    </div>
  )
}
