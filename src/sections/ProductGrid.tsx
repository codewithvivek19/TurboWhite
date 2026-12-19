import { Link } from 'react-router-dom'
import clsx from 'clsx'
import { hasPage, productBySlug } from '../products'
import { useBrand } from '../lib/brand'
import { lit } from '../lib/lit'
import { Arrow } from '../components/ui/Btn'
import ShellStill from '../components/brand/ShellStill'
import type { ShellParams } from '../components/brand/shellShader'
import Glyph from '../components/brand/Glyph'
import Device, { type Pose } from '../components/demo/Device'
import { BRANDS, SCREENS } from '../components/demo/Screens'

/**
 * Six products, six surfaces. Each is the Turbo shell cast in its own colour, dissolving into dots
 * where the words sit, with a phone held a different way. The coil turns while the card is pointed at.
 */
type Place = [[number, number], number]
type Card = { slug: string; span: string; base: string[]; shell: Partial<ShellParams>; w: Place; n: Place; light?: boolean; tone: string; dots: string; brand: number; pose: Pose; stack?: boolean; tight?: boolean }
/* wide cards hold the phone beside the words, narrow ones stand it under them; every phone faces its own title */
const CARDS: Card[] = [
  { slug: 'prediction-markets', span: 'xl:col-span-7', base: ['#ffa24a', '#ffb968', '#ffd09a', '#ffe3c2'], shell: { hue: 0.06, light: [-0.5, 0.8] }, w: [[0.84, 0.36], 1.15], n: [[0.6, 0.1], 1.3], tone: '#e2470f', dots: '#d8430c', brand: 2, pose: { x: 8, y: -27, z: 7 } },
  { slug: 'online-casino', stack: true, span: 'xl:col-span-5', base: ['#dcb793', '#e8cdb2', '#efdecd', '#f7ede3'], shell: { hue: -0.06, light: [0.5, 0.6], spin: 0.5 }, w: [[0.95, 0.2], 1.2], n: [[0.95, 0.2], 1.2], tone: '#f07004', dots: '#f07004', brand: 3, pose: { x: 9, y: 17, z: -4 } },
  { slug: 'sportsbook', stack: true, span: 'xl:col-span-5', base: ['#4a1a0e', '#2b120d', '#1c100d', '#16100e'], shell: { dark: 0.75, light: [0.3, 0.9], spin: 0.3 }, w: [[0.2, 0.02], 1.3], n: [[0.2, 0.02], 1.3], light: true, tone: '#ff8a2b', dots: '#ff8a2b', brand: 1, pose: { x: 9, y: -17, z: 4 } },
  { slug: 'pack-ripping', span: 'xl:col-span-7', base: ['#7d140c', '#a81d0c', '#c82b0d', '#d93a12'], shell: { dark: 0.55, hue: -0.03, light: [-0.3, 0.9], spin: 0.75 }, w: [[0.72, 0.62], 1.3], n: [[0.5, 0.2], 1.4], light: true, tone: '#ffb14e', dots: '#ffc27a', brand: 4, pose: { x: 10, y: 24, z: -9 } },
  { slug: 'poker', tight: true, span: 'xl:col-span-6', base: ['#e2650a', '#f2852a', '#f99d42', '#ffb65c'], shell: { dark: 0.25, hue: -0.12, light: [0.6, 0.5], spin: 0.15 }, w: [[1, 0.9], 1.35], n: [[0.9, 0.05], 1.3], tone: '#c8260d', dots: '#b3200b', brand: 3, pose: { x: 20, y: -18, z: 8 } },
  { slug: 'lottery', tight: true, span: 'xl:col-span-6', base: ['#f0b878', '#efcfa8', '#f1e0cc', '#f7eee4'], shell: { hue: 0.2, light: [-0.6, 0.5], spin: 0.85 }, w: [[0.98, 0.1], 1.35], n: [[0.1, 0.1], 1.3], tone: '#f07004', dots: '#f07004', brand: 4, pose: { x: 4, y: -32, z: 2 } },
]

export function ProductCard({ slug, span, base, shell, w, n, light, tone, dots, brand, pose, stack, tight }: Card) {
  const own = useBrand(), p = productBySlug(slug)!, S = SCREENS[slug], open = hasPage(slug)
  return (
    <li {...lit} className={clsx('lit bento group relative h-[690px] overflow-hidden rounded-[6px] sm:h-[740px] xl:h-[680px]', span)} style={{ background: base[2], '--dot': dots } as never}>
      <ShellStill className="absolute inset-0 -z-20 h-full w-full"
        wide={stack ? undefined : { ground: 0.7, ...shell, base, center: w[0], scale: w[1], fade: [0.94, -0.2, 0.66] }}
        narrow={{ ground: 0.7, ...shell, base, lean: [0, 1], center: n[0], scale: n[1], fade: [0, -1, 0.6] }} />
      {open && <Link to={`/products/${slug}`} tabIndex={-1} aria-hidden="true" className="absolute inset-0 z-20" />}
      <div className={clsx('relative z-10 flex flex-col items-start p-6 sm:p-8 xl:p-9', !stack && 'xl:absolute xl:left-0 xl:top-0 xl:h-full xl:w-[300px] xl:pr-0', light ? 'text-bone' : 'text-coal')}>
        <Glyph slug={slug} className="h-[84px] w-[84px] -translate-x-1.5 sm:h-[96px] sm:w-[96px]" tone={tone} />
        <h3 className="t-card mt-5 !text-[clamp(1.700rem,2.500vw,2.200rem)]">{open ? <Link to={`/products/${slug}`}>{p.name}</Link> : p.name}</h3>
        <p className={clsx('mt-3 max-w-[30ch] text-[18px] font-medium leading-[1.4] tracking-[-0.014em]', light ? 'text-bone' : 'text-[#33261f]', tight && 'xl:max-w-[19ch]')}>{p.plain}</p>
        {open && <span className="relative z-30 mt-6 inline-flex h-12 items-center gap-3 bg-coal px-5 text-[16px] font-semibold text-bone [clip-path:polygon(12px_0,100%_0,100%_100%,0_100%,0_12px)] xl:mt-auto">See how it works <Arrow className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1" /></span>}
      </div>
      <div className={clsx('pointer-events-none absolute left-1/2 -translate-x-1/2 transition-transform duration-700 ease-[cubic-bezier(.22,1,.36,1)] group-hover:-translate-y-3', open ? 'top-[334px]' : 'top-[296px]', stack ? 'xl:top-[304px]' : clsx('xl:left-auto xl:top-[62px] xl:translate-x-0', tight ? 'xl:right-[22px]' : 'xl:right-[7%]'))} aria-hidden="true" {...({ inert: '' } as object)}>
        <Device pose={pose} size={tight ? 650 : 700} brand={own.name ? own : BRANDS[brand]} lean={6} sway={8} from={36}><S /></Device>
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
