import { Link } from 'react-router-dom'
import clsx from 'clsx'
import { hasPage, productBySlug } from '../products'
import { lit } from '../lib/lit'
import { Arrow } from '../components/ui/Btn'
import Glyph from '../components/brand/Glyph'
import Device, { type Pose } from '../components/demo/Device'
import { BRANDS, SCREENS } from '../components/demo/Screens'

/**
 * Six products, six surfaces. Each is the Turbo shell cast in its own colour, dissolving into dots
 * where the words sit, with a phone held a different way. Artwork in public/bento comes from the live shader.
 */
type Card = { slug: string; span: string; base: string; light?: boolean; tone: string; dots: string; brand: number; pose: Pose; stack?: boolean; tight?: boolean }
/* wide cards hold the phone beside the words, narrow ones stand it under them; every phone faces its own title */
const CARDS: Card[] = [
  { slug: 'prediction-markets', span: 'xl:col-span-7', base: '#ffd9ab', tone: '#e2470f', dots: '#d8430c', brand: 2, pose: { x: 5, y: -23, z: 5 } },
  { slug: 'online-casino', stack: true, span: 'xl:col-span-5', base: '#e9ddd0', tone: '#f07004', dots: '#f07004', brand: 3, pose: { x: 9, y: 17, z: -4 } },
  { slug: 'sportsbook', stack: true, span: 'xl:col-span-5', base: '#16100e', light: true, tone: '#ff8a2b', dots: '#ff8a2b', brand: 1, pose: { x: 9, y: -17, z: 4 } },
  { slug: 'pack-ripping', span: 'xl:col-span-7', base: '#cc2c0f', light: true, tone: '#ffb14e', dots: '#ffc27a', brand: 4, pose: { x: 5, y: -23, z: 5 } },
  { slug: 'poker', tight: true, span: 'xl:col-span-6', base: '#fba84a', tone: '#c8260d', dots: '#b3200b', brand: 3, pose: { x: 5, y: -23, z: 5 } },
  { slug: 'lottery', tight: true, span: 'xl:col-span-6', base: '#efe3d5', tone: '#f07004', dots: '#f07004', brand: 4, pose: { x: 5, y: -23, z: 5 } },
]

export function ProductCard({ slug, span, base, light, tone, dots, brand, pose, stack, tight }: Card) {
  const p = productBySlug(slug)!, S = SCREENS[slug], open = hasPage(slug)
  return (
    <li {...lit} className={clsx('lit bento group relative h-[690px] overflow-hidden rounded-[6px] sm:h-[740px] xl:h-[680px]', span)} style={{ background: base, '--dot': dots } as never}>
      <picture aria-hidden="true">{!stack && <source media="(min-width: 1280px)" srcSet={`/bento/${slug}-w.webp`} />}<img src={`/bento/${slug}-n.webp`} alt="" loading="lazy" className="absolute inset-0 -z-20 h-full w-full object-cover object-right-bottom transition-transform duration-[1400ms] ease-[cubic-bezier(.22,1,.36,1)] group-hover:scale-[1.035]" draggable={false} /></picture>
      {open && <Link to={`/products/${slug}`} tabIndex={-1} aria-hidden="true" className="absolute inset-0 z-20" />}
      <div className={clsx('relative z-10 flex flex-col items-start p-6 sm:p-8 xl:p-9', !stack && 'xl:absolute xl:left-0 xl:top-0 xl:h-full xl:w-[300px] xl:pr-0', light ? 'text-bone' : 'text-coal')}>
        <Glyph slug={slug} className="h-[84px] w-[84px] -translate-x-1.5 sm:h-[96px] sm:w-[96px]" tone={tone} />
        <h3 className="t-card mt-5 !text-[clamp(1.700rem,2.500vw,2.200rem)]">{open ? <Link to={`/products/${slug}`}>{p.name}</Link> : p.name}</h3>
        <p className={clsx('mt-3 max-w-[30ch] text-[18px] font-medium leading-[1.4] tracking-[-0.014em]', light ? 'text-bone' : 'text-[#33261f]', tight && 'xl:max-w-[19ch]')}>{p.plain}</p>
        {open && <span className="relative z-30 mt-6 inline-flex h-12 items-center gap-3 bg-coal px-5 text-[16px] font-semibold text-bone [clip-path:polygon(12px_0,100%_0,100%_100%,0_100%,0_12px)] xl:mt-auto">See how it works <Arrow className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1" /></span>}
      </div>
      <div className={clsx('pointer-events-none absolute left-1/2 -translate-x-1/2 transition-transform duration-700 ease-[cubic-bezier(.22,1,.36,1)] group-hover:-translate-y-3', open ? 'top-[334px]' : 'top-[296px]', stack ? 'xl:top-[304px]' : clsx('xl:left-auto xl:top-[62px] xl:translate-x-0', tight ? 'xl:right-[10px]' : 'xl:right-[7%]'))} aria-hidden="true" {...({ inert: '' } as object)}>
        <Device pose={pose} size={tight ? 650 : 700} brand={BRANDS[brand]} lean={6} sway={8} from={36}><S /></Device>
      </div>
    </li>
  )
}

export default function ProductGrid() {
  return (
    <section id="products" className="sec scroll-mt-16">
      <div className="wrap">
        <div className="grid gap-6 lg:grid-cols-[1.25fr_1fr] lg:items-end lg:gap-16">
          <h2 className="t-section max-w-[15ch]">Six products. Launch one or run them all.</h2>
          <p className="copy-lg max-w-[32rem]"><strong>Each one carries your brand.</strong> Players keep one account and one balance across everything you switch on.</p>
        </div>
        <ul className="mt-12 grid gap-2.5 md:grid-cols-2 lg:mt-16 xl:grid-cols-12">{CARDS.map((c) => <ProductCard key={c.slug} {...c} />)}</ul>
      </div>
    </section>
  )
}
