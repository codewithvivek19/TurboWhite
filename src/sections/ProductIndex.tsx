import { Link } from 'react-router-dom'
import { products } from '../products'
import { Arrow } from '../components/ui/Btn'
import Reveal from '../components/ui/Reveal'

/** Every product, side by side, each one a door to its own page. */
export default function ProductIndex() {
  return (
    <section id="products" className="py-24 md:py-32">
      <div className="wrap">
        <div className="grid gap-6 lg:grid-cols-[1fr_0.8fr] lg:items-end lg:gap-16">
          <h2 className="h-section max-w-[14ch]">Every way to play, ready to launch.</h2>
          <p className="lead max-w-[34rem]">Six real-money products on one platform. Launch one, or run them all on the same wallet, the same players and the same back office.</p>
        </div>

        <ul className="mt-12 grid grid-cols-2 gap-x-4 gap-y-10 sm:gap-x-6 sm:gap-y-12 lg:mt-16 lg:grid-cols-3">
          {products.map((p, i) => (
            <li key={p.slug}>
              <Reveal delay={(i % 3) * 0.06}>
                <Link to={`/products/${p.slug}`} className="group block">
                  <span className="frame-night block aspect-[4/5] sm:aspect-[5/6] max-sm:rounded-xl">
                    <img
                      src={p.poster.replace('.webp', '-480.webp')}
                      srcSet={`${p.poster.replace('.webp', '-480.webp')} 480w, ${p.poster} 960w`}
                      sizes="(min-width: 1024px) 380px, (min-width: 640px) 46vw, 92vw"
                      alt=""
                      width={480}
                      height={600}
                      loading="lazy"
                      decoding="async"
                      className="h-full w-full object-cover transition-transform duration-700 ease-[cubic-bezier(.22,1,.36,1)] group-hover:scale-[1.03]"
                    />
                  </span>
                  <span className="mt-4 flex items-start justify-between gap-4 sm:mt-5">
                    <span>
                      <span className="block text-[18px] font-medium leading-tight tracking-[-0.02em] text-coal sm:text-[clamp(1.3rem,1.8vw,1.6rem)]">{p.name}</span>
                      <span className="mt-1.5 block text-[15px] leading-snug text-soft sm:text-[17px] sm:leading-relaxed">{p.short}</span>
                    </span>
                    <span className="mt-0.5 hidden h-10 w-10 shrink-0 sm:grid place-items-center rounded-full bg-sand text-coal transition-colors duration-300 group-hover:bg-brand">
                      <Arrow className="h-4 w-4" />
                    </span>
                  </span>
                </Link>
              </Reveal>
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}
