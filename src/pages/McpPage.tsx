import { useEffect, useState } from 'react'
import clsx from 'clsx'
import { Lock } from 'lucide-react'
import { mcpPage } from '../products'
import { faq } from '../content'
import { lit } from '../lib/lit'
import type { Brand } from '../lib/brand'
import Device from '../components/demo/Device'
import Approvals from '../components/demo/Approvals'
import DotField from '../components/brand/DotField'
import Sketch, { type SketchName } from '../components/brand/Sketch'
import ShellCanvas from '../components/brand/ShellCanvas'
import { Agents, Steps } from '../sections/Launch'
import { Cta, Faq } from '../sections/Closing'
import { Block, PageHead } from './ProductPage'

const TURBO: Brand = { name: 'Turbo', acc: '#f07004', mark: 'letter', dark: true }
const ART: SketchName[] = ['promo', 'bonus', 'fraud', 'segment', 'limit', 'support']
const PATH = [
  { t: 'Ask', d: 'Your team writes the request in plain words, in the agent they already use.' },
  { t: 'Prepare', d: 'The agent reads only the data you allowed and builds a draft in the back office.' },
  { t: 'Approve', d: 'A person sees the cost, the players affected and the evidence, then decides.' },
  { t: 'Record', d: 'The request, the draft and the decision are kept together in the log.' },
]

export default function McpPage() {
  useEffect(() => { document.title = 'Turbo MCP · Turbo White Label' }, [])
  const m = mcpPage
  const [job, setJob] = useState(0)
  return (
    <article>
      <PageHead title="Agents do the work. You say yes." lead="Turbo MCP connects AI agents to your back office." body="They draft campaigns, review fraud and pull reports. Anything that touches money waits for a person to approve it." secondary={{ label: 'What agents can do', to: '#jobs' }}>
        <Device pose={{ x: 4, y: -21, z: 5 }} size={694} brand={TURBO} turn from={60}><Approvals /></Device>
      </PageHead>

      <div className="pt-[clamp(5rem,10vw,9.500rem)]"><Agents page /></div>

      {/* six jobs, one board */}
      <section id="jobs" className="relative overflow-hidden bg-night py-[clamp(5rem,10vw,9.500rem)] text-bone">
        <ShellCanvas className="absolute inset-x-0 bottom-0 h-[60%] w-full" wide={{ center: [0.5, -0.55], scale: 1.15, dark: 1, fade: [0, -1, 0.42], light: [0, 0.9] }} />
        <div className="wrap relative">
          <div className="grid gap-6 lg:grid-cols-[1.25fr_1fr] lg:items-end lg:gap-16">
            <h2 className="t-section max-w-[14ch]">The busywork, handed over.</h2>
            <p className="copy-lg max-w-[32rem] !text-bone/85"><strong className="!text-bone">Agents use the same tools your team does.</strong> They prepare the work. People sign it off.</p>
          </div>
          <ul className="mt-10 grid border-l border-t border-white/25 bg-night sm:grid-cols-2 lg:mt-14 lg:grid-cols-3" onPointerLeave={() => setJob(0)}>
            {m.jobs.map((j, i) => (
              <li key={j.t} {...lit} onPointerEnter={(e) => e.pointerType === 'mouse' && setJob(i)} className="lit relative flex flex-col gap-8 overflow-hidden border-b border-r border-white/25 p-6 sm:min-h-[300px] sm:justify-between sm:p-8">
                <span className={clsx('pointer-events-none absolute inset-0 -z-10 transition-opacity duration-700', job === i ? 'opacity-100' : 'opacity-0')} aria-hidden="true">
                  <span className="absolute inset-0 bg-[radial-gradient(90%_80%_at_50%_0%,rgba(255,140,40,.46),rgba(240,90,4,.15)_48%,transparent_78%)]" /><span className="dots absolute inset-0 text-[#ff8a2b] opacity-70 [mask-image:linear-gradient(180deg,#000,transparent_62%)]" /><span className="absolute inset-x-0 top-0 h-[2px] bg-[#ffb066] shadow-[0_0_22px_4px_rgba(255,130,30,.9)]" />
                </span>
                <Sketch k={ART[i]} on={job === i} className="h-[72px] w-[72px] lg:h-[88px] lg:w-[88px]" />
                <div><h3 className="t-card">{j.t}</h3><p className="mt-3 max-w-[34ch] text-[17.500px] leading-[1.45] text-bone/85">{j.d}</p></div>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <Block id="path" title="Every request takes the same four steps."><Steps items={PATH} /></Block>
      <Access />
      <Faq items={[{ q: 'Can an agent move money on its own?', a: 'No. Anything that moves money, changes limits or contacts players is saved as a draft until a person on your team approves it.' }, { q: 'What can an agent see?', a: 'Only the tools and data you grant it. Access is scoped per agent and every request is logged.' }, { q: 'Which agents can connect?', a: 'Turbo MCP speaks the open Model Context Protocol, so any compatible agent can connect.' }, faq[4]]} title="Questions about Turbo MCP" />
      <Cta title="See an agent at work." body="We’ll show you what agents can draft in the back office, and how your team approves it." />
    </article>
  )
}

const TOOLS = [['Read reports', 'Numbers, never player documents'], ['Draft campaigns', 'Saved as drafts only'], ['Review fraud cases', 'Summaries and evidence'], ['Look up a player', 'History, limits and notes']]
/** Scoped access you can try: switch a tool off and the agent loses it. */
function Access() {
  const [on, setOn] = useState([true, true, true, false])
  const n = on.filter(Boolean).length
  return (
    <section id="safety" className="sec !pt-0">
      <div className="wrap">
        <div className="grid border border-coal bg-[#fffaf5] lg:grid-cols-2">
          <div className="relative isolate flex flex-col justify-between gap-12 overflow-hidden bg-[#ffd9ab] p-6 sm:p-10 lg:p-12">
            <DotField color="#d8430c" from="bottom" beat={n} className="absolute inset-0 -z-10 h-full w-full" />
            <h2 className="t-section max-w-[11ch]">You choose what it can touch.</h2>
            <p className="w-fit max-w-[26rem] bg-coal px-5 py-4 text-[18px] font-semibold leading-[1.35] tracking-[-0.02em] text-bone" aria-live="polite">{n ? `This agent can use ${n} of ${TOOLS.length} tools. It cannot see the rest.` : 'This agent is connected, and it can’t use anything.'}</p>
          </div>
          <ul className="max-lg:border-t max-lg:border-coal lg:border-l lg:border-coal">
            {TOOLS.map(([t, d], i) => (
              <li key={t} className="border-b border-[#d6c7b9]">
                <button type="button" role="switch" aria-checked={on[i]} onClick={() => setOn((o) => o.map((v, k) => (k === i ? !v : v)))} {...lit} className="lit flex w-full items-center justify-between gap-5 px-6 py-5 text-left sm:px-8 sm:py-6">
                  <span><span className="block text-[20px] font-bold tracking-[-0.03em]">{t}</span><span className="mt-0.5 block text-[16.500px] text-[#51453e]">{d}</span></span>
                  <span className={clsx('relative h-[34px] w-[60px] shrink-0 border-2 border-coal transition-colors duration-300', on[i] ? 'bg-brand' : 'bg-transparent')}><span className={clsx('absolute left-[3px] top-[3px] h-6 w-6 bg-coal transition-transform duration-300 ease-[cubic-bezier(.22,1,.36,1)]', on[i] && 'translate-x-[26px]')} /></span>
                </button>
              </li>
            ))}
            <li className="flex items-center justify-between gap-5 bg-coal px-6 py-6 text-bone sm:px-8"><span><span className="block text-[20px] font-bold tracking-[-0.03em]">Move money</span><span className="mt-0.5 block text-[16.500px] text-bone/80">Always waits for a person. There is no switch.</span></span><Lock className="h-7 w-7 shrink-0 text-[#ff9a3c]" strokeWidth={2.200} /></li>
          </ul>
        </div>
      </div>
    </section>
  )
}
