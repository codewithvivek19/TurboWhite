import { ladder, useBrand } from '../lib/brand'
import { useEffect, type ReactNode } from 'react'
import { Navigate, useParams } from 'react-router-dom'
import { hasPage, productBySlug, products, type Item } from '../products'
import { contactHref } from '../content'
import Btn from '../components/ui/Btn'
import { lit } from '../lib/lit'
import Glyph from '../components/brand/Glyph'
import ShellCanvas from '../components/brand/ShellCanvas'
import Device from '../components/demo/Device'
import { BRANDS, SCREENS } from '../components/demo/Screens'
import { Steps } from '../sections/Launch'
import { Cta, Faq } from '../sections/Closing'
import MarketDesk, { Reasons } from '../sections/MarketDesk'
import NotFound from './NotFound'

/** Page head shared by the product pages and the MCP page: what it is on the left, the thing itself on the right. */
export function PageHead({ title, lead, body, secondary, children }: { title: string; lead: string; body: string; secondary: { label: string; to: string }; children: ReactNode }) {
  const own = useBrand()
  return (
    <header className="relative overflow-hidden">
      <ShellCanvas tones={own.on ? ladder(own.acc) : undefined} className="absolute inset-0 h-full w-full" wide={{ center: [0.98, 0.95], scale: 1.15, fade: [1, 0.15, 0.78], light: [-0.5, 0.4] }} narrow={{ center: [0.9, 0.05], scale: 1.1, fade: [0, -1, 0.66], light: [-0.5, 0.4] }} />
      <div className="wrap relative grid grid-cols-[minmax(0,1fr)] gap-x-10 pb-16 pt-[120px] lg:min-h-[820px] lg:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)] lg:items-center lg:pb-14 lg:pt-[110px]">
        <div className="min-w-0">
          <h1 className="t-hero !text-[clamp(2.700rem,6.600vw,6.400rem)]">{title}</h1>
          <p className="mt-6 max-w-[28ch] text-balance text-[clamp(1.400rem,2.200vw,1.950rem)] font-semibold leading-[1.22] tracking-[-0.03em]">{lead}</p>
          <p className="copy-lg mt-5 max-w-[34rem]">{body}</p>
          <div className="mt-9 flex flex-wrap gap-2.5 sm:gap-3">
            <Btn to={contactHref} size="lg">Book a demo</Btn>
            <Btn to={secondary.to} variant="line" size="lg" arrow={false}>{secondary.label}</Btn>
          </div>
        </div>
        <div className="mt-14 flex justify-center lg:mt-0 lg:justify-end lg:pr-8">{children}</div>
      </div>
    </header>
  )
}

export function Block({ id, title, lead, children }: { id?: string; title: string; lead?: string; children: ReactNode }) {
  return (
    <section id={id} className="sec scroll-mt-10">
      <div className="wrap">
        <div className="grid gap-6 lg:grid-cols-[1.25fr_1fr] lg:items-end lg:gap-16">
          <h2 className="t-section max-w-[15ch]">{title}</h2>
          {lead && <p className="copy max-w-[32rem]">{lead}</p>}
        </div>
        <div className="mt-12 lg:mt-16">{children}</div>
      </div>
    </section>
  )
}

export function Columns({ items }: { items: Item[] }) {
  return (
    <div className="grid gap-4 lg:grid-cols-3">
      {items.map((h, i) => (
        <div key={h.t} className={`flex flex-col lg:min-h-[260px] justify-between gap-5 rounded-[6px] p-7 lg:p-8 ${['bg-[#e6dacf]', 'bg-[linear-gradient(150deg,#ffe3bd,#fbab4e)]', 'bg-night text-bone'][i % 3]}`}>
          <h3 className="t-card">{h.t}</h3>
          <p className={`text-[17.500px] leading-[1.5] ${i % 3 === 2 ? 'text-bone/80' : 'text-[#453a34]'}`}>{h.d}</p>
        </div>
      ))}
    </div>
  )
}

const LOOK: Record<string, number> = { 'prediction-markets': 2, 'online-casino': 3, sportsbook: 1, 'pack-ripping': 4, poker: 3, lottery: 4 }

export default function ProductPage() {
  const own = useBrand()
  const { slug } = useParams()
  const p = productBySlug(slug)
  useEffect(() => { if (p) document.title = `${p.name} · Turbo White Label` }, [p])
  if (!p) return <NotFound />
  if (!hasPage(p.slug)) return <Navigate to="/#products" replace />
  const S = SCREENS[p.slug], market = p.slug === 'prediction-markets'

  return (
    <article key={p.slug}>
      <PageHead title={p.name} lead={p.plain} body={p.intro} secondary={market ? { label: 'Trade one now', to: '#try' } : { label: 'How it works', to: '#how' }}>
        <Device pose={{ x: 5, y: -25, z: 4 }} size={694} brand={own.name ? own : BRANDS[LOOK[p.slug]]} turn from={60}><S /></Device>
      </PageHead>

      <dl>
        <div className="wrap grid gap-x-8 sm:grid-cols-2 lg:grid-cols-4">
          {p.facts.map((f) => (
            <div key={f.t} className="border-t border-coal/25 py-6 lg:pb-4 lg:pt-7">
              <dt className="text-[16px] text-soft">{f.t}</dt>
              <dd className="mt-2 max-w-[24ch] text-[20px] font-semibold leading-[1.25] tracking-[-0.02em]">{f.d}</dd>
            </div>
          ))}
        </div>
      </dl>

      <Block id="overview" title={p.headline}>{market ? <Reasons items={p.highlights} /> : <Columns items={p.highlights} />}</Block>

      {market && <MarketDesk />}

      <div className="[&>section]:pt-0">
        <Block id="how" title="How it works" lead="Your team sets this up in the back office. Turbo handles the software underneath."><Steps items={p.steps} /></Block>
      </div>

      <section id="capabilities" className="scroll-mt-16">
        <div className="sec wrap">
          <h2 className="t-section">What’s included</h2>
          <div className="mt-12 grid gap-12 lg:mt-16 lg:grid-cols-3 lg:gap-10">
            {p.capabilities.map((g) => (
              <div key={g.group}>
                <h3 className="t-card">{g.group}</h3>
                <dl className="mt-6">
                  {g.items.map((it) => (
                    <div key={it.t} className="border-t border-[#cbbaac] py-4">
                      <dt className="text-[18px] font-semibold tracking-[-0.015em]">{it.t}</dt>
                      <dd className="mt-0.5 text-[16.500px] leading-[1.45] text-[#51453e]">{it.d}</dd>
                    </div>
                  ))}
                </dl>
              </div>
            ))}
          </div>
        </div>
      </section>

      <Faq items={p.faq} title="What buyers ask first." />

      <section className="pb-[clamp(5rem,10vw,9rem)]" aria-labelledby="more">
        <div className="wrap">
          <h2 id="more" className="t-section max-w-[16ch]">Add another product. Keep the same wallet.</h2>
          <ul className="mt-10 grid border-l border-t border-[#cdbcae] sm:grid-cols-2 lg:mt-14 lg:grid-cols-5">
            {products.filter((o) => o.slug !== p.slug).map((o) => (
              <li key={o.slug} {...lit} className="lit group flex items-center gap-5 border-b border-r border-[#cdbcae] p-6 lg:min-h-[250px] lg:flex-col lg:items-start lg:justify-between">
                <Glyph slug={o.slug} className="h-16 w-16 shrink-0 lg:h-20 lg:w-20" />
                <span className="text-[21px] font-semibold leading-[1.15] tracking-[-0.03em]">{o.name}</span>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <Cta />
    </article>
  )
}
