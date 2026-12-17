// ─────────────────────────────────────────────────────────────
// All site copy lives here. Structure mirrors the axis.inc homepage,
// rewritten in the Turbo White Label voice.
// ⚠️  STATS + PARTNER NAMES are placeholders — replace with verified
//     Turbo numbers / signed partners before going live.
// ─────────────────────────────────────────────────────────────

export const announcement = {
  tag: 'New',
  text: 'Turbo MCP / the operator layer is live.',
  cta: 'See the work',
}

export const nav = {
  links: ['Products', 'System', 'MCP', 'FAQ'],
  login: 'Read docs',
  sales: 'Book a call',
}

export const megaMenu = {
  verticals: [
    { t: 'Prediction Markets', d: 'Compliant, liquidity provided, every market under your control.' },
    { t: 'Casino Platform', d: 'Launch a whole casino, not just a lobby. Bonuses and campaigns included.' },
    { t: 'Pack Ripping', d: 'Provably fair live reveals, inventory and fulfilment.' },
    { t: 'Poker', d: 'Tables, tournaments, rake rules and a lobby you own.' },
    { t: 'Sportsbook & Lottery', d: 'In-play markets, branded draws and courier products.' },
  ],
  infrastructure: [
    { t: 'Payments', d: 'Cards, ACH, open banking and stablecoin rails.' },
    { t: 'Aggregation', d: 'Every provider and PSP behind one integration.' },
    { t: 'Wallets & Ledger', d: 'Double-entry balances per player and currency.' },
    { t: 'Auth & Compliance', d: 'Verified identity and KYC across every product.' },
  ],
  ai: {
    t: 'Turbo MCP',
    d: 'Your agents help run everything your team touches. Campaigns, bonuses, fraud queues, segments, reporting.',
    models: ['OpenAI', 'Claude', 'Gemini', 'Grok', 'DeepSeek'],
    foot: 'Open protocol, any agent.',
  },
}

export const hero = {
  eyebrow: 'Turbo white label / 001',
  title: 'The house behind the house.',
  pre: 'The entire real-money stack for',
  words: ['prediction markets', 'online casinos', 'sportsbooks', 'poker rooms', 'pack ripping'],
  sub: 'A real-money operating system for teams building the next place people play, trade, collect and come back to.',
  primary: 'Build with Turbo',
  secondary: 'See the system',
}

export const stats = [
  { v: 1, prefix: '0', suffix: '1', label: 'One operator layer', decimals: 0 },
  { v: 6, prefix: '0', suffix: '6', label: 'Real-money worlds', decimals: 0 },
  { v: 24, prefix: '2', suffix: '4', label: 'Control, every day', decimals: 0 },
]

// Capability marquee (swap for licensed partner logos when cleared)
export const rails = [
  'Slots', 'Live dealer', 'Table games', 'Crash', 'Cards', 'ACH', 'Open banking',
  'Stablecoin rails', 'KYC', 'AML screening', 'Geo-fencing', 'Double-entry ledger',
  'Provably fair', 'In-play odds', 'Order books', 'Rake engine',
]

export const productTabs = {
  Products: [
    { t: 'Online casino', d: 'A whole casino, with your name on the door.', k: '01' },
    { t: 'Prediction markets', d: 'Questions in. Markets out. You set the rules.', k: '02' },
    { t: 'Sportsbook', d: 'Every line, live and yours.', k: '03' },
    { t: 'Lottery', d: 'Branded draws with a clean resolution layer.', k: '04' },
    { t: 'Poker platform', d: 'Tables, tournaments, one player identity.', k: '05' },
    { t: 'Pack ripping', d: 'Open, prove, vault, fulfil.', k: '06' },
  ],
  Infrastructure: [
    { t: 'Payments', d: 'Cards, ACH, open banking and stablecoin rails — routed, retried and reconciled for you.', k: '01' },
    { t: 'Aggregation', d: 'Every game provider and PSP behind one integration and one contract surface.', k: '02' },
    { t: 'Wallets & Ledger', d: 'Double-entry balances per player and per currency. Every cent explained.', k: '03' },
    { t: 'Auth & Compliance', d: 'Verified identity, KYC and AML across every product from a single profile.', k: '04' },
    { t: 'Multi-tenant', d: 'Run many brands from one control plane, each with its own skin, rules and limits.', k: '05' },
    { t: 'Global deploys', d: 'Region-pinned data and edge delivery so every market feels local.', k: '06' },
  ],
  Operations: [
    { t: 'Turbo MCP', d: 'Agents that draft campaigns, tune bonuses and clear fraud queues — with you approving every move.', k: '01' },
    { t: 'Campaigns & bonuses', d: 'Free spins, deposit matches, missions and tournaments configured in minutes.', k: '02' },
    { t: 'Fraud queues', d: 'Risk signals, velocity rules and case management in one review surface.', k: '03' },
    { t: 'Segments', d: 'Slice players by value, behaviour and geography — then act on it live.', k: '04' },
    { t: 'Reporting', d: 'GGR, NGR, handle and retention in real time, exportable to your warehouse.', k: '05' },
    { t: 'Responsible play', d: 'Limits, cool-offs and self-exclusion built into every product by default.', k: '06' },
  ],
}

export const platform = {
  title: 'A system that knows what to do next.',
  tabs: [
    {
      k: 'Markets', h: 'A market in one click.',
      d: 'Type a question, name the resolution source, set the close time, publish. Turbo renders the order book, the price chart and the resolution workflow. Your players set the price. You own the market and its rules.',
      chips: ['One-click', 'Yes / No', 'Multi-outcome', 'Order book', 'Resolution'],
    },
    {
      k: 'Packs', h: 'Rip live. Prove every pull.',
      d: 'Stock inventory, set odds per tier and go live. Every reveal is provably fair and every pull flows straight into fulfilment — vault, ship or sell back.',
      chips: ['Provably fair', 'Tiered odds', 'Live reveal', 'Vault', 'Fulfilment'],
    },
    {
      k: 'Launch', h: 'Brand kit in. Platform out.',
      d: 'Drop your logo, colours and domain. Turbo themes every surface — lobby, cashier, emails, receipts — and ships a production stack on your URL in minutes, not quarters.',
      chips: ['Theming', 'Custom domain', 'Licensing', 'Sandbox', 'Go live'],
    },
    {
      k: 'Players', h: 'One wallet. Every product.',
      d: 'A single verified identity and balance follows each player across casino, markets, poker and packs. Segments, limits and rewards update in real time.',
      chips: ['Single wallet', 'KYC once', 'Segments', 'Limits', 'Rewards'],
    },
  ],
}

export const rail = {
  eyebrow: 'The machinery',
  title: 'The hard parts, already connected.',
  body: 'Payments, aggregation, wallets and compliance sit underneath the experience. Your team works in one place. Your customers see your world.',
  nodes: ['Cards', 'ACH', 'Open banking', 'Stablecoins', 'Ledger', 'KYC', 'AML', 'PSP routing'],
}

export const mcp = {
  eyebrow: 'Turbo MCP',
  title: 'Let the agents work the floor.',
  body: 'Campaigns, bonuses, fraud queues, segments and reporting through an open protocol. Keep the approvals. Lose the busywork.',
  models: ['OpenAI', 'Claude', 'Gemini', 'Grok', 'DeepSeek'],
  foot: 'Open protocol, any agent.',
}

export const solutions = {
  title: 'One engine. Different worlds.',
  items: [
    { t: 'Online casino', d: 'Slots, live dealer and table games from top providers, on one wallet.', poster: 'casino', artFocus: [68, 76] },
    { t: 'Prediction markets', d: 'Rename, re-image, hide and merge markets with full operator control.', poster: 'markets', artFocus: [52, 76] },
    { t: 'Poker platform', d: 'Cash games and tournaments with rake config and a themeable lobby.', poster: 'poker', artFocus: [52, 81] },
    { t: 'Pack ripping', d: 'Provably fair live reveals, inventory and fulfilment tooling.', poster: 'packs', artFocus: [66, 75] },
  ],
}

// ⚠️ placeholder: replace with Turbo's real booking link or sales inbox
export const contactHref = 'mailto:hello@turbowhitelabel.com'

export const cta = {
  title: 'Make your own house rules.',
  body: 'Bring the idea. Turbo brings the rails, the controls and the room to grow.',
  primary: 'Start a conversation',
  secondary: 'View the system',
}

export const faq = [
  { q: 'What does “white label” mean at Turbo?', a: 'Every surface — lobby, cashier, emails, receipts, domain — carries your brand. Turbo stays invisible to your players.' },
  { q: 'How fast can we go live?', a: 'A sandbox is ready the moment you sign up. Production timing depends on licensing in your target markets; the platform itself deploys in minutes.' },
  { q: 'Do we need our own licence?', a: 'It depends on vertical and jurisdiction. Our compliance team maps the requirements with you and plugs into your licence or a partner licence where available.' },
  { q: 'Which payment rails are supported?', a: 'Cards, ACH, open banking and stablecoin rails, all reconciled into a double-entry ledger per player and currency.' },
  { q: 'Can AI agents really operate the platform?', a: 'Turbo MCP lets any MCP-compatible agent draft campaigns, tune bonuses and triage fraud. Sensitive actions always wait for human approval.' },
]

export const footer = {
  status: 'All systems operational',
  cols: {
    Products: ['Online casino', 'Prediction markets', 'Sportsbook', 'Lottery', 'Poker platform', 'Pack ripping'],
    Platform: ['Multi-tenant', 'Global deploys', 'Analytics', 'KYC & compliance', 'Coverage'],
    Developers: ['Documentation', 'API reference', 'SDKs', 'Sandbox', 'Status'],
    Company: ['About', 'Careers', 'Security', 'Licensing', 'Press'],
    Legal: ['Terms of Use', 'Privacy Policy', 'Data Retention', 'Responsible Gaming', 'AML Policy'],
  } as Record<string, string[]>,
  copy: '© 2026 Turbo White Label',
  socials: ['LinkedIn', 'GitHub', 'X', 'Instagram'],
}
