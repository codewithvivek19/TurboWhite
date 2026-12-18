// ─────────────────────────────────────────────────────────────
// Product pages. One entry per product; /products/:slug renders it.
// Copy describes what the platform does. It makes no numeric claims —
// add verified figures here once Turbo has them.
// ─────────────────────────────────────────────────────────────

export type Item = { t: string; d: string }
export type Product = {
  slug: string
  name: string
  /** one line for menus and cards */
  short: string
  /** the page's promise, under the name */
  headline: string
  /** one sentence for someone new to the category */
  plain: string
  /** fact strip: label, value */
  facts: Item[]
  intro: string
  poster: string
  highlights: Item[]
  steps: Item[]
  capabilities: { group: string; items: Item[] }[]
  faq: { q: string; a: string }[]
}

const P = (k: string) => `/graphics/worlds/${k}.webp`

export const products: Product[] = [
  {
    slug: 'prediction-markets',
    name: 'Prediction markets',
    short: 'Questions in, markets out. You set the rules.',
    headline: 'Markets on anything, run under your rules.',
    plain: 'Players trade yes or no on real events. The price shows what the crowd expects.',
    facts: [
      { t: 'What players do', d: 'Buy and sell yes or no on an outcome' },
      { t: 'How you earn', d: 'A fee on each trade' },
      { t: 'What you control', d: 'Questions, sources, fees and limits' },
      { t: 'A good fit for', d: 'Brands with an informed, opinionated audience' },
    ],
    intro:
      'Launch yes/no and multi-outcome markets on your own brand. You write the question, name the resolution source and set the close. Turbo runs the order book, the price chart, settlement and payouts.',
    poster: P('products-markets'),
    highlights: [
      { t: 'A market in one step', d: 'Type the question, pick a resolution source and a close time, then publish. The order book, price history and resolution workflow are set up for you.' },
      { t: 'You stay in charge', d: 'Rename, re-image, hide, merge or pause any market. Set limits per market, per segment or per player.' },
      { t: 'Resolution you can audit', d: 'Every market carries its source and its rules. Resolution, disputes and payouts follow one recorded workflow.' },
    ],
    steps: [
      { t: 'Draft', d: 'Write the question and its outcomes, and attach the source that will settle it.' },
      { t: 'Set the rules', d: 'Choose fees, exposure limits, close time and which regions can trade.' },
      { t: 'Publish', d: 'The market appears in your lobby. Players trade against the order book and set the price.' },
      { t: 'Resolve and pay', d: 'When the source reports, the market settles and winnings land in the player wallet.' },
    ],
    capabilities: [
      { group: 'Markets', items: [
        { t: 'Yes / no markets', d: 'Binary contracts priced between 0 and 1.' },
        { t: 'Multi-outcome markets', d: 'Elections, awards, brackets: many outcomes, one market.' },
        { t: 'Collections', d: 'Group markets by topic, event or season for the lobby.' },
        { t: 'Scheduling', d: 'Open, close and resolve on a timetable you set.' },
      ] },
      { group: 'Trading', items: [
        { t: 'Order book', d: 'Live bids and asks with depth and price history.' },
        { t: 'Order types', d: 'Limit and market orders, with cancel and amend.' },
        { t: 'Positions', d: 'Players see their holdings, average price and P&L.' },
        { t: 'Fees', d: 'Set trading fees per market or per collection.' },
      ] },
      { group: 'Control and risk', items: [
        { t: 'Exposure limits', d: 'Cap stakes per market, per player or per segment.' },
        { t: 'Eligibility', d: 'Restrict markets by region, age check and KYC level.' },
        { t: 'Pause, hide, void', d: 'Step in on any market at any time, with a reason on record.' },
        { t: 'Audit trail', d: 'Every edit, trade and settlement is logged.' },
      ] },
    ],
    faq: [
      { q: 'Who sets the prices?', a: 'Your players do, by trading on the order book. You set fees, limits and eligibility.' },
      { q: 'Can we run markets in regulated jurisdictions?', a: 'That depends on the jurisdiction and your licence. Our compliance team maps the requirements with you before launch.' },
      { q: 'Do markets share a wallet with our other products?', a: 'Yes. Players use one verified identity and one balance across markets, casino, poker and packs.' },
    ],
  },
  {
    slug: 'online-casino',
    name: 'Online casino',
    short: 'A whole casino, with your name on the door.',
    headline: 'A whole casino, not just a lobby.',
    plain: 'Slots, live dealers and table games, in a lobby you arrange.',
    facts: [
      { t: 'What players do', d: 'Play slots, tables and live dealer games' },
      { t: 'How you earn', d: 'The house edge, less bonuses and costs' },
      { t: 'What you control', d: 'Games, lobby, bonuses and limits' },
      { t: 'A good fit for', d: 'Operators who want the broadest catalogue' },
    ],
    intro:
      'Slots, live dealer and table games from leading studios, a lobby you design, the cashier, bonuses and campaigns. All of it runs on one wallet and one back office.',
    poster: P('products-casino'),
    highlights: [
      { t: 'A lobby you design', d: 'Arrange rows, tiles and collections per market. Promote what matters this week without a release.' },
      { t: 'One integration for every studio', d: 'Game providers come through Turbo aggregation, so adding a studio is a setting, not a project.' },
      { t: 'Promotions built in', d: 'Free spins, deposit matches, missions and tournaments are part of the platform from day one.' },
    ],
    steps: [
      { t: 'Choose the catalogue', d: 'Switch on the studios and games you want for each market.' },
      { t: 'Design the lobby', d: 'Set rows, tiles, search and collections, then apply your brand kit.' },
      { t: 'Plan promotions', d: 'Configure welcome offers, reloads and tournaments with their rules.' },
      { t: 'Go live', d: 'Launch on your domain with the cashier, KYC and limits already connected.' },
    ],
    capabilities: [
      { group: 'Games', items: [
        { t: 'Slots', d: 'Video slots, jackpots and megaways-style titles.' },
        { t: 'Live dealer', d: 'Roulette, blackjack, baccarat and game shows.' },
        { t: 'Table games', d: 'RNG tables with configurable limits.' },
        { t: 'Instant games', d: 'Crash, mines, plinko and other quick formats.' },
      ] },
      { group: 'Lobby', items: [
        { t: 'Rows and tiles', d: 'Drag to order, schedule by date, target by segment.' },
        { t: 'Search and filters', d: 'By studio, feature, volatility and theme.' },
        { t: 'Personal rails', d: 'Recently played and favourites for each player.' },
        { t: 'Per-market catalogue', d: 'Show only what is allowed where the player is.' },
      ] },
      { group: 'Player economy', items: [
        { t: 'Bonuses', d: 'Free spins, deposit matches and cashback with wagering rules.' },
        { t: 'Missions', d: 'Goals that reward play over days or weeks.' },
        { t: 'Tournaments', d: 'Leaderboards on any set of games.' },
        { t: 'Responsible play', d: 'Deposit limits, cool-offs and self-exclusion by default.' },
      ] },
    ],
    faq: [
      { q: 'Which game studios are available?', a: 'Studios are connected through Turbo aggregation. Availability depends on the markets you operate in; we confirm the list during onboarding.' },
      { q: 'Can we run different lobbies per country?', a: 'Yes. Each market can have its own catalogue, lobby layout, currency and promotions.' },
      { q: 'How are bonuses accounted for?', a: 'Bonus and cash balances are tracked separately in the ledger, with wagering progress per player.' },
    ],
  },
  {
    slug: 'sportsbook',
    name: 'Sportsbook',
    short: 'Every line, live and yours.',
    headline: 'Pre-match and in-play, under your brand.',
    plain: 'Betting before and during the match, with prices that move as it does.',
    facts: [
      { t: 'What players do', d: 'Bet on matches, before and during play' },
      { t: 'How you earn', d: 'The margin built into the odds' },
      { t: 'What you control', d: 'Sports, margins, limits and boosts' },
      { t: 'A good fit for', d: 'Brands with a sports audience' },
    ],
    intro:
      'Odds, bet slips and live in-play markets across major leagues and events. You control margins, limits and which sports to feature. Turbo handles the feeds, settlement and the player wallet.',
    poster: P('products-sportsbook'),
    highlights: [
      { t: 'Live from the first whistle', d: 'In-play markets update as the match moves, with suspension and settlement handled for you.' },
      { t: 'Your margins, your limits', d: 'Set margin by sport, league or market, and stake limits by player or segment.' },
      { t: 'A bet slip players like', d: 'Singles, multiples and bet builders in a slip that works on any screen.' },
    ],
    steps: [
      { t: 'Pick your sports', d: 'Choose leagues and markets to offer in each region.' },
      { t: 'Set your margins', d: 'Configure pricing and liability rules per sport.' },
      { t: 'Brand the book', d: 'Apply your colours, featured events and promotions.' },
      { t: 'Go live', d: 'Bets settle automatically and payouts land in the player wallet.' },
    ],
    capabilities: [
      { group: 'Markets', items: [
        { t: 'Pre-match', d: 'Match results, totals, handicaps and player props.' },
        { t: 'In-play', d: 'Live prices with automatic suspension on key events.' },
        { t: 'Outrights', d: 'Season winners, top scorers and tournament futures.' },
        { t: 'Bet builder', d: 'Combine selections from the same event.' },
      ] },
      { group: 'Trading and risk', items: [
        { t: 'Margin control', d: 'Per sport, league and market type.' },
        { t: 'Liability limits', d: 'Caps per event, per market and per player.' },
        { t: 'Player profiling', d: 'Stake factors for sharp or high-value accounts.' },
        { t: 'Settlement', d: 'Automatic results with manual override and audit.' },
      ] },
      { group: 'Experience', items: [
        { t: 'Bet slip', d: 'Singles, multiples and system bets.' },
        { t: 'Live centre', d: 'Scores and match state alongside the markets.' },
        { t: 'Cash out', d: 'Offer early settlement where you choose to.' },
        { t: 'Promotions', d: 'Free bets, odds boosts and acca insurance.' },
      ] },
    ],
    faq: [
      { q: 'Where do the odds come from?', a: 'From established data and odds feeds connected through Turbo. You set margins on top.' },
      { q: 'Can players use the same balance for casino and sport?', a: 'Yes. One wallet covers every product a player can access.' },
      { q: 'Do you support cash out?', a: 'Yes, and you decide which markets offer it.' },
    ],
  },
  {
    slug: 'lottery',
    name: 'Lottery',
    short: 'Branded draws with a clean resolution layer.',
    headline: 'Run your own draws, with clear results.',
    plain: 'Draws with prizes, prices and schedules you design.',
    facts: [
      { t: 'What players do', d: 'Buy tickets and check results' },
      { t: 'How you earn', d: 'Ticket sales, less prizes and costs' },
      { t: 'What you control', d: 'Ticket price, prizes and draw times' },
      { t: 'A good fit for', d: 'Brands that want a simple, regular event' },
    ],
    intro:
      'Branded draws and courier-model lottery products with transparent resolution and payouts. You set prices, prize tiers and schedules; Turbo records every draw and pays every winner.',
    poster: P('products-lottery'),
    highlights: [
      { t: 'Your draws, your schedule', d: 'Daily, weekly or one-off draws with the prize tiers you design.' },
      { t: 'Results anyone can check', d: 'Each draw is recorded and published so players can verify the outcome.' },
      { t: 'Payouts without paperwork', d: 'Winnings land in the player wallet as soon as a draw resolves.' },
    ],
    steps: [
      { t: 'Design the draw', d: 'Set ticket price, number format and prize tiers.' },
      { t: 'Schedule it', d: 'Pick sales windows, cut-off and draw time.' },
      { t: 'Sell tickets', d: 'Players buy from your lobby or app with their wallet balance.' },
      { t: 'Draw and pay', d: 'The draw is recorded, results are published, winners are paid.' },
    ],
    capabilities: [
      { group: 'Draws', items: [
        { t: 'Scheduled draws', d: 'Recurring draws on a fixed timetable.' },
        { t: 'Instant draws', d: 'Results the moment a ticket is bought.' },
        { t: 'Raffles', d: 'Fixed ticket pools with a single prize draw.' },
        { t: 'Courier products', d: 'Tickets for official lotteries where the law allows.' },
      ] },
      { group: 'Resolution', items: [
        { t: 'Draw records', d: 'Every draw stored with its inputs and result.' },
        { t: 'Results page', d: 'Published automatically for every draw.' },
        { t: 'Automatic payouts', d: 'Prizes credited to the wallet by tier.' },
        { t: 'Large-win review', d: 'Route big prizes through a manual check first.' },
      ] },
      { group: 'Control', items: [
        { t: 'Pricing', d: 'Ticket price and bundles per market.' },
        { t: 'Prize tiers', d: 'Fixed, pari-mutuel or rolling jackpots.' },
        { t: 'Sales cut-off', d: 'Close sales at a time you set before each draw.' },
        { t: 'Eligibility', d: 'Age, region and KYC checks on every ticket.' },
      ] },
    ],
    faq: [
      { q: 'What is a courier product?', a: 'Players buy tickets for official lotteries through your brand, and you purchase them on their behalf where the law allows.' },
      { q: 'Can we run a rolling jackpot?', a: 'Yes. Unclaimed top prizes can roll into the next draw by rule.' },
      { q: 'How do players check results?', a: 'Every draw has a public results page, and players see their tickets and winnings in their account.' },
    ],
  },
  {
    slug: 'poker',
    name: 'Poker',
    short: 'Tables, tournaments, one player identity.',
    headline: 'Tables and tournaments in a lobby you own.',
    plain: 'Cash tables and tournaments where players compete with each other.',
    facts: [
      { t: 'What players do', d: 'Join cash tables and tournaments' },
      { t: 'How you earn', d: 'A small share of each pot, or an entry fee' },
      { t: 'What you control', d: 'Stakes, rake, schedule and seating' },
      { t: 'A good fit for', d: 'Communities with regular players' },
    ],
    intro:
      'Cash games and tournaments with rake configuration, seating rules and a lobby themed to your brand. Players bring the same wallet and identity they use everywhere else on your platform.',
    poster: P('products-poker'),
    highlights: [
      { t: 'Cash games and tournaments', d: 'Run tables at every stake, plus sit-and-gos and scheduled tournaments.' },
      { t: 'Rake on your terms', d: 'Set rake and caps per game and stake, and reward regulars with rakeback.' },
      { t: 'Fair tables', d: 'Collusion and bot signals feed straight into your fraud queue for review.' },
    ],
    steps: [
      { t: 'Choose games', d: 'Pick variants, stakes and table sizes for each market.' },
      { t: 'Set the economy', d: 'Configure rake, caps, rakeback and tickets.' },
      { t: 'Build the schedule', d: 'Plan tournaments and freerolls in the calendar.' },
      { t: 'Open the tables', d: 'Players join from your lobby with their existing balance.' },
    ],
    capabilities: [
      { group: 'Games', items: [
        { t: "Texas Hold'em", d: 'No-limit and pot-limit at every stake.' },
        { t: 'Omaha', d: 'Four and five-card variants.' },
        { t: 'Sit and go', d: 'Tournaments that start when the table fills.' },
        { t: 'Scheduled tournaments', d: 'Guarantees, re-entries and late registration.' },
      ] },
      { group: 'Economy', items: [
        { t: 'Rake rules', d: 'Percentage and cap per game and stake.' },
        { t: 'Rakeback', d: 'Return a share of rake to players by tier.' },
        { t: 'Tickets', d: 'Tournament entries as rewards or promotions.' },
        { t: 'Freerolls', d: 'No-fee tournaments for acquisition and loyalty.' },
      ] },
      { group: 'Integrity', items: [
        { t: 'Collusion signals', d: 'Patterns between players flagged for review.' },
        { t: 'Bot detection', d: 'Timing and behaviour checks on every table.' },
        { t: 'Seating rules', d: 'Limit table hopping and same-network seating.' },
        { t: 'Hand history', d: 'Full records for disputes and audits.' },
      ] },
    ],
    faq: [
      { q: 'Is the player pool shared with other operators?', a: 'Your lobby and tables run under your brand. Liquidity options are discussed during onboarding.' },
      { q: 'Can we run our own tournament series?', a: 'Yes. Build the schedule, guarantees and prizes in the back office.' },
      { q: 'How are suspicious hands handled?', a: 'They are flagged into the fraud queue with the hand history attached, so your team can review and act.' },
    ],
  },
  {
    slug: 'pack-ripping',
    name: 'Pack ripping',
    short: 'Open, prove, vault, fulfil.',
    headline: 'Live pack openings, provably fair.',
    plain: 'Sealed packs of real collectibles, opened live on screen.',
    facts: [
      { t: 'What players do', d: 'Open packs, then keep, ship or sell back' },
      { t: 'How you earn', d: 'Pack sales, less stock and buy-backs' },
      { t: 'What you control', d: 'Stock, odds, price and buy-back rate' },
      { t: 'A good fit for', d: 'Card shops, collectors and creators' },
    ],
    intro:
      'Sell digital packs backed by real inventory. Every reveal is provably fair, every pull can be vaulted, shipped or sold back, and every step is tracked from stock to doorstep.',
    poster: P('products-packs'),
    highlights: [
      { t: 'Provably fair reveals', d: 'Odds are published and every pull can be verified by the player after the reveal.' },
      { t: 'Backed by real stock', d: 'Packs draw from your inventory, so every pull is something you hold.' },
      { t: 'Fulfilment built in', d: 'Players choose to vault, ship or sell back, and your team sees each order.' },
    ],
    steps: [
      { t: 'Stock the vault', d: 'Add inventory with grading details and value.' },
      { t: 'Build the packs', d: 'Set tiers, odds and price for each pack.' },
      { t: 'Go live', d: 'Players open packs with a live reveal in your lobby.' },
      { t: 'Fulfil', d: 'Ship, vault or buy back pulls from one queue.' },
    ],
    capabilities: [
      { group: 'Packs', items: [
        { t: 'Tiered odds', d: 'Common to grail, with odds per tier.' },
        { t: 'Live reveal', d: 'An opening moment players can share.' },
        { t: 'Limited drops', d: 'Packs with fixed supply and release times.' },
        { t: 'Pricing', d: 'Price per pack and per market.' },
      ] },
      { group: 'Proof', items: [
        { t: 'Published odds', d: 'Shown before every purchase.' },
        { t: 'Verifiable pulls', d: 'Players can check each result after the reveal.' },
        { t: 'Inventory link', d: 'Every pull maps to a real item in stock.' },
        { t: 'Audit trail', d: 'Every pack, pull and transfer recorded.' },
      ] },
      { group: 'Fulfilment', items: [
        { t: 'Vault', d: 'Keep items stored and tradeable.' },
        { t: 'Ship', d: 'Orders flow to your fulfilment partner.' },
        { t: 'Sell back', d: 'Instant buy-back at a rate you set.' },
        { t: 'Reserve levels', d: 'Alerts before a tier runs low.' },
      ] },
    ],
    faq: [
      { q: 'What does provably fair mean here?', a: 'The outcome of each pull is fixed before the reveal in a way the player can verify afterwards, so neither side can change it.' },
      { q: 'Do we need our own warehouse?', a: 'You need inventory and a fulfilment partner. Turbo tracks stock, vaulting and orders.' },
      { q: 'Can players trade their pulls?', a: 'Vaulted items can be kept, shipped or sold back. Trading between players is available on request.' },
    ],
  },
]

export const mcpPage = {
  slug: 'mcp',
  name: 'Turbo MCP',
  headline: 'Let your agents work the floor.',
  intro:
    'Turbo MCP connects AI agents to your back office through the open Model Context Protocol. Agents draft campaigns, tune bonuses, triage fraud queues and pull reports. Anything that touches money waits for a person to approve it.',
  poster: P('operations-mcp'),
  models: ['openai', 'claude', 'gemini', 'grok', 'deepseek'],
  jobs: [
    { t: 'Campaigns', d: 'Draft a reload for a segment, preview who gets it and what it costs, then send it for approval.' },
    { t: 'Bonuses', d: 'Suggest changes to wagering and caps based on how offers are performing.' },
    { t: 'Fraud queues', d: 'Summarise each case, attach the evidence and recommend an action.' },
    { t: 'Segments', d: 'Build player segments from plain-language descriptions.' },
    { t: 'Reporting', d: 'Answer questions about GGR, NGR, handle and retention from live data.' },
    { t: 'Support', d: 'Look up a player’s history so your team answers faster.' },
  ],
  safety: [
    { t: 'Approvals', d: 'Actions that move money or change limits are drafts until a person approves them.' },
    { t: 'Scoped access', d: 'Each agent gets only the tools and data you allow.' },
    { t: 'Full log', d: 'Every request, draft and approval is recorded with who did what.' },
  ],
}

export const infrastructure: (Item & { icon: string })[] = [
  { t: 'Payments', d: 'Cards, ACH, open banking and stablecoin rails, routed, retried and reconciled.', icon: '/graphics/rail-cards.png' },
  { t: 'Aggregation', d: 'Game studios and payment providers behind one integration.', icon: '/graphics/rail-psp-routing.png' },
  { t: 'Wallets and ledger', d: 'Double-entry balances per player and currency. Every cent explained.', icon: '/graphics/rail-ledger.png' },
  { t: 'Identity and compliance', d: 'KYC once, used across every product, with AML screening built in.', icon: '/graphics/rail-kyc.png' },
]

export const operations: Item[] = [
  { t: 'Multi-brand', d: 'Run many brands from one back office, each with its own look, rules and limits.' },
  { t: 'Campaigns and bonuses', d: 'Free spins, deposit matches, missions and tournaments set up in minutes.' },
  { t: 'Fraud queues', d: 'Risk signals, velocity rules and cases in one review screen.' },
  { t: 'Reporting', d: 'GGR, NGR, handle and retention in real time, exportable to your warehouse.' },
]

export const productBySlug = (s?: string) => products.find((p) => p.slug === s)

/** Only these products have an open page. The others keep their content here but send visitors to the product grid. */
const OPEN = ['prediction-markets']
export const hasPage = (slug?: string) => !!slug && OPEN.includes(slug)
