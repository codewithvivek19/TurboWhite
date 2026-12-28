import clsx from 'clsx'
import type { Brand } from '../lib/brand'
import { useMeta } from '../lib/meta'
import { demo, type Question } from '../asks'
import Approvals from '../components/demo/Approvals'
import Head from '../components/ui/Head'
import { Agents } from '../sections/Launch'
import { Cta, Questions } from '../sections/Closing'
import McpHead from '../sections/McpHead'

const TURBO: Brand = { name: 'Turbo', acc: '#f07004', mark: 'letter', dark: true }
const USES: { t: string; d: string }[] = [
  { t: 'Withdrawals', d: 'Account history. It’s used to suggest paying the player or asking for proof.' },
  { t: 'Offers', d: 'Player activity. It’s used to work out who the offer suits and what it’s worth in total.' },
  { t: 'Reports', d: 'Bets, wins and bonuses for the dates you name. Late results are pointed out.' },
]
const YOURS = [['Money', 'Paying or holding a withdrawal'], ['Offers', 'Sending a bonus or a free bet'], ['Messages', 'Contacting a player'], ['Reports', 'Sharing numbers with your team']]
const FAQ: Question[] = [
  { q: 'Which AI agents can I connect?', a: 'MCP stands for Model Context Protocol, an open standard for connecting AI tools to software. Some AI providers prohibit gambling use, so check yours first.', ask: 'agents', link: 'Ask about agents' },
  { q: 'Can I limit what an agent sees?', a: 'Settle this before you connect one. Ask us what can be switched on or off.', ask: 'access', link: 'Ask about access' },
  { q: 'What happens to my players’ data?', a: 'That depends on the agent you choose and its provider’s terms. Read them before you share player records.', ask: 'data', link: 'Ask about player data' },
]

export default function McpPage() {
  useMeta('Turbo MCP: AI agents for the back office', 'Turbo MCP connects an AI agent to your Turbo back office. See what it prepares, what information the examples use and what your team approves.')
  return (
    <article>
      <McpHead brand={TURBO} title="AI agents for your back office" lead="Turbo MCP connects an AI agent to your back office. Ask for a piece of work in plain words. The agent prepares a draft for your team to approve." to={demo({ ask: 'mcp' })} secondary={{ label: 'See three examples', to: '#agents' }}>
        <Approvals />
      </McpHead>

      <Agents page />

      <section id="jobs" className="sec relative isolate bg-night text-bone">
        <div className="wrap">
          <Head dark title="What these examples use">Each request needs different information from the back office.</Head>
          <ul className="mt-8 grid border-t border-white/25 lg:mt-10 lg:grid-cols-3">
            {USES.map((j, i) => (
              <li key={j.t} className={clsx('flex gap-6 border-white/20 py-7 lg:flex-col lg:py-10', i && 'max-lg:border-t lg:border-l lg:pl-10', i < 2 && 'lg:pr-10')}>
                <div><h3 className="t-card">{j.t}</h3><p className="mt-2 max-w-[36ch] text-[16px] leading-[1.5] text-bone/85">{j.d}</p></div>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section id="safety" className="sec relative isolate">
        <div className="wrap grid gap-10 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:gap-16">
          <Head className="!mx-0 !text-left [&_p]:!mx-0" title="Where your team decides">Your team has the final say on each of these.</Head>
          <dl className="border-t border-coal">
            {YOURS.map(([t, d]) => <div key={t} className="grid gap-x-8 gap-y-1 border-b border-[#cdbcae] py-5 sm:grid-cols-[180px_minmax(0,1fr)] sm:items-baseline"><dt className="text-[18px] font-semibold tracking-[-0.02em]">{t}</dt><dd className="text-[16px] text-[#453a34]">{d}</dd></div>)}
          </dl>
        </div>
      </section>

      <div className="[&>section]:!pt-0"><Questions items={FAQ} title="Questions about Turbo MCP" /></div>
      <Cta title="See Turbo MCP in a demo" body="Tell us which task you’d try first. Type a name to see the example apps change." to={demo({ ask: 'mcp' })} />
    </article>
  )
}
