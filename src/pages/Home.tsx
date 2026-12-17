import { useEffect } from 'react'
import Hero from '../sections/HeroIgnition'
import ProductIndex from '../sections/ProductIndex'
import ControlRoom from '../sections/ControlRoom'
import { Infrastructure, McpBand, Principles } from '../sections/Foundations'
import { Cta, Faq } from '../sections/Closing'

export default function Home() {
  useEffect(() => { document.title = 'Turbo White Label · The real-money platform behind your brand' }, [])
  return (
    <>
      <Hero />
      <ProductIndex />
      <ControlRoom />
      <Principles />
      <Infrastructure />
      <McpBand />
      <Faq />
      <Cta />
    </>
  )
}
