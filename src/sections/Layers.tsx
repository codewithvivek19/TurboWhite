import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react'
import { useReducedMotion } from 'motion/react'
import clsx from 'clsx'
import Btn, { Arrow } from '../components/ui/Btn'
import { demo } from '../asks'

const Bars = () => <span className="own-stat"><svg viewBox="0 0 18 12" fill="currentColor" aria-hidden="true"><rect y="8" width="3" height="4" rx=".8" /><rect x="5" y="5.5" width="3" height="6.5" rx=".8" /><rect x="10" y="3" width="3" height="9" rx=".8" /><rect x="15" width="3" height="12" rx=".8" /></svg></span>
const COLOURS = ['Orange', 'Black', 'Ivory'], DAYS = [['Fri', 'Friday 12 June'], ['Sun', 'Sunday 14 June']]
const PRODUCTS = [['Casino', '/shots/online-casino-s.webp'], ['Sportsbook', '/shots/football.webp'], ['Poker', '/shots/poker-s.webp']]

/** One part of the business: what Turbo does, what the operator does, and an example of the screen where they do it. */
function Part({ i, turbo, you, tall, mid, cls, children }: { i: number; turbo: string; you: string; tall?: boolean; mid?: boolean; cls: string; children: ReactNode }) {
  return (
    <li className={clsx('own', tall && 'own-tall', mid && 'own-mid')} style={{ '--i': i } as CSSProperties}>
      <div className="own-say"><p><b>Turbo</b> {turbo}</p><p><b>You</b> {you}</p></div>
      <div className={clsx('own-card', cls)} role="group" aria-label="Example screen">{children}</div>
    </li>
  )
}

/**
 * Who does what. Five parts of the business, each said in two plain lines: Turbo's work, then yours. The buttons on each example screen are the
 * operator's part, so pressing one is doing the job. On a wide page the five stand on one floor; on a narrow one they are a row to swipe.
 */
export default function Layers() {
  const calm = !!useReducedMotion(), root = useRef<HTMLUListElement>(null), [seen, setSeen] = useState(false)
  const [colour, setColour] = useState(0), [open, setOpen] = useState([true, true, false]), [paid, setPaid] = useState(''), [answered, setAnswered] = useState(false), [day, setDay] = useState(0)
  useEffect(() => {
    if (calm) { setSeen(true); return }
    const io = new IntersectionObserver((all) => { if (all[all.length - 1].isIntersecting) { setSeen(true); io.disconnect() } }, { threshold: 0.2 })
    io.observe(root.current!); return () => io.disconnect()
  }, [calm])

  return (
    <section id="platform" className="sec relative overflow-x-clip">
      <span id="included" className="block" />
      <div className="wrap text-center">
        <h2 className="t-section">Turbo builds the software.<br />You run the business.</h2>
        <p className="copy-lg mx-auto mt-4 max-w-[30rem] text-balance">Here are five parts of a gaming brand, and who does what in each. The buttons are your part. Try them.</p>
        <div className="mt-6 flex flex-wrap items-center justify-center gap-3"><Btn to={demo()}>Book a demo</Btn><a href="#launch" className="more ml-3">What happens next <Arrow className="h-4 w-4 rotate-90" /></a></div>
      </div>

      <ul ref={root} className="owns" data-seen={seen || undefined}>
        <Part i={0} tall turbo="builds the app." you="pick name and colour." cls="own-phone own-app">
          <span className="own-tint" data-c={colour} aria-hidden="true" />
          <div className="own-in" data-c={colour}>
            <div className="own-top" aria-hidden="true"><b>9:41</b><Bars /></div>
            <div className="own-name"><b>Your name</b><span>$240.00</span></div>
            <img src="/shots/online-casino-s.webp" alt="" loading="lazy" decoding="async" />
            <p className="own-lab">Your colour</p>
            <div className="own-dots">{COLOURS.map((c, n) => <button key={c} type="button" aria-label={c} aria-pressed={colour === n} onClick={() => setColour(n)}><i data-c={n} /></button>)}</div>
          </div>
        </Part>
        <Part i={1} turbo="sets up the products." you="choose which to open." cls="own-white own-list">
          <h3>Products</h3>
          {PRODUCTS.map(([t, src], n) => <button key={t} type="button" className="own-row" role="switch" aria-checked={open[n]} aria-label={t} onClick={() => setOpen((v) => v.map((o, k) => (k === n ? !o : o)))}><img src={src} alt="" loading="lazy" decoding="async" /><span><b>{t}</b><small>{open[n] ? 'Open' : 'Not open'}</small></span><i /></button>)}
        </Part>
        <Part i={2} mid turbo="shows you each withdrawal." you="approve it or hold it." cls="own-glow own-pay">
          <div className="own-bar"><h3>Withdrawal</h3><span key={paid} role="status">{paid || 'Waiting for you'}</span></div>
          <strong>$2,400</strong><p>Jonas R., to a bank account</p>
          <div className="own-two">{[['Approve', 'Approved'], ['Hold', 'On hold']].map(([t, done]) => <button key={t} type="button" aria-pressed={paid === done} onClick={() => setPaid(paid === done ? '' : done)}>{t}</button>)}</div>
        </Part>
        <Part i={3} turbo="keeps player accounts." you="answer your players." cls="own-dark own-acct">
          <div className="own-bar"><h3>Maya R.</h3><span>Balance $84.00</span></div>
          <p className="own-ask">Why is my bet still open?</p>
          <div className="own-reply" role="status">{answered && <p>The match ends at 21:00. We’ll settle it then.</p>}</div>
          <button type="button" className="own-go" onClick={() => setAnswered(!answered)}>{answered ? 'Undo reply' : 'Send a reply'}</button>
        </Part>
        <Part i={4} tall turbo="sends your offers." you="pick what and when." cls="own-phone own-lock">
          <img src="/shots/poker-s.webp" alt="" loading="lazy" decoding="async" />
          <div className="own-top" aria-hidden="true"><b>9:41</b><Bars /></div>
          <div className="own-date" key={day}><span>{DAYS[day][1]}</span><strong>9:41</strong></div>
          <div className="own-note" key={`n${day}`}><b>Your name</b><span>now</span><p>Your $5 poker ticket is ready</p></div>
          <div className="own-days" role="group" aria-label="Day to send it">{DAYS.map(([t, full], n) => <button key={t} type="button" aria-label={full} aria-pressed={day === n} onClick={() => setDay(n)}>{t}</button>)}</div>
        </Part>
      </ul>

      <div className="wrap">
        <div className="own-also">
          <p><b>You also take care of</b> finding players, tax, legal advice and any licence your company holds.</p>
          <a href="#faq" className="more">Questions to settle first <Arrow className="h-4 w-4 rotate-90" /></a>
        </div>
        <p className="mt-4 text-[14px] text-soft max-md:text-left md:text-center">Example screens. Names and numbers are invented.</p>
      </div>
    </section>
  )
}
