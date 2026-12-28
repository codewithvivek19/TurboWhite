import type { Question } from './asks'

// ─────────────────────────────────────────────────────────────
// The six products. One entry each; /products/:slug renders it, in one shape for all.
// Every line says what the product is for in plain words. Payment methods, suppliers, licences, prices, timings and
// coverage are not stated anywhere, because nobody has confirmed them: see docs/client-review/round2/confirm.md.
// ─────────────────────────────────────────────────────────────

export type Item = { t: string; d: string }
export type Product = {
  slug: string
  name: string
  /** one line for the menu */
  short: string
  /** the card on the home page: what it is, then who it suits */
  card: string
  /** the page: what it is */
  what: string
  suits: string
  earn: string
  /** what a player does, in three steps */
  play: Item[]
  turbo: Item[]
  you: Item[]
  faq: Question[]
}

export const products: Product[] = [
  {
    slug: 'prediction-markets',
    name: 'Prediction markets',
    short: 'Yes or No on real events',
    card: 'Players buy Yes or No on a real event. For brands reaching people who follow news or sport.',
    what: 'Players buy Yes or No on a real event. The price shows how likely people think it is.',
    suits: 'Brands reaching people who follow news or sport.',
    earn: 'Often a fee on each trade. It depends on how prices are set.',
    play: [
      { t: 'Pick a question', d: 'Each one has a closing time and a named source for the result.' },
      { t: 'Buy Yes or No', d: 'They see the cost and the possible return first.' },
      { t: 'Get the result', d: 'Winning shares pay out. Losing shares pay nothing.' },
    ],
    turbo: [
      { t: 'Market pages', d: 'The question, price and closing time' },
      { t: 'Trading screen', d: 'Where players buy Yes or No' },
      { t: 'Market tools', d: 'Where your team writes and settles questions' },
    ],
    you: [
      { t: 'Questions', d: 'What players can trade on' },
      { t: 'Sources', d: 'Who or what decides each result' },
      { t: 'Closing times', d: 'When trading stops' },
    ],
    faq: [
      { q: 'Who sets the price?', a: 'Either players trade with each other, or the house sets a price and can lose money. Ask which way Turbo works.', ask: 'price', link: 'Ask about pricing' },
      { q: 'Can I offer these in any country?', a: 'No. Some places treat them as betting and others as financial trading, so tell us where you want to open.', ask: 'countries', link: 'Ask about countries' },
    ],
  },
  {
    slug: 'sportsbook',
    name: 'Sportsbook',
    short: 'Bets on sports events',
    card: 'Players bet on sports events. For brands built around teams, leagues or fans.',
    what: 'Players bet on sports events. The odds show what a winning bet returns.',
    suits: 'Brands built around a sport, such as fan sites or sports media.',
    earn: 'The margin built into the odds. You can still lose money on a single event.',
    play: [
      { t: 'Choose an event', d: 'They browse by sport and start time.' },
      { t: 'Pick an outcome', d: 'Tapping the odds adds it to the bet slip.' },
      { t: 'Place the bet', d: 'The slip shows the stake and the possible return.' },
    ],
    turbo: [
      { t: 'Event pages', d: 'Matches, outcomes and odds' },
      { t: 'Bet slip', d: 'Where players check and place a bet' },
      { t: 'Sportsbook tools', d: 'Where your team manages events and limits' },
    ],
    you: [
      { t: 'Sports', d: 'Which ones players see' },
      { t: 'Limits', d: 'The most a player can stake' },
      { t: 'Offers', d: 'Free bets and other promotions' },
    ],
    faq: [
      { q: 'Where do the odds come from?', a: 'Odds suppliers vary by sport and country. Ask us who would supply yours.', ask: 'odds', link: 'Ask about odds' },
      { q: 'Can players bet during a match?', a: 'The example screen shows a live match. Ask us which sports, if any, have live betting.', ask: 'live', link: 'Ask about live betting' },
    ],
  },
  {
    slug: 'online-casino',
    name: 'Online casino',
    short: 'Games played against the house',
    card: 'Players pick a game and play against the house. For operators who want play at any hour.',
    what: 'Players choose a game from your lobby and play against the house.',
    suits: 'Operators who want games people can play at any hour.',
    earn: 'The house edge in each game, less bonuses and supplier costs.',
    play: [
      { t: 'Open the lobby', d: 'Games are grouped by type.' },
      { t: 'Choose a game', d: 'They see the smallest bet before they start.' },
      { t: 'Play', d: 'Wins and losses change their balance.' },
    ],
    turbo: [
      { t: 'The lobby', d: 'Where players find a game' },
      { t: 'The games', d: 'A list that depends on your countries' },
      { t: 'Casino tools', d: 'Where your team manages games and offers' },
    ],
    you: [
      { t: 'Games', d: 'Which ones appear' },
      { t: 'Lobby order', d: 'What players see first' },
      { t: 'Offers', d: 'Who gets a bonus and on what terms' },
    ],
    faq: [
      { q: 'Which game studios are included?', a: 'The list depends on your countries and licence. Ask us which studios you could offer.', ask: 'studios', link: 'Ask about studios' },
      { q: 'Who sets the chance of winning?', a: 'The studio that makes the game does. Some studios offer more than one version, so ask which you’d get.', ask: 'games', link: 'Ask about game settings' },
    ],
  },
  {
    slug: 'pack-ripping',
    name: 'Pack ripping',
    short: 'Collectible packs opened on screen',
    card: 'Players buy a pack and watch it opened on screen. For card shops and creators.',
    what: 'Players buy a pack of collectibles and watch it opened on screen.',
    suits: 'Card shops, and creators who already open packs on camera.',
    earn: 'Pack sales, less stock, delivery and anything you buy back.',
    play: [
      { t: 'Choose a pack', d: 'They see the price and the odds first.' },
      { t: 'Watch it open', d: 'Each item is shown as it comes out.' },
      { t: 'Decide what’s next', d: 'The example lets them keep, ship or sell an item.' },
    ],
    turbo: [
      { t: 'Pack shop', d: 'Where players choose and pay' },
      { t: 'Opening screen', d: 'Where each item is revealed' },
      { t: 'Stock tools', d: 'Where your team tracks packs and orders' },
    ],
    you: [
      { t: 'Packs', d: 'What’s inside and what they cost' },
      { t: 'Odds', d: 'The chance of each item' },
      { t: 'Stock', d: 'What’s available to win' },
    ],
    faq: [
      { q: 'Do I supply the collectibles?', a: 'It depends on the setup you want. Ask us about stock, storage and delivery.', ask: 'stock', link: 'Ask about stock' },
      { q: 'Does this count as gambling?', a: 'In some countries it can. Get legal advice for each place you plan to sell.', ask: 'licence', link: 'Ask about licences' },
    ],
  },
  {
    slug: 'lottery',
    name: 'Lottery',
    short: 'Tickets and timed draws',
    card: 'Players buy a ticket, then wait for the draw. For brands that want a regular event.',
    what: 'Players buy a ticket for a draw that happens at a set time.',
    suits: 'Brands that want a simple event people can come back to.',
    earn: 'Ticket sales, less prizes and costs.',
    play: [
      { t: 'Pick numbers', d: 'They choose their own or take a random set.' },
      { t: 'Buy a ticket', d: 'Sales stop at a set time before the draw.' },
      { t: 'Check the result', d: 'They compare their ticket with the numbers drawn.' },
    ],
    turbo: [
      { t: 'Ticket page', d: 'Where players pick numbers and pay' },
      { t: 'Results page', d: 'Where the drawn numbers appear' },
      { t: 'Draw tools', d: 'Where your team schedules draws' },
    ],
    you: [
      { t: 'Ticket price', d: 'What each entry costs' },
      { t: 'Prizes', d: 'What each winning ticket pays' },
      { t: 'Draw times', d: 'When sales close and the draw happens' },
    ],
    faq: [
      { q: 'How are the numbers drawn?', a: 'Ask us which method is used and who has tested it. Your regulator may have rules on both.', ask: 'draws', link: 'Ask about draws' },
      { q: 'Who covers the top prize?', a: 'Agree this before you set the prizes. Ask us what options there are.', ask: 'prizes', link: 'Ask about prizes' },
    ],
  },
  {
    slug: 'poker',
    name: 'Poker',
    short: 'Tables and tournaments',
    card: 'Players compete against each other for the pot. For clubs and card-playing communities.',
    what: 'Players compete against each other at cash tables and in tournaments.',
    suits: 'Clubs, and communities where people like to play cards.',
    earn: 'A small share of each pot, called rake, or a tournament entry fee.',
    play: [
      { t: 'Choose a game', d: 'They pick a table by stake or enter a tournament.' },
      { t: 'Play their hands', d: 'On each turn they fold, call or raise.' },
      { t: 'Cash out', d: 'Table winnings go back to their balance.' },
    ],
    turbo: [
      { t: 'Tables', d: 'Where players sit and play' },
      { t: 'Tournaments', d: 'Entry, seating and prizes' },
      { t: 'Poker tools', d: 'Where your team sets up games' },
    ],
    you: [
      { t: 'Stakes', d: 'How much each table plays for' },
      { t: 'Rake', d: 'The share you take, and its cap' },
      { t: 'Schedule', d: 'When tournaments start' },
    ],
    faq: [
      { q: 'Will there be enough players at the tables?', a: 'A new poker room needs people online at the same time. Ask us if tables can be shared with other brands.', ask: 'tables', link: 'Ask about shared tables' },
      { q: 'How do you deal with cheating?', a: 'The two usual risks are bots and players working together. Ask us which checks there are for each.', ask: 'fairplay', link: 'Ask about fair play' },
    ],
  },
]
export const productBySlug = (s?: string) => products.find((p) => p.slug === s)
