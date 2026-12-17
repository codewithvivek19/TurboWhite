import { useEffect, type ReactNode } from 'react'
import { Link, useParams } from 'react-router-dom'
import { infrastructure, productBySlug, products, type Item } from '../products'
import { contactHref } from '../content'
import Btn, { Arrow } from '../components/ui/Btn'
import Reveal from '../components/ui/Reveal'
import { Cta, Faq } from '../sections/Closing'
import NotFound from './NotFound'

/** Page header shared by product pages and the MCP page. */
export function PageHead({ crumb, name, headline, intro, poster, secondary }: {
  crumb: { label: string; to: string }; name: string; headline: string; intro: string; poster: string; secondary: { label: string; to: string }
}) {
  return (
    <header className="wrap pb-16 pt-[104px] md:pb-24 md:pt-[128px]">
      <nav aria-label="Breadcrumb" className="meta flex items-center gap-2">
        <Link to={crumb.to} className="underline-offset-4 hover:text-coal hover:underline">{crumb.label}</Link>
        <span aria-hidden="true">/</span>
        <span aria-current="page" className="text-coal">{name}</span>
      </nav>
      <div className="mt-8 grid items-center gap-10 lg:mt-10 lg:grid-cols-[1.1fr_0.9fr] lg:gap-16">
        <div>
          <h1 className="h-display max-w-[11ch]">{name}</h1>
          <p className="mt-6 max-w-[24ch] text-[clamp(1.35rem,2.2vw,1.85rem)] font-medium leading-[1.25] tracking-[-0.025em]">{headline}</p>
          <p className="lead mt-5 max-w-[46ch]">{intro}</p>
          <div className="mt-9 flex flex-wrap gap-3">
            <Btn to={contactHref} size="lg">Book a demo</Btn>
            <Btn to={secondary.to} variant="line" size="lg" arrow={false}>{secondary.label}</Btn>
          </div>
        </div>
        <div className="frame-night mx-auto aspect-[4/5] w-full max-w-[520px]">
          <img src={poster} alt="" width={960} height={1200} className="h-full w-full object-cover" />
        </div>
      </div>
    </header>
  )
}

/** In-page index: the page's own table of contents, pinned under the nav. */
export function SubNav({ items }: { items: { id: string; label: string }[] }) {
  return (
    <div data-subnav className="sticky top-[68px] z-30 border-y border-line bg-bone/95 backdrop-blur-md">
      <nav aria-label="On this page" className="wrap flex gap-1 overflow-x-auto py-2 [scrollbar-width:none]">
        {items.map((i) => (
          <a key={i.id} href={`#${i.id}`} className="shrink-0 rounded-full px-4 py-2 text-[15px] font-medium text-soft transition-colors hover:bg-sand hover:text-coal">{i.label}</a>
        ))}
      </nav>
    </div>
  )
}

export function Block({ id, title, lead, tone = 'bone', children }: { id?: string; title: string; lead?: string; tone?: 'bone' | 'sand'; children: ReactNode }) {
  return (
    <section id={id} className={`scroll-mt-[140px] py-20 md:py-28 ${tone === 'sand' ? 'bg-sand' : ''}`}>
      <div className="wrap">
        <div className="grid gap-5 lg:grid-cols-[1fr_0.8fr] lg:items-end lg:gap-16">
          <h2 className="h-section max-w-[16ch]">{title}</h2>
          {lead && <p className="lead max-w-[34rem]">{lead}</p>}
        </div>
        <div className="mt-12 lg:mt-14">{children}</div>
      </div>
    </section>
  )
}

export function Columns({ items }: { items: Item[] }) {
  return (
    <div className="grid gap-10 md:grid-cols-3 md:gap-8">
      {items.map((h, i) => (
        <Reveal key={h.t} delay={i * 0.06} className="rule pt-6">
          <h3 className="h-card">{h.t}</h3>
          <p className="body-copy mt-3">{h.d}</p>
        </Reveal>
      ))}
    </div>
  )
}

export default function ProductPage() {
  const { slug } = useParams()
  const p = productBySlug(slug)
  useEffect(() => { if (p) document.title = `${p.name} · Turbo White Label` }, [p])
  if (!p) return <NotFound />
  const others = products.filter((o) => o.slug !== p.slug)

  return (
    <article>
      <PageHead
        crumb={{ label: 'Products', to: '/#products' }}
        name={p.name}
        headline={p.headline}
        intro={p.intro}
        poster={p.poster}
        secondary={{ label: 'How it works', to: '#how' }}
      />
      <SubNav items={[
        { id: 'overview', label: 'Overview' },
        { id: 'how', label: 'How it works' },
        { id: 'capabilities', label: 'Capabilities' },
        { id: 'platform', label: 'Platform' },
        { id: 'faq', label: 'FAQ' },
      ]} />

      <Block id="overview" title={`Why operators choose Turbo for ${p.name.toLowerCase()}`}>
        <Columns items={p.highlights} />
      </Block>

      <Block id="how" tone="sand" title="From idea to live, in four steps." lead="Your team sets it up in the Turbo back office. No new vendors, no separate integration.">
        <ol className="grid gap-8 sm:grid-cols-2 lg:grid-cols-4 lg:gap-6">
          {p.steps.map((s, i) => (
            <li key={s.t} className="relative">
              <span className="flex items-center gap-4">
                <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-brand text-[16px] font-semibold text-coal">{i + 1}</span>
                {i < p.steps.length - 1 && <span aria-hidden="true" className="hidden h-px flex-1 bg-[#d6c7ba] lg:block" />}
              </span>
              <h3 className="mt-5 text-[19px] font-medium tracking-[-0.015em]">{s.t}</h3>
              <p className="body-copy mt-2">{s.d}</p>
            </li>
          ))}
        </ol>
      </Block>

      <Block id="capabilities" title="What’s included">
        <div className="border-t border-line">
          {p.capabilities.map((g) => (
            <div key={g.group} className="grid gap-6 border-b border-line py-10 lg:grid-cols-[0.32fr_1fr] lg:gap-12">
              <h3 className="text-[clamp(1.3rem,2vw,1.6rem)] font-medium tracking-[-0.025em]">{g.group}</h3>
              <dl className="grid gap-x-10 gap-y-6 sm:grid-cols-2">
                {g.items.map((it) => (
                  <div key={it.t}>
                    <dt className="text-[17px] font-medium text-coal">{it.t}</dt>
                    <dd className="body-copy mt-1">{it.d}</dd>
                  </div>
                ))}
              </dl>
            </div>
          ))}
        </div>
      </Block>

      <Block id="platform" tone="sand" title="Runs on the same platform." lead={`${p.name} shares wallets, payments, identity and reporting with every other Turbo product.`}>
        <ul className="grid gap-px overflow-hidden rounded-2xl bg-line sm:grid-cols-2 lg:grid-cols-4">
          {infrastructure.map((it) => (
            <li key={it.t} className="bg-sand p-6">
              <img src={it.icon} alt="" width={144} height={144} loading="lazy" className="h-14 w-14 object-contain" />
              <h3 className="mt-5 text-[18px] font-medium tracking-[-0.015em]">{it.t}</h3>
              <p className="body-copy mt-1.5">{it.d}</p>
            </li>
          ))}
        </ul>
        <Link to="/mcp" className="link-arrow mt-8 text-[17px]">Put agents to work with Turbo MCP <Arrow /></Link>
      </Block>

      <Faq items={p.faq} title={`Questions about ${p.name.toLowerCase()}`} />

      <section className="pb-4" aria-labelledby="more">
        <div className="wrap">
          <h2 id="more" className="text-[clamp(1.6rem,2.6vw,2.2rem)] font-medium tracking-[-0.03em]">More from Turbo</h2>
          <ul className="mt-8 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5">
            {others.map((o) => (
              <li key={o.slug}>
                <Link to={`/products/${o.slug}`} className="group block">
                  <span className="frame-night block aspect-[4/5]">
                    <img src={o.poster.replace('.webp', '-480.webp')} alt="" width={480} height={600} loading="lazy" className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-[1.03]" />
                  </span>
                  <span className="mt-3 flex items-center justify-between gap-2 text-[17px] font-medium">
                    {o.name}
                    <Arrow className="h-4 w-4 text-faint transition-transform group-hover:translate-x-0.5 group-hover:text-coal" />
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <Cta title={`Launch ${p.name.toLowerCase()} on your brand.`} body="Tell us what you want to run and where. We’ll show you the platform and map the path to launch." />
    </article>
  )
}
