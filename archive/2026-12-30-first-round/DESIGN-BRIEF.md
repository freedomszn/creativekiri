# Creative Kiri — Mini Portfolio + Blog Design Brief

Date: 30 Dec 2026
Status: Directions prepared and rendered as real HTML/CSS/JS previews in `direction-previews.html` (switchable tabs, same content in all three). No full build until Freedom selects one.
Destination: https://creativekiri.pages.dev/

## The brief in one line

A mini portfolio and blog with the restraint, typography, spacing and finish of an expensive design object: Swiss grid, modernism, minimalism, one memorable interaction, no generic AI/SaaS layout.

## What “expensive” means here

- Fewer elements, placed with more intent.
- Typography and alignment carry the hierarchy; decoration does not.
- A strict grid that is felt in every edge, caption, rule and image crop.
- Two or three colours maximum.
- Real work and real writing, presented plainly.
- Motion that settles: fast state changes, masked text reveals, clip-path image reveals, no bounce, no looping UI decoration.
- Details finished everywhere: menu, footer, article page, focus states, selection colour, metadata, 404, mobile.
- Squint test: if it could be any AI template with the name swapped, it fails.

## Content architecture

### Home / index
1. Masthead: Creative Kiri, Freedom Akpaeno, Uyo, availability/contact.
2. Statement: loves solvable problems; solves them with code, systems and AI.
3. Selected work as an index, not cards: Itam Market, voice agents, Amela refill prototype, Sanga Agent demo, student-portal agent. Only claims already verified; demos labelled as demos.
4. Writing as a contents page: title, date, subject, reading time. First article candidate: “Education Should Translate to Something Tangible.”
5. About in a short column: Software Engineering student at UNIUYO, builder of automation systems, exploring new technology.
6. Contact/footer with the same grid discipline as the hero.

### Article page
- Narrow reading measure, generous line height, margin metadata on desktop.
- Pull quotes and rules only where they help reading.
- Previous/next article as index rows.
- Articles stored as Markdown in the repo; static build generates pages, RSS, sitemap and social metadata. No CMS cost, no database.

### Technical base
- Existing React/Vite site in this folder, deployed to Cloudflare Pages.
- Static output, fast on mobile, accessible focus and reduced-motion support.
- Google Sans Flex is already in use on the placeholder; final type system depends on the chosen direction.

## Direction 1 — The Index (recommended)

Material: printed annual report / design annual.
Light: flat daylight on white paper.
Signature interaction: work rows invert and reveal a clipped image plate; a hairline grid briefly registers on load, then disappears.

- Palette: paper white, carbon ink, one signal red used in tiny amounts.
- Type: one grotesque family, extreme scale jump between micro-labels and display statement; mono only for index numbers and metadata.
- Layout: 12-column asymmetric grid. Fixed left index rail on desktop; statement starts off-centre; work and writing are ruled tables with aligned columns for number, title, discipline, year/date.
- Motion: masked line reveals, row inversion in 160ms, image clip wipe, page transition as a red rule sweeping the grid.
- Blog feel: contents page of a journal. Article pages quiet and exact.
- Why it fits: Swiss discipline plus blog structure. Class first, madness in one controlled move.
- Reference logic: Müller-Brockmann grid discipline; Recent’s quiet chrome and metadata system; editorial portfolios where type, rules and captions do the work colour usually does.

## Direction 2 — The Gallery

Material: museum wall / fashion campaign.
Light: spotlight in a dark room.
Signature interaction: sticky index while full-bleed work plates scale and clip past it.

- Palette: near-black, off-white, one red accent.
- Type: oversized grotesque numerals and titles; captions pushed into margins.
- Layout: asymmetric plates, some full-bleed, some narrow; writing presented as exhibition text panels.
- Motion: slow scroll-linked clip and scale, grayscale to colour on focus, black wipe between pages.
- Blog feel: catalogue essays beside plates.
- Why it fits: most cinematic and “mad UI” of the three.
- Risk: dark portfolio cliché; blog can feel secondary; needs strong imagery for every project.

## Direction 3 — The Cut

Material: cut paper under Swiss discipline.
Light: top-left daylight, one hard shadow.
Signature interaction: a single red cut line travels through the page as scroll progress and slices section boundaries; rows lift 2px to reveal red underneath.

- Palette: warm cream, black ink, kimono red.
- Type: grotesque display with a quiet serif only inside articles.
- Layout: strict grid, oversized Creative Kiri wordmark, work as stacked sheets, writing as journal contents.
- Motion: paper-lift hover, cut-line progress, folded-corner menu.
- Blog feel: printed journal.
- Why it fits: ties the site to Kiri’s kirigami identity instead of a generic Swiss clone.
- Risk: previous paper directions were rejected; execution must be real code, no texture, no illustration, no cute paper effects.

## Recommendation

Build Direction 1, The Index, and borrow exactly one gesture from Direction 3: the red cut line as scroll progress and page transition. That gives Swiss class, a blog that reads properly, and an identity nobody else has.

## Acceptance criteria before delivery

- Every section checked, not homepage only: menu, work rows, writing index, article page, footer, mobile.
- No three-card grids, gradients, soft shadows, pill soup, stock SaaS spacing or AI mockups.
- Rows synchronised: numbers, titles, descriptions, dates and arrows aligned on the same grid.
- One animation language only.
- Verified live on creativekiri.pages.dev after deploy, desktop and mobile widths, no horizontal overflow.

## Article-page reference supplied 30 Dec 2026

Freedom supplied a Corda article-page screenshot: white rounded sheet floating over a blurred photographic backdrop, centred grey pill navigation, back link left with title offset right, author/category/date metadata row, wide rounded hero image, narrow left text column with empty right space, soft black/grey type and generous whitespace. Kiri rendered an adapted Creative Kiri article preview in `article-preview.html` using the UNIUYO article. Recommendation: use this language for article pages inside Direction 1, rather than making the whole portfolio soft product-editorial. Freedom's call pending.

## Strip-index reference supplied 30 Dec 2026

Freedom supplied a fashion-studio index screenshot: off-white canvas with extreme negative space, tiny mono labels mirrored in all four corners, a horizontal filmstrip of small plates, one enlarged tilted plate breaking the strip, and imagery peeking from behind the canvas at top and bottom. Kiri rendered an adapted Creative Kiri preview in `strip-preview.html`: draggable work/writing strip, hover or tap swaps the enlarged plate and caption. Recommendation: use as the work-index interaction inside Direction 1, or as the home itself if Freedom wants maximum avant-garde. His call pending.
