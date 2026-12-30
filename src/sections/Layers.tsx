import { useReducedMotion } from 'motion/react'
import { useEffect, useRef, useState } from 'react'
import { Spade, TrendingUp, Trophy } from 'lucide-react'
import { Arrow } from '../components/ui/Btn'
import Device from '../components/demo/Device'
import { CasinoScreen } from '../components/demo/Screens'
import { useMedia } from '../lib/media'
import type { Brand } from '../lib/brand'

const TURBO = ['The app, with your name on it', 'The products you choose', 'Player accounts', 'The back office your team uses']
const YOU = ['Finding players', 'Answering their questions', 'Approving withdrawals', 'Tax, legal advice and any licence']
const APP: Brand = { name: 'Your name', acc: '#f07004', mark: 'letter', dark: true }
const TABS = [{ t: 'Casino', I: Spade }, { t: 'Sports', I: Trophy }, { t: 'Markets', I: TrendingUp }]

/**
 * Who does what, as two short lists with the finished app standing between them: Turbo's half is dark, yours is light. Nothing to press and nothing
 * to work out. The detail is in the sections after it.
 */
export default function Layers() {
  const calm = !!useReducedMotion(), wide = useMedia('(min-width: 1024px)'), root = useRef<HTMLDivElement>(null), [seen, setSeen] = useState(false)
  useEffect(() => {
    if (calm) { setSeen(true); return }
    const io = new IntersectionObserver((all) => { if (all[all.length - 1].isIntersecting) { setSeen(true); io.disconnect() } }, { threshold: 0.25 })
    io.observe(root.current!); return () => io.disconnect()
  }, [calm])
  return (
    <section id="platform" className="sec relative overflow-x-clip">
      <span id="included" className="block" />
      <div className="wrap text-center"><h2 className="t-section">Turbo builds the software.<br />You run the business.</h2></div>
      <div className="wrap">
        <div ref={root} className="split" data-seen={seen || undefined}>
          <div className="split-turbo"><h3>Turbo provides</h3><ul>{TURBO.map((t) => <li key={t}>{t}</li>)}</ul></div>
          <div className="split-app" aria-hidden="true" {...{ inert: '' }}><div>
            <Device day pose={wide ? { x: 18, y: -32, z: 10 } : { x: 14, y: -26, z: 7 }} size={wide ? 600 : 560} brand={APP} lean={5} sway={14} nav={
              <div className="relative z-10 grid grid-cols-3 border-t border-[var(--ln)] bg-[var(--bg)] px-5 pb-[22px] pt-2">{TABS.map(({ t, I }, n) => <span key={t} className="flex h-[46px] flex-col items-center justify-center gap-1 text-[12px] font-semibold" style={{ color: n ? 'var(--mu)' : 'var(--at)' }}><I className="h-[21px] w-[21px]" strokeWidth={2} fill={n ? 'none' : 'currentColor'} />{t}</span>)}</div>}><CasinoScreen /></Device>
          </div></div>
          <div className="split-you"><h3>You take care of</h3><ul>{YOU.map((t) => <li key={t}>{t}</li>)}</ul></div>
        </div>
        <div className="split-foot text-soft"><p>The app shown is an example.</p><a href="#launch" className="more">How a launch works <Arrow className="h-4 w-4 rotate-90" /></a></div>
      </div>
    </section>
  )
}
