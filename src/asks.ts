/**
 * Questions we can’t answer on the page, because the answer depends on the operator’s products and countries. Each link
 * opens the demo form with the question already written, in the visitor’s own words and still theirs to edit.
 */
export const ASKS = {
  brand: 'Which emails, receipts and payment pages carry my brand?',
  balance: 'Can players use one balance across several products?',
  checks: 'Which age, identity and location checks are included for my countries?',
  licence: 'Which licence would I need, and who would hold it?',
  countries: 'Can you support the countries I’ve listed?',
  suppliers: 'Which payment methods and game suppliers could I use in my countries?',
  terms: 'What would my setup cost, how long would it take, and what support is included?',
  agents: 'Which AI agents work with Turbo MCP today?',
  access: 'How can I limit what an AI agent sees?',
  data: 'Which player records does Turbo MCP share with an agent?',
  mcp: 'I’d like to see Turbo MCP. The first task I’d try is ',
  price: 'How are prediction market prices set?',
  odds: 'Who would supply my odds?',
  live: 'Which sports, if any, have live betting?',
  studios: 'Which game studios could I offer?',
  games: 'Which game versions would I get?',
  stock: 'Who supplies, stores and ships the collectibles?',
  draws: 'How are the numbers drawn, and who has tested the method?',
  prizes: 'Who covers the top prize?',
  tables: 'Can my poker tables be shared with other brands?',
  fairplay: 'Which checks do you have for bots and cheating?',
} as const
export type Ask = keyof typeof ASKS

/** /demo, with a product ticked and a question started when there is one. */
export const demo = ({ product, ask }: { product?: string; ask?: Ask } = {}) => {
  const q = [product && `product=${product}`, ask && `ask=${ask}`].filter(Boolean).join('&')
  return q ? `/demo?${q}` : '/demo'
}
export type Question = { q: string; a: string; ask?: Ask; link?: string }
