import { useLayoutEffect, useRef, useState } from 'react'
import gsap from 'gsap'

/**
 * HOUSE RULES — the operator's rule console, as hardware.
 * A machined panel under the site's warm overhead light. When it arrives, the
 * house sets its rules one by one — a switch flips, a fader slides, a dial
 * turns, a selector clicks over — then "Publish" pushes them to every brand.
 * The switches stay live: click one and it flips (with the same physics).
 */

const fmtMoney = (v: number) => '$' + Math.round(v).toLocaleString('en-US')

function Toggle({ on, locked, onClick }: { on: boolean; locked?: boolean; onClick?: () => void }) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={on}
      disabled={locked}
      onClick={onClick}
      className={`hr-toggle relative h-[30px] w-[56px] shrink-0 rounded-full transition-[background,box-shadow] duration-300 ${on ? 'bg-[linear-gradient(180deg,#ff7a3d,#c43a12)] shadow-[0_0_22px_rgba(255,90,31,0.55),inset_0_1px_0_rgba(255,255,255,0.3)]' : 'bg-[#1b1211] shadow-[inset_0_2px_5px_rgba(0,0,0,0.9),inset_0_0_0_1px_rgba(255,255,255,0.06)]'} ${locked ? 'cursor-default' : 'cursor-pointer'}`}
    >
      <span
        className="absolute top-[3px] h-[24px] w-[24px] rounded-full bg-[linear-gradient(180deg,#fff7ef,#d9cfc6)] shadow-[0_3px_6px_rgba(0,0,0,0.55),inset_0_-2px_0_rgba(0,0,0,0.12)] transition-[left] duration-300 [transition-timing-function:cubic-bezier(.34,1.56,.64,1)]"
        style={{ left: on ? 29 : 3 }}
      />
    </button>
  )
}

export default function HouseRules({ className = '' }: { className?: string }) {
  const root = useRef<HTMLDivElement>(null)
  const [bonus, setBonus] = useState(false)
  const [rg, setRg] = useState(true)
  const [cash, setCash] = useState(0)
  const [live, setLive] = useState(false)
  const edgeV = useRef<HTMLSpanElement>(null)
  const betV = useRef<HTMLSpanElement>(null)

  useLayoutEffect(() => {
    const el = root.current!
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const edge = { v: 5.0 }
    const bet = { v: 50 }
    const paint = () => {
      const f = (edge.v - 1) / 4 // 1% … 5%
      gsap.set(el.querySelector('.hr-cap'), { left: `${f * 100}%` })
      gsap.set(el.querySelector('.hr-fill'), { scaleX: f })
      if (edgeV.current) edgeV.current.textContent = edge.v.toFixed(1) + '%'
      const d = Math.log(bet.v / 10) / Math.log(1000 / 10) // $10 … $1,000, log dial
      gsap.set(el.querySelector('.hr-knob'), { rotate: -135 + d * 270 })
      if (betV.current) betV.current.textContent = fmtMoney(bet.v)
    }
    paint()
    const ctx = gsap.context(() => {
      if (reduce) { edge.v = 2.5; bet.v = 500; paint(); setBonus(true); setCash(2); setLive(true); return }
      // the panel swings toward you as it enters, under the light
      gsap.fromTo('.hr-panel', { rotateX: 18, rotateY: -16, y: 60 }, { rotateX: 6, rotateY: -9, y: 0, ease: 'none', scrollTrigger: { trigger: el, start: 'top bottom', end: 'center 55%', scrub: 1 } })
      const tl = gsap.timeline({ paused: true, defaults: { ease: 'power3.inOut' } })
      tl.from('.hr-row', { opacity: 0, x: -14, stagger: 0.07, duration: 0.6, ease: 'expo.out' }, 0)
        .add(() => setBonus(true), 0.7)
        .to('.hr-row:nth-child(1)', { backgroundColor: 'rgba(255,140,80,0.06)', duration: 0.2, yoyo: true, repeat: 1 }, 0.7)
        .to(edge, { v: 2.5, duration: 1.1, onUpdate: paint }, 1.1)
        .to('.hr-row:nth-child(2)', { backgroundColor: 'rgba(255,140,80,0.06)', duration: 0.3, yoyo: true, repeat: 1 }, 1.1)
        .to(bet, { v: 500, duration: 1.2, ease: 'power2.inOut', onUpdate: paint }, 2.0)
        .to('.hr-row:nth-child(3)', { backgroundColor: 'rgba(255,140,80,0.06)', duration: 0.3, yoyo: true, repeat: 1 }, 2.0)
        .add(() => setCash(1), 3.1).add(() => setCash(2), 3.35)
        .to('.hr-row:nth-child(4)', { backgroundColor: 'rgba(255,140,80,0.06)', duration: 0.2, yoyo: true, repeat: 1 }, 3.1)
        .to('.hr-pub', { scale: 0.96, duration: 0.08, yoyo: true, repeat: 1, ease: 'power2.out' }, 4.0)
        .add(() => setLive(true), 4.15)
        .fromTo('.hr-brand', { opacity: 0, y: 8 }, { opacity: 1, y: 0, stagger: 0.12, duration: 0.5, ease: 'back.out(2)' }, 4.2)
      gsap.timeline({ scrollTrigger: { trigger: el, start: 'top 70%', once: true, onEnter: () => { tl.play() } } })
    }, el)
    return () => ctx.revert()
  }, [])

  return (
    <div ref={root} className={`relative [perspective:1400px] ${className}`}>
      {/* overhead light: a warm pool on the panel's face and a soft spill on the floor */}
      <span aria-hidden="true" className="pointer-events-none absolute -top-24 left-1/2 h-64 w-[90%] -translate-x-1/2 rounded-[50%] bg-[radial-gradient(closest-side,rgba(255,200,160,0.16),transparent)] blur-2xl" />
      <div className="hr-panel relative mx-auto w-full max-w-[540px] rounded-[26px] text-paper [transform-style:preserve-3d]">
        {/* the machined body: a stacked side wall gives it thickness */}
        <div className="relative rounded-[26px] bg-[linear-gradient(180deg,#221715,#140d0c_55%,#0f0908)] p-5 shadow-[0_1px_0_#2a1d1b,0_2px_0_#211715,0_3px_0_#1b1311,0_4px_0_#160f0e,0_5px_0_#120c0b,0_60px_100px_-30px_rgba(0,0,0,0.95),inset_0_1px_0_rgba(255,226,200,0.14),inset_0_0_0_1px_rgba(255,255,255,0.05)] sm:p-6">
          {/* light falling across the top of the face */}
          <span aria-hidden="true" className="pointer-events-none absolute inset-x-0 top-0 h-1/2 rounded-t-[26px] bg-[radial-gradient(70%_100%_at_50%_0%,rgba(255,190,140,0.10),transparent_70%)]" />
          <span aria-hidden="true" className="pointer-events-none absolute inset-x-[12%] top-0 h-px bg-[linear-gradient(90deg,transparent,rgba(255,226,200,0.6),transparent)]" />

          <div className="relative flex items-center justify-between">
            <span className="flex items-center gap-2.5 text-[16px] font-medium tracking-[-0.02em]">
              <span className="grid h-7 w-7 place-items-center rounded-[8px] bg-[#ff5a1f] text-[13px] font-semibold text-[#160806]">N</span>
              Nova Casino · House rules
            </span>
            <span className={`h-2.5 w-2.5 rounded-full transition-colors duration-500 ${live ? 'bg-[#5fd394] shadow-[0_0_12px_#5fd394]' : 'bg-[#f5b14a] shadow-[0_0_10px_rgba(245,177,74,0.8)]'}`} />
          </div>

          <div className="relative mt-5 space-y-1.5">
            {/* 1 · switch */}
            <div className="hr-row flex items-center justify-between gap-4 rounded-[14px] bg-black/25 px-4 py-3.5">
              <span><span className="block text-[16px] tracking-[-0.02em]">Welcome bonus</span><span className="block text-[14px] text-paper/45">100% up to $200</span></span>
              <Toggle on={bonus} onClick={() => setBonus((b) => !b)} />
            </div>
            {/* 2 · fader */}
            <div className="hr-row flex items-center gap-4 rounded-[14px] bg-black/25 px-4 py-3.5">
              <span className="w-[112px] shrink-0 text-[16px] tracking-[-0.02em]">House edge</span>
              <span className="relative h-[6px] flex-1 rounded-full bg-[#1b1211] shadow-[inset_0_1px_3px_rgba(0,0,0,0.9)]">
                <span className="hr-fill absolute inset-0 origin-left rounded-full bg-[linear-gradient(90deg,#c43a12,#ff7a3d)]" />
                {[0, 25, 50, 75, 100].map((p) => <span key={p} className="absolute -bottom-[9px] h-[5px] w-px bg-white/15" style={{ left: `${p}%` }} />)}
                <span className="hr-cap absolute top-1/2 h-[26px] w-[16px] -translate-x-1/2 -translate-y-1/2 rounded-[5px] bg-[linear-gradient(180deg,#fff7ef,#cfc4bb)] shadow-[0_4px_8px_rgba(0,0,0,0.6),inset_0_-2px_0_rgba(0,0,0,0.15)]">
                  <span className="absolute inset-x-[4px] top-1/2 h-px bg-black/30" />
                </span>
              </span>
              <span ref={edgeV} className="w-[52px] text-right text-[16px] tabular-nums text-[#ffb488]">5.0%</span>
            </div>
            {/* 3 · dial */}
            <div className="hr-row flex items-center justify-between gap-4 rounded-[14px] bg-black/25 px-4 py-3">
              <span><span className="block text-[16px] tracking-[-0.02em]">Max bet</span><span ref={betV} className="block text-[14px] tabular-nums text-[#ffb488]">$50</span></span>
              <span className="relative grid h-[54px] w-[54px] shrink-0 place-items-center rounded-full bg-[conic-gradient(from_225deg,rgba(255,90,31,0.5),rgba(255,90,31,0.05)_75%,transparent_75%)] p-[3px]">
                <span className="hr-knob relative h-full w-full rounded-full bg-[radial-gradient(circle_at_40%_30%,#3a2a27,#160f0e_70%)] shadow-[0_5px_10px_rgba(0,0,0,0.7),inset_0_1px_0_rgba(255,255,255,0.12)]">
                  <span className="absolute left-1/2 top-[5px] h-[12px] w-[3px] -translate-x-1/2 rounded-full bg-[#ffb488] shadow-[0_0_8px_#ff7a3d]" />
                </span>
              </span>
            </div>
            {/* 4 · selector */}
            <div className="hr-row flex items-center justify-between gap-4 rounded-[14px] bg-black/25 px-4 py-3.5">
              <span className="text-[16px] tracking-[-0.02em]">Weekly cashback</span>
              <span className="relative flex rounded-full bg-[#1b1211] p-[3px] shadow-[inset_0_1px_3px_rgba(0,0,0,0.9)]">
                <span className="absolute top-[3px] h-[calc(100%-6px)] w-[52px] rounded-full bg-[linear-gradient(180deg,#ff7a3d,#c43a12)] shadow-[0_0_16px_rgba(255,90,31,0.5)] transition-[left] duration-300 [transition-timing-function:cubic-bezier(.34,1.56,.64,1)]" style={{ left: 3 + cash * 52 }} />
                {['0%', '5%', '10%'].map((t, i) => (
                  <button key={t} type="button" onClick={() => setCash(i)} className={`relative z-10 w-[52px] py-1 text-center text-[14px] tabular-nums transition-colors ${cash === i ? 'text-[#160806]' : 'text-paper/50 hover:text-paper/80'}`}>{t}</button>
                ))}
              </span>
            </div>
            {/* 5 · locked switch: responsible gaming is a rule the house can't turn off */}
            <div className="hr-row flex items-center justify-between gap-4 rounded-[14px] bg-black/25 px-4 py-3.5">
              <span><span className="block text-[16px] tracking-[-0.02em]">Deposit limits</span><span className="block text-[14px] text-paper/45">Always on · responsible gaming</span></span>
              <Toggle on={rg} locked onClick={() => setRg(true)} />
            </div>
          </div>

          <div className="relative mt-5 flex items-center justify-between gap-3">
            <span className="flex flex-wrap gap-1.5">
              {['Nova', 'Pulse', 'Kite'].map((b) => (
                <span key={b} className={`hr-brand rounded-full px-3 py-1 text-[14px] ${live ? 'bg-white/[0.06] text-paper/80' : 'opacity-0'}`}>{b} ✓</span>
              ))}
            </span>
            <span className={`hr-pub rounded-[12px] px-5 py-2.5 text-[15px] font-medium transition-[background,box-shadow,color] duration-500 ${live ? 'bg-[#1d3a28] text-[#9ce6bb] shadow-[inset_0_0_0_1px_rgba(95,211,148,0.35)]' : 'bg-[#ff5a1f] text-[#160806] shadow-[0_0_30px_rgba(255,90,31,0.45)]'}`}>{live ? 'Live on 3 brands' : 'Publish rules'}</span>
          </div>
        </div>
      </div>
      {/* the panel's light on the floor */}
      <span aria-hidden="true" className="pointer-events-none absolute -bottom-10 left-[12%] right-[12%] h-20 rounded-[50%] bg-[radial-gradient(closest-side,rgba(255,120,60,0.18),transparent)] blur-xl" />
    </div>
  )
}
