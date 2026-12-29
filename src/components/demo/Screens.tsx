import { useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import { motion } from 'motion/react'
import clsx from 'clsx'
import { blendOf, ladder } from '../../lib/brand'
import { AppBar, BrandMark, BrandScope, Crest, Main, money, PlayingCard, Tabs, typeOf, useFollow, useTick } from './kit'
export { BRANDS, type Brand } from './kit'

/**
 * Example player apps, one per product. Every control works and every sum adds up; all data is invented.
 * Each screen is one thing the operator owns, coming up out of the bet slip in a room of their own colour: their wheel, their ground, their coin.
 * The logo is on the thing itself. The numbers are set in their lettering.
 */
function House({ children, slip, balance, glow = '50% 58%' }: { children: ReactNode; slip: ReactNode; balance?: number; glow?: string }) {
  const b = useContext(BrandScope), t = ladder(b.acc)
  return (
    <div data-over="" className="absolute inset-0 overflow-hidden text-white" style={{ background: `radial-gradient(115% 46% at ${glow}, ${t[4]}, ${t[3]} 26%, ${t[2]} 62%, transparent), linear-gradient(${t[1]}, ${t[2]} 55%)` }}>
      <span className="absolute inset-0 bg-[url(/things/grain.png)] opacity-[.12] mix-blend-soft-light" />
      {children}
      <div className="absolute inset-x-0 top-[50px]"><AppBar over balance={balance} /></div>
      <div className="absolute inset-x-0 bottom-0 z-20 h-[178px] rounded-t-[22px] bg-[var(--bg)] px-4 pt-[15px] text-[var(--tx)] shadow-[0_-14px_34px_-6px_rgba(20,4,0,.5)]">{slip}</div>
    </div>
  )
}
/** The first line of every slip: what you have chosen, and what it gives back. */
const Line = ({ a, b }: { a: ReactNode; b: ReactNode }) => <p className="flex items-baseline justify-between gap-3 text-[14px] text-[var(--mu)]"><span className="truncate">{a}</span><span className="shrink-0">{b}</span></p>
const Sum = ({ children }: { children: ReactNode }) => <span className="text-[17px] font-bold tracking-[-0.03em] tabular-nums text-[var(--tx)]">{children}</span>
function Choice({ on, set, children, label }: { on: boolean; set: () => void; children: ReactNode; label?: string }) {
  return <button type="button" aria-pressed={on} aria-label={label} onClick={set} className={clsx('flex h-[54px] min-w-0 flex-1 flex-col justify-center rounded-[var(--rs)] px-2 text-left transition-[background-color,box-shadow] duration-200', on ? 'bg-[color-mix(in_oklab,var(--acc)_20%,var(--sf))] shadow-[inset_0_0_0_2px_var(--at)]' : 'bg-[var(--sf)]')}>{children}</button>
}

/** A canvas that is redrawn while it is on screen, up to thirty times a second; once only when motion is reduced. Without WebGL the logo stands in. */
function Made({ what, w, h, className, draw }: { what: 'wheel' | 'coin'; w: number; h: number; className?: string; draw: (m: typeof import('../brand/house3d'), c: HTMLCanvasElement, p: import('../brand/house3d').Print, w: number, h: number, now: number, calm: boolean) => void }) {
  const b = useContext(BrandScope), ref = useRef<HTMLCanvasElement>(null), fn = useRef(draw), [flat, setFlat] = useState(false)
  fn.current = draw
  useEffect(() => {
    const c = ref.current!, calm = matchMedia('(prefers-reduced-motion: reduce)').matches
    let dead = false, raf = 0, on = false, last = 0, go: ((now: number) => void) | null = null
    const step = (now: number) => { raf = 0; if (!go || dead) return; if (now - last > 31) { last = now; go(now) } if (on) raf = requestAnimationFrame(step) }
    const io = new IntersectionObserver((all) => { const e = all[all.length - 1];  on = e.isIntersecting; if (on && !raf) raf = requestAnimationFrame(step) }, { rootMargin: '60px' }); io.observe(c)
    import('../brand/house3d').then(async (m) => { const p = await m.dressed(b, what); if (dead) return; const k = innerWidth < 768 ? 1.7 : 2; go = (now) => fn.current(m, c, p, Math.round(w * k), Math.round(h * k), now, calm); if (on && !raf) raf = requestAnimationFrame(step) }).catch(() => { if (!dead) setFlat(true) })
    return () => { dead = true; cancelAnimationFrame(raf); io.disconnect() }
  }, [b.name, b.acc, b.mark, what, w, h])
  return <span className={clsx('pointer-events-none absolute left-1/2 block -translate-x-1/2', className)} style={{ width: w, height: h }} aria-hidden="true">
    {flat ? <span className="absolute left-1/2 top-1/2 grid h-[230px] w-[230px] -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full border-[10px] border-white/25 bg-[var(--acc)]"><BrandMark brand={b} ink="var(--on)" className="h-[104px] w-[104px]" /></span> : <canvas ref={ref} className="h-full w-full" />}
  </span>
}

/* ── casino: their wheel ── */
const SPINS = [26, 3, 17, 32, 8, 25, 14, 29, 5, 36], OPEN = 9, SPIN = 5, SHOW = 4, isRed = (n: number) => [1, 3, 5, 7, 9, 12, 14, 16, 18, 19, 21, 23, 25, 27, 30, 32, 34, 36].includes(n)
export function CasinoScreen() {
  const b = useContext(BrandScope), house = blendOf(b.acc).name, dark = house === 'Graphite', rest = dark ? 'White' : 'Black', restFill = dark ? '#efe7da' : '#141012', [clock, setClock] = useState(0), [round, setRound] = useState(0), [bet, setBet] = useState(0), [placed, setPlaced] = useState(false), [money0, setMoney] = useState(240)
  const OPTS = [{ l: house, x: 2, hit: (n: number) => n > 0 && isRed(n), c: 'var(--acc)' }, { l: rest, x: 2, hit: (n: number) => n > 0 && !isRed(n), c: restFill }, { l: '26', x: 36, hit: (n: number) => n === 26, c: restFill }]
  const phase = clock < OPEN ? 'open' : clock < OPEN + SPIN ? 'spin' : 'show', next = SPINS[(round + 1) % SPINS.length], now = phase === 'show' ? next : SPINS[round % SPINS.length], won = OPTS[bet].hit(next)
  const started = useRef(0)
  const ref = useTick(1000, () => {
    if (clock + 1 === OPEN) started.current = performance.now()
    if (clock + 1 === OPEN + SPIN && placed && won) setMoney((m) => m + 5 * OPTS[bet].x)
    if (clock + 1 >= OPEN + SPIN + SHOW) { setClock(0); setRound((r) => r + 1); setPlaced(false) } else setClock(clock + 1)
  })
  const name = (n: number) => `${n}, ${isRed(n) ? house.toLowerCase() : rest.toLowerCase()}`
  return (
    <div ref={ref} className="h-full">
      <House balance={money0} slip={<>
        <Line a={<>$5 on {bet === 2 ? '26' : OPTS[bet].l.toLowerCase()}</>} b={<>returns <Sum>{money(5 * OPTS[bet].x)}</Sum></>} />
        <div className="mt-2.5 flex gap-1.5" role="group" aria-label="Choose a bet">{OPTS.map((o, i) => (
          <Choice key={i} on={bet === i} label={`${o.l}, pays ${o.x} times`} set={() => { if (!placed) setBet(i) }}>
            <span className="flex items-center gap-1 text-[12.5px] font-semibold leading-tight tracking-[-0.035em]"><span className="h-[10px] w-[10px] shrink-0 rounded-[3px] shadow-[inset_0_0_0_1px_rgba(255,255,255,.35)]" style={{ background: o.c }} /><span className="truncate">{o.l}</span></span><span className="mt-0.5 whitespace-nowrap text-[12px] leading-tight tracking-[-0.02em] text-[var(--mu)]">Pays {o.x}×</span>
          </Choice>))}</div>
        <Main className="mt-2.5 !h-[48px]" disabled={phase !== 'open' && !placed} onClick={() => { if (phase === 'open' && !placed) { setPlaced(true); setMoney((m) => m - 5) } }}>{placed ? (phase === 'show' ? (won ? `You won ${money(5 * OPTS[bet].x)}` : 'Not this time') : 'Bet placed') : phase === 'open' ? 'Place bet' : 'Next round soon'}</Main>
      </>}>
        <Made what="wheel" w={440} h={360} className="top-[134px]" draw={(m, c, p, w, h, t, calm) => {
          const spin = calm ? 0.35 : t / 5200, home = m.pocket(phase === 'open' ? now : next) + spin, u = phase === 'spin' && !calm ? Math.min(1, (performance.now() - started.current) / (SPIN * 1000 - 500)) : 1, d = Math.min(1, Math.max(0, (u - 0.62) / 0.34))
          m.drawWheel(c, b, p, w, h, { spin, at: home - 21 * (1 - u) ** 2, out: phase === 'spin' ? 1 - d * d * (3 - 2 * d) : 0, hop: d > 0 && d < 1 ? Math.abs(Math.sin(d * 9)) * 0.05 * (1 - d) : 0 })
        }} />
        <div className="absolute inset-x-4 top-[102px] flex items-end justify-between"><p style={{ ...typeOf(b, 27), lineHeight: 1 }}>{phase === 'show' ? name(next) : 'Roulette'}</p><p className="text-[14px] font-medium tabular-nums">{phase === 'open' ? `Closes in ${OPEN - clock}s` : phase === 'spin' ? 'No more bets' : 'Result'}</p></div>
      </House>
    </div>
  )
}

/* ── sportsbook: their ground ── */
/* where the ball has been, in metres from the top left of a 105 by 68 pitch */
const PLAY: [number, number][] = [[46, 30], [58, 20], [70, 26], [66, 40], [74, 46], [62, 50], [50, 44], [38, 40], [34, 26], [44, 18], [56, 28], [68, 34]]
const Pitch = () => (
  <svg viewBox="0 0 105 68" className="absolute inset-0 h-full w-full" fill="none" stroke="#fff" strokeWidth=".5" opacity=".82" aria-hidden="true">
    <path d="M1 1h103v66H1zM52.500 1v66M1 13.800h16.500v40.400H1M104 13.800H87.500v40.400H104M1 24.800h5.500v18.400H1M104 24.800h-5.500v18.400h5.500M17.500 26.700a9.150 9.150 0 0 1 0 14.600M87.500 26.700a9.150 9.150 0 0 0 0 14.600" /><circle cx="52.500" cy="34" r="11.500" />
  </svg>
)
type Pick = { t: string; v: number }
export function SportsScreen() {
  const b = useContext(BrandScope), tone = ladder(b.acc), [sec, setSec] = useState(67 * 60 + 12), [n, setN] = useState(3), [pick, setPick] = useState(0), [placed, setPlaced] = useState(false)
  const ref = useTick(1000, () => { setSec((s) => (s > 5000 ? 4032 : s + 1)); if (sec % 2 === 0) setN((v) => (v + 1) % PLAY.length) })
  const OPTS: Pick[] = [{ t: 'Harbour', v: 1.35 }, { t: 'Draw', v: 5 }, { t: 'Eastgate', v: 9 }], o = OPTS[pick], back = 20 * o.v, [x, y] = PLAY[n], from = PLAY[(n + PLAY.length - 1) % PLAY.length], dx = x - from[0], dy = y - from[1]
  return (
    <div ref={ref} className="h-full">
      <House glow="50% 50%" slip={<>
        <Line a={<>$20 on {pick === 1 ? 'the draw' : `${o.t} to win`}</>} b={<>returns <Sum>{money(back)}</Sum></>} />
        <div className="mt-2.5 flex gap-1.5" role="group" aria-label="Match result">{OPTS.map((q, i) => <Choice key={q.t} on={pick === i} label={`${q.t} at ${q.v.toFixed(2)}`} set={() => { setPick(i); setPlaced(false) }}><span className="truncate text-[12.500px] leading-tight text-[var(--mu)]">{q.t}</span><span className="mt-0.5 text-[18px] font-bold leading-none tracking-[-0.03em] tabular-nums">{q.v.toFixed(2)}</span></Choice>)}</div>
        <Main className="mt-2.5 !h-[48px]" onClick={() => setPlaced((v) => !v)}>{placed ? 'Bet placed' : 'Place bet'}</Main>
      </>}>
        {/* the ground, seen from the stand: mown in the house colour, the logo in the middle of it */}
        <div className="absolute left-1/2 top-[196px] h-[340px] w-[525px] origin-top -translate-x-1/2 [transform:translateX(-50%)_perspective(620px)_rotateX(56deg)]" >
          <div className="absolute inset-[-14px] rounded-[4px]" style={{ background: tone[2] }} />
          <div className="absolute inset-0 overflow-hidden" style={{ background: `repeating-linear-gradient(90deg, ${tone[3]} 0 43.75px, color-mix(in oklab, ${tone[3]} 72%, ${tone[2]}) 43.75px 87.5px)` }}>
            <span className="absolute inset-0 bg-[url(/things/grain.png)] opacity-60 mix-blend-soft-light" />
            <BrandMark brand={b} ink="#fff" className="absolute left-1/2 top-1/2 h-[84px] w-[84px] -translate-x-1/2 -translate-y-1/2 opacity-90" />
            <Pitch />
            <motion.span className="absolute h-[3px] origin-right rounded-full bg-gradient-to-r from-transparent to-white" animate={{ left: x * 5 - Math.hypot(dx, dy) * 5, top: y * 5 - 1.5, width: Math.hypot(dx, dy) * 5, rotate: (Math.atan2(dy, dx) * 180) / Math.PI }} transition={{ duration: 0.001 }} key={n} initial={{ opacity: 0 }} style={{ opacity: 0.8 }} />
            <motion.span className="absolute h-[15px] w-[15px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-white shadow-[3px_6px_7px_rgba(0,0,0,.5),inset_-2px_-3px_4px_rgba(0,0,0,.25)]" initial={false} animate={{ left: x * 5, top: y * 5 }} transition={{ duration: 0.8, ease: [0.2, 0.7, 0.3, 1] }} />
          </div>
        </div>
        <div className="pointer-events-none absolute inset-x-0 bottom-[160px] h-[120px]" style={{ background: `linear-gradient(transparent, color-mix(in srgb, ${tone[1]} 62%, transparent))` }} />
        {/* the board along the far side */}
        <div className="absolute inset-x-0 top-[179px] flex h-[19px] items-center overflow-hidden" style={{ background: tone[0] }}><span className="board flex shrink-0 items-center">{Array.from({ length: 8 }, (_, i) => <span key={i} className="flex shrink-0 items-center gap-1.5 whitespace-nowrap pr-7"><BrandMark brand={b} ink="#fff" className="h-[9px] w-[9px]" /><span style={typeOf(b, 10)}>{b.name}</span></span>)}</span></div>
        <div className="absolute inset-x-4 top-[98px] flex h-[72px] items-center justify-between">
          {(['Harbour', 'Eastgate'] as const).map((t, i) => <span key={t} className={clsx('flex w-[64px] flex-col items-center gap-1 text-[13px] font-semibold', i && 'order-3')}><Crest team={t} className="h-[36px] w-[33px]" />{t}</span>)}
          <span className="order-2 text-center"><span className="block tabular-nums" style={{ ...typeOf(b, 46), lineHeight: 0.95 }}>2–1</span><span className="mt-1 block text-[13px] font-semibold tabular-nums">{Math.floor(sec / 60)}:{String(sec % 60).padStart(2, '0')}</span></span>
        </div>
      </House>
    </div>
  )
}

/* ── prediction market: their coin ── */
export function MarketScreen() {
  const b = useContext(BrandScope), [yes, setYes] = useState(true), [bought, setBought] = useState(false), turn = useRef(0), c0 = yes ? 62 : 38
  return (
    <House glow="50% 52%" slip={<>
      <Line a={<>$25 on {yes ? 'Yes' : 'No'}</>} b={<>pays <Sum>{money(2500 / c0)}</Sum> if right</>} />
      <div className="mt-2.5 flex gap-1.5" role="group" aria-label="Choose an outcome">{([[true, 'Yes', 62], [false, 'No', 38]] as const).map(([k, l, c]) => <Choice key={l} on={yes === k} label={`${l}, ${c} cents`} set={() => { setYes(k); setBought(false) }}><span className="flex items-baseline justify-between"><span className="text-[16px] font-semibold">{l}</span><span className="text-[20px] font-bold tracking-[-0.03em] tabular-nums">{c}¢</span></span></Choice>)}</div>
      <Main className="mt-2.5 !h-[48px]" onClick={() => setBought((v) => !v)}>{bought ? 'Position open' : `Buy ${yes ? 'Yes' : 'No'}`}</Main>
    </>}>
      <Made what="coin" w={304} h={304} className="top-[180px]" draw={(m, c, p, w, h, t, calm) => {
        const to = yes ? 0 : Math.PI; turn.current += (to - turn.current) * (calm ? 1 : 0.13)
        m.drawCoin(c, b, p, w, h, -0.16 + (calm ? 0 : Math.sin(t / 2300) * 0.05), turn.current - 0.3 + (calm ? 0 : Math.sin(t / 3100) * 0.24))
      }} />
      <div className="absolute inset-x-4 top-[100px] flex items-start justify-between gap-4"><p className="text-balance text-[18px] font-semibold leading-[1.18] tracking-[-0.03em]">Will the new metro line open by 30 June?</p><p className="shrink-0 text-right"><span className="block tabular-nums" style={{ ...typeOf(b, 36), lineHeight: 1 }}>{c0}%</span><span className="mt-0.5 block text-[13px] font-medium">chance of {yes ? 'Yes' : 'No'}</span></p></div>
    </House>
  )
}

/* ── packs ── */
const PULLS = [{ n: 'Mist Heron', t: 'Rare', v: 22, a: 'mist-heron', c: '#b9cfe0' }, { n: 'Sun Lion', t: 'Rarest', v: 180, a: 'sun-lion', c: '#f2c14e' }, { n: 'Moss Tortoise', t: 'Common', v: 4, a: 'moss-tortoise', c: '#a9b89a' }]
export function PackScreen({ sealed }: { sealed?: boolean }) {
  const [open, setOpen] = useState(!sealed)
  const [act, setAct] = useState('Vault')
  const [top, setTop] = useState(1)
  const { p, on } = useFollow()
  const c = PULLS[top]
  return (
    <div className="flex h-full flex-col" {...on}>
      <AppBar />
      <div className="flex min-h-0 flex-1 flex-col px-[18px] pb-6">
        <div className="pt-1.5 text-center"><p className="text-[25px] font-semibold tracking-[-0.045em]">{open ? c.n : 'Founders pack'}</p><p className="mt-0.5 text-[13px] text-[var(--mu)]">{open ? <>{c.t}, worth <span className="font-semibold text-[var(--tx)]">{money(c.v, 0)}</span></> : '$20, 1 in 40 packs holds the rarest card'}</p></div>
        <div className="relative my-auto h-[276px] shrink-0 [perspective:1000px]">
          <span className="absolute left-1/2 top-1/2 h-[230px] w-[230px] -translate-x-1/2 -translate-y-1/2 rounded-full opacity-45 blur-[46px] transition-colors duration-700" style={{ background: open ? c.c : 'var(--acc)' }} />
          {PULLS.map((x, i) => {
            const off = ((i - top + 4) % 3) - 1, front = off === 0
            return (
              <button key={x.n} type="button" aria-label={open ? `Show ${x.n}` : 'Open pack'} onClick={() => (open ? setTop(i) : setOpen(true))} className="absolute left-1/2 top-0 h-[266px] w-[180px] transition-transform duration-700 ease-[cubic-bezier(.22,1,.36,1)] [transform-style:preserve-3d]" style={{ zIndex: front ? 3 : 1, transform: open ? `translateX(calc(-50% + ${off * 82}px)) translateY(${front ? 0 : 18}px) translateZ(${front ? 30 : -40}px) rotateZ(${off * 7}deg) rotateY(${front ? (p.x - 0.5) * 26 : 0}deg) rotateX(${front ? (0.5 - p.y) * 18 : 0}deg) scale(${front ? 1 : 0.82})` : `translateX(-50%) translateY(${i * 4}px) rotateY(180deg)` }}>
                <span className="absolute inset-0 flex flex-col overflow-hidden rounded-[13px] p-[6px] shadow-[0_24px_40px_-16px_rgba(0,0,0,.75)] [backface-visibility:hidden]" style={{ background: `linear-gradient(145deg, color-mix(in oklab, ${x.c} 60%, white), ${x.c} 40%, color-mix(in oklab, ${x.c} 60%, black))` }}>
                  <span className="relative flex-1 overflow-hidden rounded-[8px]"><img src={`/art/${x.a}.webp`} alt="" className="absolute inset-0 h-full w-full object-cover" draggable={false} />
                    {front && i !== 2 && <span className="holo absolute inset-0" style={{ backgroundPosition: `${p.x * 100}% ${p.y * 100}%` }} />}
                  </span>
                  <span className="flex items-center justify-between px-1 pb-0.5 pt-[7px] text-[12px] font-bold leading-none text-[#17120d]"><span>{x.n}</span><span className="tabular-nums">{['014', '001', '088'][i]}/120</span></span>
                </span>
                <span className="absolute inset-0 grid place-items-center overflow-hidden rounded-[13px] [background:var(--fill)] shadow-[0_24px_40px_-16px_rgba(0,0,0,.75),inset_0_0_0_6px_rgba(255,255,255,.9)] [backface-visibility:hidden] [transform:rotateY(180deg)]" />
              </button>
            )
          })}
        </div>
        {open ? (
          <Tabs items={['Vault', 'Ship', 'Sell'] as const} on={act as 'Vault'} set={setAct} className="mb-1 !gap-0 [&>button]:flex-1" />
        ) : <p className="flex h-[45px] items-center justify-center text-[13px] text-[var(--mu)]">Odds shown before you buy</p>}
        <Main className="mt-2.5" onClick={() => { setOpen((o) => !o); setTop(1) }}>{!open ? 'Open pack' : act === 'Vault' ? 'Keep in vault, open another' : act === 'Ship' ? 'Ship it, open another' : `Sell for ${money(c.v * 0.9)}`}</Main>
      </div>
    </div>
  )
}

/* ── poker ── */
const SEATS = [['50%', 4, 'Ada', 1240, '#f2a65a', '#c2410c'], ['13%', 62, 'Moss', 860, '#7dd3a8', '#0f766e'], ['87%', 62, 'Finn', 2110, '#a5b4fc', '#4338ca'], ['13%', 186, 'Juno', 540, '#f9a8d4', '#be185d'], ['87%', 186, 'Ravi', 990, '#fcd34d', '#b45309']] as const
const Chips = ({ c }: { c: string }) => <svg viewBox="0 0 20 22" className="h-[18px] w-[16px]" aria-hidden="true">{[0, 1, 2].map((i) => <g key={i} transform={`translate(0 ${12 - i * 4})`}><ellipse cx="10" cy="6" rx="9" ry="4" fill="#000" opacity=".35" /><ellipse cx="10" cy="4.500" rx="9" ry="4" fill={c} /><ellipse cx="10" cy="4.500" rx="5.500" ry="2.300" fill="none" stroke="#fff" strokeWidth="1" strokeDasharray="2.500 1.800" /></g>)}</svg>
export function PokerScreen() {
  const [bet, setBet] = useState(36)
  const [move, setMove] = useState<string | null>(null)
  const pot = 86 + (move === 'Call' ? 12 : move === 'Raise' ? bet : 0)
  return (
    <div className="flex h-full flex-col">
      <AppBar balance={468} />
      <div className="flex min-h-0 flex-1 flex-col px-[18px] pb-6">
        <div className="flex items-center justify-between pt-1 text-[13px]"><span className="font-bold">Table 4</span><span className="text-[var(--mu)]">Hold’em, $1 / $2</span></div>
        <div className="relative mx-auto my-auto h-[256px] w-full shrink-0">
          <div className="absolute inset-x-[18px] inset-y-[18px] rounded-[120px] bg-[linear-gradient(180deg,#6b4226,#3a2110_45%,#26150a)] p-[9px] shadow-[0_24px_40px_-18px_rgba(0,0,0,.8),inset_0_1px_0_rgba(255,220,180,.45)]">
            <div className="h-full rounded-[112px] transition-colors duration-500" style={{ background: 'radial-gradient(90% 70% at 50% 30%, color-mix(in oklab, var(--acc) 62%, #0a3a28), color-mix(in oklab, var(--acc) 22%, #05150f))', boxShadow: 'inset 0 6px 18px rgba(0,0,0,.6), inset 0 0 0 1px rgba(0,0,0,.5)' }}><span className="absolute inset-[26px] rounded-[100px] border border-white/15" /></div>
          </div>
          {SEATS.map(([x, y, n, s, c1, c2], i) => (
            <span key={n} className="absolute flex w-[66px] -translate-x-1/2 flex-col items-center" style={{ left: x, top: y }}>
              <span className="grid h-[34px] w-[34px] place-items-center rounded-full text-[13px] font-bold text-white shadow-[0_0_0_2px_var(--bg),0_4px_10px_rgba(0,0,0,.5)]" style={{ background: `linear-gradient(150deg, ${c1}, ${c2})` }}>{n[0]}</span>
              <span className="-mt-1 rounded-[3px] bg-[var(--bg)] px-2 py-[2.500px] text-center text-[11px] font-semibold leading-[1.2] shadow-[0_3px_8px_rgba(0,0,0,.35)]">{n}<span className="block font-medium tabular-nums text-[var(--mu)]">${s.toLocaleString('en-US')}</span></span>
              {i === 2 && <span className="absolute -left-1.5 top-5 grid h-[17px] w-[17px] place-items-center rounded-full bg-white text-[10px] font-extrabold text-black shadow">D</span>}
            </span>
          ))}
          <span className="absolute inset-x-0 top-[78px] flex items-center justify-center gap-1.5 text-[13px] font-bold tabular-nums text-white"><Chips c="#d92d3a" />${pot}</span>
          <span className="absolute left-1/2 top-[108px] flex -translate-x-1/2 gap-[3px]">{([['K', 's'], ['9', 'h'], ['4', 'c']] as const).map(([r, s]) => <PlayingCard key={r} r={r} s={s} className="!h-[48px] !w-[34px]" />)}<span className="h-[48px] w-[34px] rounded-[6px] border border-dashed border-white/35" /></span>
        </div>
        <div className="flex items-end justify-between">
          <span className="flex"><PlayingCard r="K" s="h" className="!h-[68px] !w-[48px] -rotate-6" /><PlayingCard r="A" s="s" className="!h-[68px] !w-[48px] -ml-4 rotate-6" /></span>
          <span className="pb-1 text-right text-[12.500px] text-[var(--mu)]">{move ? `You ${move === 'Fold' ? 'folded' : move === 'Call' ? 'called $12' : `raised to $${bet}`}` : 'Your turn'}<span className="block text-[15px] font-bold tracking-[-0.02em] text-[var(--tx)]">Pair of kings</span></span>
        </div>
        <label className="mt-2 flex items-center gap-3 text-[12.500px] font-semibold"><span className="sr-only">Raise amount</span><input type="range" min={24} max={200} step={4} value={bet} onChange={(e) => { setBet(+e.target.value); setMove(null) }} className="slider w-full" /><span className="w-10 text-right tabular-nums">${bet}</span></label>
        <div className="mt-1.5 grid grid-cols-3 gap-1.5">{['Fold', 'Call', 'Raise'].map((m) => <button key={m} type="button" aria-pressed={move === m} onClick={() => setMove(move === m ? null : m)} className={clsx('h-[48px] rounded-[var(--r)] text-[14.500px] font-semibold transition-[background-color,box-shadow] duration-300', m === 'Raise' ? '[background:var(--fill)] text-[var(--on)]' : 'border border-[var(--ln)]', move === m && 'shadow-[0_0_0_2px_var(--bg),0_0_0_4px_var(--tx)]')}>{m === 'Call' ? 'Call $12' : m}</button>)}</div>
      </div>
    </div>
  )
}

/* ── lottery ── */
export function LotteryScreen() {
  const [sel, setSel] = useState<number[]>([4, 11, 17, 23, 28, 33])
  const [left, setLeft] = useState(2 * 3600 + 14 * 60 + 36)
  const [bought, setBought] = useState(false)
  const ref = useTick(1000, () => setLeft((l) => (l ? l - 1 : 8000)))
  const toggle = (n: number) => { setBought(false); setSel((s) => (s.includes(n) ? s.filter((x) => x !== n) : s.length < 6 ? [...s, n] : s)) }
  const quick = () => { setBought(false); setSel(Array.from({ length: 35 }, (_, i) => i + 1).sort(() => Math.random() - 0.5).slice(0, 6)) }
  const line = useMemo(() => [...sel].sort((a, b) => a - b), [sel])
  const hms = [Math.floor(left / 3600), Math.floor(left / 60) % 60, left % 60].map((x) => String(x).padStart(2, '0'))
  return (
    <div ref={ref} className="flex h-full flex-col">
      <AppBar over />
      <div className="flex min-h-0 flex-1 flex-col px-[18px] pb-6 pt-1">
        <div className="relative -mx-[18px] -mt-[96px] h-[254px] overflow-hidden text-white"><img src="/art/balls.webp" alt="" className="absolute inset-0 h-full w-full object-cover object-[50%_60%]" draggable={false} /><span className="absolute inset-0 bg-[linear-gradient(180deg,rgba(0,0,0,.6),rgba(0,0,0,.1)_40%,rgba(0,0,0,.85))]" />
          <div className="absolute inset-x-[18px] bottom-4 flex items-end justify-between"><p className="text-[40px] font-semibold leading-[.85] tracking-[-0.06em] tabular-nums">$50,000</p><p className="text-right text-[13px] leading-tight text-white/85">Closes in<span className="block text-[16px] font-semibold text-white tabular-nums">{hms.join(':')}</span></p></div>
        </div>
        <div className="mt-3.5 flex items-center justify-between"><p className="text-[17px] font-semibold tracking-[-0.03em]">Pick six numbers</p><button type="button" onClick={quick} className="h-9 text-[14px] font-semibold text-[var(--at)]">Quick pick</button></div>
        <div className="mt-1 grid grid-cols-7 justify-items-stretch gap-x-1 gap-y-[3px]">
          {Array.from({ length: 35 }, (_, i) => i + 1).map((n) => {
            const on = sel.includes(n)
            return <button key={n} type="button" aria-pressed={on} onClick={() => toggle(n)} className={clsx('h-[34px] rounded-full text-[14px] font-semibold tabular-nums transition-colors duration-300', on ? '[background:var(--fill)] text-[var(--on)]' : 'text-[var(--tx)]')}>{n}</button>
          })}
        </div>
        <div className="mt-auto flex h-10 items-center justify-between border-t border-[var(--ln)] text-[13.500px]"><span className="text-[var(--mu)]">{line.length === 6 ? 'Your line' : `${6 - line.length} to go`}</span><span className="font-bold tracking-[0.01em] tabular-nums">{line.join('  ') || 'None yet'}</span></div>
        <Main className="mt-2" disabled={line.length < 6} onClick={() => setBought((b) => !b)}>{bought ? 'Ticket saved' : 'Buy ticket, $2'}</Main>
      </div>
    </div>
  )
}
