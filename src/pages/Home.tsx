import { useEffect } from 'react'
import HomeHero from '../sections/HomeHero'
import ProductGrid from '../sections/ProductGrid'
import Split from '../sections/Split'
import Layers from '../sections/Layers'
import BackOffice from '../sections/BackOffice'
import { Agents } from '../sections/Launch'
import Launch from '../sections/Posters'
import { Cta, Faq } from '../sections/Closing'

export default function Home() {
  useEffect(() => { document.title = 'Turbo White Label · Launch your own casino, sportsbook or prediction market' }, [])
  return (
    <>
      <HomeHero />
      <ProductGrid />
      <Split />
      <Layers />
      <BackOffice />
      <Launch />
      <Agents />
      <Faq />
      <Cta />
    </>
  )
}
