import { useTransform } from 'motion/react'
import type { ReactNode } from 'react'
import Btn, { Arrow } from '../components/ui/Btn'
import Stage, { Lift, useRise } from '../components/brand/Stage'
import Device from '../components/demo/Device'
import type { Brand } from '../lib/brand'
import { useMedia } from '../lib/media'

/** The same opening as the home page: words, then the phone climbing out of the dark into the light. */
export default function McpHead({ title, lead, to, secondary, brand, children }: { title: string; lead: string; to: string; secondary: { label: string; to: string }; brand: Brand; children: ReactNode }) {
  const small = useMedia('(max-width: 1023px)'), { rise, go, begin } = useRise(), level = useTransform(() => rise.get() * 0.9 + go.get() * 0.1)
  return (
    <header className="relative isolate overflow-hidden bg-[#0b0605] text-bone">
      <Stage rise={rise} go={go}>
        <div className="wrap relative z-20 pt-[108px] text-center lg:pt-[124px]">
          <h1 className="t-page mx-auto max-w-[18ch]">{title}</h1>
          <p className="hero-sub mx-auto mt-4 max-w-[34rem] text-pretty text-[17px] font-medium leading-[1.45] tracking-[-0.012em] text-bone">{lead}</p>
          <div className="mt-6 flex flex-wrap items-center justify-center gap-x-7 gap-y-2"><Btn to={to} size="lg" variant="light">Book a demo</Btn><a href={secondary.to} className="more">{secondary.label} <Arrow className="h-4 w-4 rotate-90" /></a></div>
        </div>
        <div className="relative mt-10 flex justify-center pb-24 lg:pb-32"><Lift rise={rise} go={go}><Device pose={small ? { x: 44, y: -24, z: -11 } : { x: 50, y: -34, z: -15 }} level={level} onReady={begin} size={small ? 530 : 620} brand={brand} turn lean={5} sway={0}>{children}</Device></Lift></div>
      </Stage>
      <div className="lip" aria-hidden="true" />
    </header>
  )
}
