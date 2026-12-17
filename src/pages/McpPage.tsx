import { useEffect } from 'react'
import { mcpPage } from '../products'
import { faq } from '../content'
import { AgentWordmark } from '../components/ui/AgentLogo'
import { Cta, Faq } from '../sections/Closing'
import { Block, Columns, PageHead, SubNav } from './ProductPage'

const NAMES: Record<string, string> = { openai: 'OpenAI', claude: 'Claude', gemini: 'Gemini', grok: 'Grok', deepseek: 'DeepSeek' }

export default function McpPage() {
  useEffect(() => { document.title = 'Turbo MCP · Turbo White Label' }, [])
  const m = mcpPage
  return (
    <article>
      <PageHead
        crumb={{ label: 'Platform', to: '/#platform' }}
        name={m.name}
        headline={m.headline}
        intro={m.intro}
        poster={m.poster}
        secondary={{ label: 'What agents can do', to: '#jobs' }}
      />
      <SubNav items={[
        { id: 'jobs', label: 'What agents can do' },
        { id: 'safety', label: 'Safety' },
        { id: 'agents', label: 'Supported agents' },
        { id: 'faq', label: 'FAQ' },
      ]} />

      <Block id="jobs" title="The busywork, handed to agents." lead="Agents use the same tools your team does, through one open protocol. They prepare the work; people sign it off.">
        <dl className="grid gap-x-10 border-t border-line sm:grid-cols-2 lg:grid-cols-3">
          {m.jobs.map((j) => (
            <div key={j.t} className="border-b border-line py-7">
              <dt className="h-card">{j.t}</dt>
              <dd className="body-copy mt-2">{j.d}</dd>
            </div>
          ))}
        </dl>
      </Block>

      <Block id="safety" tone="sand" title="Agents draft. People approve.">
        <Columns items={m.safety} />
      </Block>

      <Block id="agents" title="Works with the agent you already use." lead="Turbo MCP speaks the open Model Context Protocol, so any compatible agent can connect.">
        <ul className="grid grid-cols-2 gap-px overflow-hidden rounded-2xl bg-line sm:grid-cols-3 lg:grid-cols-5">
          {m.models.map((k) => (
            <li key={k} className="grid h-28 place-items-center bg-bone px-6">
              <AgentWordmark name={NAMES[k]} className="h-6 [filter:brightness(0)] opacity-80 md:h-7" />
            </li>
          ))}
        </ul>
      </Block>

      <Faq items={[faq[4], { q: 'Can an agent move money on its own?', a: 'No. Anything that moves money, changes limits or contacts players is saved as a draft until a person on your team approves it.' }, { q: 'What can an agent see?', a: 'Only the tools and data you grant it. Access is scoped per agent and every request is logged.' }]} title="Questions about Turbo MCP" />

      <Cta title="Put agents to work on your floor." body="We’ll connect your agent to a sandbox so your team can see what it drafts before anything goes live." />
    </article>
  )
}
