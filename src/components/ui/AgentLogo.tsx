/** Official marks and wordmarks for the agent models Turbo MCP works with (public/logos, MIT via @lobehub/icons). */
const SRC: Record<string, string> = {
  OpenAI: '/logos/openai.svg',
  Claude: '/logos/claude.svg',
  Gemini: '/logos/gemini.svg',
  Grok: '/logos/grok.svg',
  DeepSeek: '/logos/deepseek.svg',
}

/** Each brand's own accent, for the light its badge throws. */
export const BRAND_GLOW: Record<string, string> = {
  OpenAI: 'rgba(245,239,230,0.35)',
  Claude: 'rgba(217,119,87,0.55)',
  Gemini: 'rgba(100,140,255,0.5)',
  Grok: 'rgba(245,239,230,0.35)',
  DeepSeek: 'rgba(77,107,254,0.55)',
}

export default function AgentLogo({ name, className = 'h-4 w-4' }: { name: string; className?: string }) {
  const src = SRC[name]
  if (!src) return null
  return <img src={src} alt="" aria-hidden="true" draggable={false} className={`${className} shrink-0 select-none object-contain`} />
}

/** The brand's full wordmark (e.g. the OpenAI logotype), in paper white. */
export function AgentWordmark({ name, className = 'h-4' }: { name: string; className?: string }) {
  const key = name.toLowerCase()
  return <img src={`/logos/${key}-text.svg`} alt={name} draggable={false} className={`${className} w-auto shrink-0 select-none`} />
}
