# Turbo White Label: design rules

One page sells, one explains AI agents, one lets you open a pack, one books a demo. Every rule here applies to all four.

## Idea
Real things under one hard orange light, with the visitor's own name on them. Turbo stays in the background, because players never see it.

## Colour
| Use | Value |
| --- | --- |
| Page | cream `#faf7f2` |
| Text and dark panels | ink `#16100e` |
| Second text | `#5a4e47`, never lighter on cream |
| Night | `#0b0605`: the opening stage |
| Accent | amber `#f07004`: the light in the dark scenes, and the main button |
| Lines | `#dccfc3` |

The page is cream. It opens at night in front of one low orange sun and closes on the same stage, where the sun takes the visitor's colour (`.closing`). The cream is drawn up over the foot of a scene as a rounded panel (`.lip`); the footer does the same in night (`.foot`). The back office is lit by one lamp, up on the left (`.lamp`). No other background gradients, watermarks or glows. Pale, many-coloured pictures were tried in the grid and rejected: they did not look like Turbo.

## Dots
The brand's texture is an ordered dither (`Dots.tsx`), and it means one thing: one colour giving way to another. It marks the edge of the light in the opening, the two brands in one picture, the price chart and the burst on a pack. Never on a flat area, never behind words, cells of 2 or 3px.

## Marks
The page ends on one dark footer. Along its foot stands a crowd of game pieces in tiny grey type (`Letters.tsx`): 5 x 8px marks at about a quarter strength, thin marks for dark and dense marks for light. The pieces are flat shapes drawn for this (`crowd.ts`), never photographs, shoulder to shoulder with a thin gap. A soft light in the visitor's colour follows the pointer and walks by itself on a phone. Used once, here.

## Chat
Three short messages, then the answer sent back as a film (`Chat.tsx`). It continues the opening's dark stage, a low sun behind the message, and the page turns cream after it. Shared section title, 17px messages, a 600px column; the whole section is about 810px tall on a desktop and 640px on a phone. The visitor is on the right in brown, Turbo on the left in ivory. The film plays in the card with its music when it comes into view, once through, and stops when it leaves. Browsers refuse sound until the visitor has clicked, tapped or typed on the page: until then it runs silent, says Turn sound on, and the music joins at the first click anywhere. The switch in its corner is remembered. With reduced motion or data saving it is a still. Play grows the film out of the card into a dialog with the browser's own controls; Escape, the cross or a click outside puts it back, and focus returns to the card. No emoji, no mascot.

## Film
`film/` makes `public/film`. It is the site's own 3D models, not footage and not generated. A chip rolls in and draws one amber line. Each game is seen very close at night for half a bar; on the next half bar its name fills the frame, cut in two by that line, over one flat colour. Then the line carries the names a customer might use, on the phone and beside it, and closes under Turbo's own. It is the same device as the launch steps. Every frame averages 112 exposures, so focus, motion blur and shadows are real. 28.8 seconds at 100 beats a minute; there is a cut every 1.2. Brands on the phone are invented.
The music is written for it (`film/sound.html`) and played with recordings of a real orchestra, public domain. No synthesisers. It starts with one low string and a piano, gains players at each game, stops dead for a beat, then plays the tune with everyone, and ends in the major on the logo. Rebuild: `npx vite --port 5190`, `node film/shoot.mjs screens`, `python3 film/notes.py FOLDER`, `NOTES=FOLDER ABOUT=film/notes.json node film/shoot.mjs sound OUT.wav`, `... all OUT 112`, then `swift film/encode.swift`.

## Paper
The nav bar is a ticket: the site on the long half, Book a demo on the stub (`.bar-main`, `.bar-stub`). The closing's colour picker is the same ticket. 

## Type
- Turbo Display, capitals: the first and last headline of a page only (`t-hero`, `t-page`).
- Schibsted Grotesk for everything else. Hero 56/38, section title 36/30, card title 24/22, text 16 to 18, captions 14. Nothing smaller outside an example screen.
- No monospace, no italics, no small label above a heading.

## Layout
- Every section opens with a centred title and one plain sentence (`Head`).
- Content is 1040px wide (`.wrap`). Sections have 96px above and below, 64px on a phone. When unsure, choose the smaller size. Panels have a 24px radius, controls 12px.
- Who does what (`Layers.tsx`) is told by one flat edge across the full width. Night above it is Turbo's work; the colour below it is yours. The name of the part stands across both and changes colour exactly where the edge cuts it, about a quarter of its height above the baseline. The edge is crisp and flat at rest. It drains and refills when the part changes, letters come up through it one after another, and a pointer can stir it. Everything to press sits below the line. It never moves on by itself. Below the line: amber to gold, never pale, always with ink text.
- The product board interlocks on 12 columns, 14px apart, in rows of 192px: casino 7 wide beside a sportsbook three rows tall, markets 4, lottery 3, packs 5, poker 7, the name 5 and one row, the team across the full width. Two columns on a tablet, one on a phone.

## Pictures
- No generated pictures anywhere. The photo grid with hands was rejected as looking AI-made.
- The board shows our own modelled objects as product photography: very close, one object a card, true depth of field, a black surface, one orange light behind that falls to night where the words go. They are rendered by `film/stills.ts` through `film/shoot.mjs cards`, with many exposures to a picture. Phones get their own crop where a wide one fails.
- Two cards are working interface instead of a picture: a market whose price moves, and a name that changes its lettering between construction lines.
- The operator's name on every object is `YOUR NAME`, never Turbo. Screens inside a picture are our own example screens. Numbers and objects must be right: a real roulette order, correct cards and odds.
- Words sit top left on the dark part of the light, title 25px at medium weight. No shade over a picture except the team card on a tablet.
- Only live 3D phones wear the visitor's brand.
- The chip, football, dice, card and lottery ball are real 3D models (`things3d.ts`) at true proportions, with wear, lit by the same light as the phone. Their surfaces are painted in code by `scripts/things/bake.mjs` into `public/things`.
- Everything in the opening is seen through one lens (`lens.ts`). An object's distance alone decides its size, its speed and how far out of focus it is. The background is never sharper than the objects.
- In the closing the same models are printed with the visitor's colour and logo (`dressThings`) and lit in that colour. The phones' metal takes it too.
- Files live in `public/shots`, twice their size on screen, `-s` for phones.

## Phone
The 3D phone is always black. When a page opens it climbs out of the floor in front of the sun, its screen wakes, and it stands facing the visitor (`Stage`, `Lift`, `useRise`). Scrolling only pushes the camera in. It never spins. In the closing three phones stand together, the outer two turned inward; the pack page puts a pack and two cards there instead. In the back office the top half of a phone shows what the player sees. With reduced motion it is already standing.

## Example screens
Each screen is one thing the operator owns, rising out of the bet slip in a room of their colour: their roulette wheel, their pitch, their coin (`house3d.ts`). Titles and numbers are set in the brand's own lettering. No label points at it.

## Put your name on it
The giant name is the text field. Before anyone types it says "Your name", and so does everything else on the stage. When it comes into view it changes hands three times by itself, once, and comes back; any click or keystroke ends that. Reduced motion skips it.

## Icons
One set, `Icons.tsx`: a two-unit ink line with the operator's part filled in orange. No tile behind. Used in the menu only.

## Who does what
One panel, two short lists, the finished app standing between them (`Layers.tsx`, `.split*`). Turbo's half is dark and says "Turbo provides"; the operator's half is light and says "You take care of". Four items a side, each a few words, one row each on a desktop. Nothing to press and nothing changes: the only motion is the phone settling once and turning a few degrees with the scroll. The phone is posed like a mockup, three quarters on, lit from a window (`day`) so its frame stays black, with a soft shadow; on touch screens it holds still. The five-screen version before it was correct but overwhelming, so detail belongs in the sections that follow (the back office, how a launch works, the questions). To add an item, take one away. Below 1024px the halves stack, with the app at the foot of Turbo's.

## Motion
Only things that explain: the opening, the objects drifting, a colour changing. Nothing hides content until it animates, and nothing locks scrolling. Under the launch posters one amber line stands high where the customer leads and low where Turbo does (`Level`).

## Words
Product cards start with what the operator does (Open a sportsbook, Run a lottery). Say what a player does, what Turbo provides and what the operator decides. No invented prices, dates, licences, clients or guarantees. Label every example as an example. One main action: Book a demo.
