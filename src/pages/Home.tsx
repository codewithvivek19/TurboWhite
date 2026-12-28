import HomeHero from '../sections/HomeHero'
import Lines from '../sections/Lines'
import ProductGrid from '../sections/ProductGrid'
import Layers from '../sections/Layers'
import BackOffice from '../sections/BackOffice'
import { Agents } from '../sections/Launch'
import Launch from '../sections/Posters'
import { Cta, Questions } from '../sections/Closing'
import { useMeta } from '../lib/meta'

export default function Home() {
  useMeta('Turbo White Label: software for casinos, sportsbooks and prediction markets', 'White-label software for casinos, sportsbooks and prediction markets. See the products, what Turbo provides, what you decide and how a launch works.')
  return (
    <>
      <HomeHero />
      <Lines />
      <ProductGrid />
      <Layers />
      <BackOffice />
      <Agents />
      <Launch />
      <Questions />
      <Cta />
    </>
  )
}
