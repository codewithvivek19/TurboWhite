import type { ReactNode } from 'react'

/** The whole offer in three sentences, set large and centred, with the real objects standing in the line. */
const Thing = ({ k, children }: { k: string; children: ReactNode }) => <span className="whitespace-nowrap"><img src={`/photo/obj/${k}.webp`} alt="" width={640} height={640} loading="lazy" className="max-md:hidden mx-[.06em] -mt-[.18em] inline-block h-[1.25em] w-[1.25em] object-contain" /><span className="max-md:hidden">&nbsp;</span>{children}</span>
export default function Lines() {
  return (
    <section aria-label="What you can launch" className="sec !pb-0 lg:!pb-12">
      <div className="wrap space-y-8 text-balance text-center text-[clamp(1.5rem,6.6vw,1.875rem)] font-medium leading-[1.24] tracking-[-0.034em] md:text-[2.25rem] lg:space-y-[52px]">
        <p>Open a <Thing k="chip">casino</Thing>, a <Thing k="football">sportsbook</Thing> <br className="max-md:hidden" />or your own <Thing k="yes">prediction markets</Thing></p>
        <p>Add <Thing k="pack">pack ripping</Thing>, <Thing k="lotto">a lottery</Thing> <br className="max-md:hidden" />or <Thing k="ace">poker</Thing> when you’re ready</p>
        <p>You bring the name and the players. <br className="max-md:hidden" />Turbo provides the software.</p>
      </div>
    </section>
  )
}
