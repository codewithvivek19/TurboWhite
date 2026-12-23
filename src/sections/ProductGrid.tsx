import { Link } from 'react-router-dom'
import clsx from 'clsx'
import { hasPage, productBySlug } from '../products'
import { useBrand } from '../lib/brand'
import { Arrow } from '../components/ui/Btn'
import Silk, { type SilkLook } from '../components/brand/Silk'
import Head from '../components/ui/Head'
import Glyph from '../components/brand/Glyph'
import Device, { type Pose } from '../components/demo/Device'
import { BRANDS, SCREENS } from '../components/demo/Screens'

/**
 * Six products, six scenes made of light, each from the thing itself. The light gathers behind the phone and is still
 * under the words, so the phone is the first thing seen and the text the easiest to read.
 */
type Card = { slug: string; span: string; tones: string[]; calm: number; kind: SilkLook['kind']; light?: boolean; tone: string; brand: number; pose: Pose; stack?: boolean; tight?: boolean }
/* wide cards hold the phone beside the words, narrow ones stand it under them; every phone faces its own title */
const CARDS: Card[] = [
  { slug: 'prediction-markets', span: 'xl:col-span-7', tones: ['#e2661c','#ffa04c','#ffc88c','#ffe3bf','#fff8ee'], calm: 0.72, kind: 'market', tone: '#e2570b', brand: 2, pose: { x: 8, y: -27, z: 7 } },
  { slug: 'online-casino', stack: true, span: 'xl:col-span-5', tones: ['#6e3512','#b56a2c','#e3a868','#f7dfc0','#fffaf0'], calm: 0.78, kind: 'casino', tone: '#e2570b', brand: 3, pose: { x: 9, y: 17, z: -4 } },
  { slug: 'sportsbook', stack: true, span: 'xl:col-span-5', tones: ['#0e0908','#1b110d','#46190d','#a63d13','#ff9e4a'], calm: 0.16, kind: 'sport', light: true, tone: '#ff9440', brand: 1, pose: { x: 9, y: -17, z: 4 } },
  { slug: 'pack-ripping', span: 'xl:col-span-7', tones: ['#3d0707','#7a120a','#b8260e','#ea5a20','#ffb068'], calm: 0.3, kind: 'packs', light: true, tone: '#ffc081', brand: 4, pose: { x: 10, y: 24, z: -9 } },
  { slug: 'poker', tight: true, span: 'xl:col-span-6', tones: ['#16050b','#340c19','#6b1b30','#b8434e','#ffb496'], calm: 0.22, kind: 'cards', light: true, tone: '#ff9a7a', brand: 3, pose: { x: 20, y: -18, z: 8 } },
  { slug: 'lottery', tight: true, span: 'xl:col-span-6', tones: ['#d57f14','#f4b445','#fad27c','#fdeab8','#fffbee'], calm: 0.74, kind: 'balls', tone: '#cf5a08', brand: 4, pose: { x: 4, y: -32, z: 2 } },
]

export function ProductCard({ slug, span, tones, calm, kind, light, tone, brand, pose, stack, tight }: Card) {
  const own = useBrand(), p = productBySlug(slug)!, S = SCREENS[slug], open = hasPage(slug)
  return (
    <li className={clsx('panel group relative h-[640px] sm:h-[720px] xl:h-[680px]', span)}>
      <Silk look={{ kind, tones, calm, center: [0.5, 0.34], scale: kind === 'casino' ? 0.72 : kind === 'cards' ? 0.9 : 1.05, lean: [0, 0.16], pool: [0.5, 0.36, 4], quiet: [0, -1, 0.31] }}
        wide={stack ? undefined : { kind, tones, calm, center: [kind === 'cards' ? 0.62 : tight ? 0.72 : 0.71, 0.5], scale: kind === 'cards' ? 0.86 : 1, pool: [0.72, 0.52, 3.2], quiet: [0.7, -0.7, 0.27] }} />
      <span className="glint" />
      {open && <Link to={`/products/${slug}`} tabIndex={-1} aria-hidden="true" className="absolute inset-0 z-20" />}
      <div className={clsx('relative z-10 flex flex-col items-start p-7 sm:p-9 xl:p-11', !stack && 'xl:absolute xl:left-0 xl:top-0 xl:h-full xl:w-[320px] xl:pr-0', light ? 'text-bone' : 'text-coal')}>
        <Glyph slug={slug} className="h-14 w-14 -translate-x-1" tone={tone} />
        <h3 className="t-card mt-5 xl:!text-[2.150rem]">{open ? <Link to={`/products/${slug}`}>{p.name}</Link> : p.name}</h3>
        <p className={clsx('mt-3 max-w-[30ch] text-[18px] leading-[1.45] tracking-[-0.014em]', light ? 'text-bone/90' : 'text-[#43362e]', tight ? 'xl:max-w-[19ch]' : !stack && 'xl:max-w-[22ch]')}>{p.plain}</p>
        {open && <span className="cutbtn sm relative z-30 mt-6 text-bone xl:mt-auto" style={{ '--bg': '#16100e', '--bg-h': '#33251f' } as never}>See how it works <Arrow className="h-4 w-4" /></span>}
      </div>
      <div className={clsx('pointer-events-none absolute left-1/2 -translate-x-1/2 transition-transform duration-700 ease-[cubic-bezier(.22,1,.36,1)] group-hover:-translate-y-2', open ? 'top-[318px]' : 'top-[266px]', stack ? 'xl:top-[284px]' : clsx('xl:left-auto xl:top-[62px] xl:translate-x-0', tight ? 'xl:right-[22px]' : 'xl:right-[7%]'))} aria-hidden="true" {...({ inert: '' } as object)}>
        <Device pose={pose} size={tight ? 650 : 700} brand={own.name ? own : BRANDS[brand]} lean={6} sway={8} from={36}><S /></Device>
      </div>
    </li>
  )
}

export default function ProductGrid() {
  return (
    <section id="products" className="sec scroll-mt-16">
      <div className="wrap">
        <Head title="Six products. Launch one or run them all."><strong>Each one carries your brand.</strong> Players keep one account and one balance across everything you switch on.</Head>
        <ul className="mt-12 grid gap-3 md:grid-cols-2 lg:mt-16 lg:gap-4 xl:grid-cols-12">{CARDS.map((c) => <ProductCard key={c.slug} {...c} />)}</ul>
      </div>
    </section>
  )
}
