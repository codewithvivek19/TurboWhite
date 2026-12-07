/** Official marks for the agent models Turbo MCP works with (public/logos, MIT via @lobehub/icons). */
const SRC: Record<string, string> = {
  OpenAI: '/logos/openai.svg',
  Claude: '/logos/claude.svg',
  Gemini: '/logos/gemini.svg',
  Grok: '/logos/grok.svg',
  DeepSeek: '/logos/deepseek.svg',
}

export default function AgentLogo({ name, className = 'h-4 w-4' }: { name: string; className?: string }) {
  const src = SRC[name]
  if (!src) return null
  return <img src={src} alt="" aria-hidden="true" draggable={false} className={`${className} shrink-0 select-none object-contain`} />
}
