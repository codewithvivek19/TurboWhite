import { Link } from 'react-router-dom'
import { infrastructure, operations } from '../products'
import { mcp } from '../content'
import { AgentWordmark } from '../components/ui/AgentLogo'
import Btn from '../components/ui/Btn'
import Reveal from '../components/ui/Reveal'

const PRINCIPLES = [
  { t: 'One wallet', d: 'Every product shares the same verified player and the same balance. Players move from a market to a table without topping up twice.' },
  { t: 'Your brand, everywhere', d: 'Lobby, cashier, emails, receipts and domain all carry your name. Turbo stays behind the scenes.' },
  { t: 'People stay in control', d: 'Automation and agents can prepare the work. Your team decides what goes live and when.' },
]

export function Principles() {
  return (
    <section className="py-24 md:py-32">
      <div className="wrap">
        <h2 className="h-section max-w-[18ch]">Built for the moment a product <span className="accent">becomes a habit.</span></h2>
        <div className="mt-14 grid gap-10 md:grid-cols-3 md:gap-8 lg:mt-20">
          {PRINCIPLES.map((p, i) => (
            <Reveal key={p.t} delay={i * 0.06} className="rule pt-6">
              <h3 className="h-card">{p.t}</h3>
              <p className="body-copy mt-3 max-w-[36ch]">{p.d}</p>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  )
}

export function Infrastructure() {
  return (
    <section id="infrastructure" className="py-24 md:py-32">
      <div className="wrap">
        <div className="grid gap-6 lg:grid-cols-[1fr_0.8fr] lg:items-end lg:gap-16">
          <h2 className="h-section max-w-[14ch]">The hard parts, already connected.</h2>
          <p className="lead max-w-[34rem]">Payments, game studios, wallets and compliance sit underneath every product. You get them on day one, not after a year of integrations.</p>
        </div>

        <ul className="mt-14 grid gap-px overflow-hidden rounded-2xl bg-line sm:grid-cols-2 lg:mt-16 lg:grid-cols-4">
          {infrastructure.map((it) => (
            <li key={it.t} className="flex flex-col bg-bone p-6 md:p-7">
              <img src={it.icon} alt="" width={144} height={144} loading="lazy" className="h-16 w-16 object-contain" />
              <h3 className="h-card mt-6">{it.t}</h3>
              <p className="body-copy mt-2">{it.d}</p>
            </li>
          ))}
        </ul>

        <div className="mt-20 grid gap-10 lg:grid-cols-[0.8fr_1.2fr] lg:gap-16">
          <div>
            <h3 className="text-[clamp(1.6rem,2.6vw,2.2rem)] font-medium leading-[1.1] tracking-[-0.03em]">Run it all from one back office.</h3>
            <p className="body-copy mt-4 max-w-[36ch]">The tools your team uses every day, the same for every brand and every product.</p>
          </div>
          <dl className="grid gap-x-10 sm:grid-cols-2">
            {operations.map((o) => (
              <div key={o.t} className="rule py-5">
                <dt className="text-[18px] font-medium tracking-[-0.015em]">{o.t}</dt>
                <dd className="body-copy mt-1.5">{o.d}</dd>
              </div>
            ))}
          </dl>
        </div>
      </div>
    </section>
  )
}

export function McpBand() {
  return (
    <section id="mcp" className="pb-8 pt-8 md:pb-12">
      <div className="wrap">
        <div className="grid items-center gap-10 overflow-hidden rounded-[24px] bg-night p-6 text-bone md:p-12 lg:grid-cols-[1.1fr_0.9fr] lg:gap-14 lg:p-16">
          <div>
            <h2 className="h-section max-w-[14ch]">{mcp.title}</h2>
            <p className="mt-5 max-w-[40ch] text-[clamp(1.1rem,1.5vw,1.25rem)] leading-relaxed text-bone/75">{mcp.body}</p>
            <ul className="mt-8 flex flex-wrap items-center gap-x-7 gap-y-4" aria-label="Works with">
              {mcp.models.map((m) => <li key={m}><AgentWordmark name={m} className="h-5 opacity-85 md:h-6" /></li>)}
            </ul>
            <div className="mt-10 flex flex-wrap gap-3">
              <Btn to="/mcp" size="lg">Explore Turbo MCP</Btn>
            </div>
          </div>
          <Link to="/mcp" className="block overflow-hidden rounded-2xl" tabIndex={-1} aria-hidden="true">
            <img src="/graphics/worlds/operations-mcp.webp" alt="" width={960} height={1200} loading="lazy" className="aspect-[4/5] w-full object-cover transition-transform duration-700 hover:scale-[1.02] lg:aspect-[5/6]" />
          </Link>
        </div>
      </div>
    </section>
  )
}
