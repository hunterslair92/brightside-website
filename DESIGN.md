# Brightside design system

This site is the standalone Brightside website for Coldspring, Texas. One page serves Brightside Electric LLC and Brightside Construction LLC. The landing page shows both doors. Voltage Yellow is the locked production theme.

## Palette

Landing page canvas is neutral obsidian so both doors stay distinct.

- Landing page: `#0B0D12`, card `#12151C`, ink `#F4F6F8`, muted `#C5CDD6`
- Landing door services: off-white `#F3F4F6`, with a themed dot in Voltage Yellow or Orchid
- Landing door subtitles `Licensed electrician in Coldspring, TX` and `General contractor in Coldspring, TX`: off-white `#F4F4F6`, medium weight. The owner and credential line stays muted.

Voltage Yellow uses gold Electric and orchid Construction.

- Electric page: `#11100A`, card `#1A180F`, accent `#FACC15`, button ink `#141105`, muted `#FEF08A`
- Construction page: `#150F1C`, card `#1F1629`, accent `#E879F9`, button ink `#1A0618`, muted `#FCE7FF`

Each trade view keeps one accent. Construction top bars, pins, and selected states use Orchid `#E879F9`. Selected switch and callback states use a 16% accent tint with an accent ring, which keeps the accent text above 4.5:1. Adjacent dark tiles stay separated by a 1px border or a lightness step, plus the grid gutter. Normal text and muted labels stay at or above 4.5:1. Large text and control labels stay at or above 3:1. Muted yellow and orchid stay on accents, links, and selected states.

## Typography

- Display: Barlow Condensed, weight 700, for the brand, headings, trade switch, and phone numbers.
- Body: Barlow, weights 400 to 700. The estimate prompt uses Barlow, not IBM Plex Mono.
- Form labels use Barlow, weight 700. IBM Plex Mono is not loaded.
- Font files live in `public/fonts` and load from this site with `font-display: swap`. The page preloads all five files, and rendering waits up to 1.8 seconds for them so text does not shift.
- Headings use `text-wrap: balance`. Body copy uses `text-wrap: pretty`.
- Phone numbers, license `EC-35939`, and counts use tabular figures.
- Phone numbers and `EC-35939` never split across lines. Render them with `phoneLink()` and `licenseLink()` from `src/contact.js`.
- Type scale: brand 1.25rem, body 1rem, muted labels 0.78rem, card headings `clamp(1.8rem, 4vw, 2.6rem)`, trade identity headings `clamp(1.65rem, 6vw, 2.25rem)` on phones, phone figures `clamp(2.2rem, 5vw, 3.6rem)`.

## Spacing and layout

Locked spacing scale:

- Card padding floor: 28px on desktop (`1.75rem`), 22px on phones (`1.35rem`). Text, buttons, logos, and inputs do not sit against card edges.
- Grid gutter: 22px on desktop (`1.35rem`), 16px on phones (`1rem`).
- Page padding: `clamp(1.15rem, 4.4vw, 2.5rem)`.
- Content width: `min(1180px, 100%)`.
- Main top padding: 24px desktop, 18px phones, so the first row clears the sticky header. On the landing page at phone widths, main top padding is 20px so the first door’s top bar and rounded corners sit clear of the header divider.
- About Brightside sits below the active content and directly above the compact footer, with 24px vertical room around it. The heading is `About Brightside`. The section holds four short paragraphs and the closing line `Lighting the Way · Building Your Future`. From 768px up the section is up to 1100px wide, with Nicole and Justin's photo on the left of the copy. Below 768px the photo stacks above the copy and stays centered, up to 340px wide. The landing page centers the copy. Trade pages keep it left-aligned.
- Page bottom padding clears the footer and, on phones, the mobile call bar.
- Safe-area insets pad the sticky header and the mobile bar.
- Cards, doors, and containers share one radius, 14px. Chamfers and nested form borders are not used.
- Tap targets are at least 44px tall for primary controls. Compact estimate bubbles stay at least 40px tall and use `padding: 7px 12px` with `font-size: 13px` so two or three fit on a 390px row.
- Logo frames keep inner padding and a reserved aspect ratio so the finalized Cur 01 marks stay fully visible and do not shift layout.
- Landing logo containers share one fixed height, 104px on desktop and 92px on phones, with the marks centered. Ink height stays uniform. After entry motion settles, the two desktop doors align at 0.00px.
- Landing door actions keep 20px to 24px of space above Call and Get a quote.
- Breakpoints: phone rules end at 767px, tablet runs from 768px to 1023px, and desktop starts at 1024px. CSS and JavaScript use the same numbers.
- Tablet: the estimate and the map stack full width, the trust facts sit in one row under the identity strip, and the header Call control shows the number only. Landing door services use one column.

Doors, the trade identity strip, and the footer use the finalized Cur 01 logos with the larger taglines `Lighting the Way` and `Building Your Future`.

Phone, email, and Facebook sit in the trade identity strip and repeat in the footer. On desktop the identity contact block is two lines: phone with copy, then Facebook, then email with copy. Service selection lives once, inside the free estimate form. About Brightside uses the shared family note. It does not repeat phone, license, or services.

## Components

- Trade switch: equal columns, one thumb that moves with `translate3d`. On the landing page, neither trade is selected and the thumb stays hidden.
- Desktop header on `/`, Electric, and Construction uses one 3-column grid, `1fr auto 1fr`. The brand sits left, `[ Electric | Construction ]` stays at dead center, and the right cell holds the `Coldspring, TX` pill on `/` or the Call control on a trade page. No street address.
- Landing header on phones: the boxed `Coldspring, TX` pill is omitted. `Coldspring, TX` appears as small muted text inline with the brand.
- Trade header: one slim row with the `[ Electric | Construction ]` switcher centered and the Call control on the right. The company name and `Both trades` stay out of the trade header. On phones the switcher fills the compact top bar.
- Trade identity strip: active logo, the SEO heading, owner, phone, email, and Facebook, placed above the estimate and map columns. On desktop the right third holds three facts. Electric: `Licensed and insured`, `Texas Electrical Contractor EC-35939`, `East Texas residential · Statewide commercial`. Construction: `Residential and commercial`, `New construction and remodels`, `East Texas and North Houston`.
- License link: `EC-35939` links to the TDLR license search in a new tab, with the label `Verify Texas Electrical Contractor license EC-35939 on TDLR`. EC-35939 is the company's Electrical Contractor license. `Texas Master Electrician` is Justin's own title, so the two stay in separate phrases. No license link or claim appears on Construction.
- Copy buttons: a 24×24 icon button beside the phone and email in the identity strip, from 768px up, with a 6px radius and a light hover surface. It writes `Copied` into an `aria-live="polite"` slot beside the button for 2 seconds. The slot has reserved space, so nothing moves.
- Estimate bubbles: native buttons with `aria-pressed`. Electric shows five primary services. Construction shows four: `New construction`, `Remodels`, `Residential`, `Commercial`. `Other` appears once, inside the drawer. Common reasons, specialty trades, and `Other` sit in a collapsed `Add specific job details +` drawer. When the drawer is open the summary reads `Hide specific job details −`. The selected summary stays hidden until at least one service is chosen. After that, removable chips with a `×` and a `Clear` control appear. The form sits on one card surface, with no nested inset box.
- Estimate fields have visible labels, and validation errors sit next to the field with `aria-describedby`, `aria-invalid`, and a polite live region.
- Callback time: a three-part radio group, `Morning`, `Afternoon`, `Any time`. `Any time` is the default.
- Job photos: one dashed tap or drop control, up to 4 images. Thumbnails are square with a 44px remove button. A file the browser cannot draw shows its name. Object URLs are revoked on remove.
- Estimate actions: a full-width submit button, then Call and Text side by side. Those buttons read `Call` and `Text`, with a phone or message icon and an aria-label that includes the trade phone number. The phone bottom bar stays at two buttons, Call and Free estimate. The header Call control uses the same phone icon.
- Estimate confirmation: replaces the fields and takes focus. It lists the services, callback time, and photo count, says what happens next, and offers Email, Copy request, Call, Text, and Edit request. The site has no server for this form, so the copy says the request is ready to send. It never says it was sent. Photos are added by the visitor or through the phone's share sheet.
- Drafts: contact details follow the visitor between trades. Services, notes, and photos stay with their own company.
- How a job works: three factual steps with plain word labels. The steps sit on the themed canvas under a subtle top hairline, with no outer card border.
- FAQ: native details accordion, factual answers only, one set per trade. Each summary has a right-aligned chevron that rotates when open. Question 1 starts open.
- Service area map: satellite view with a Coldspring pin. The pin label sits above and to the right of the dot so it does not cover the San Jacinto place label. Electric maps shade all of Texas in logo cyan for commercial work and layer a Voltage Yellow 75-mile Coldspring circle on top for East Texas residential work. The Electric hero line reads `East Texas residential · Statewide commercial`. Construction maps keep the Orchid 75-mile ring. Phone maps zoom out about one level so the full ring sits inside the frame. Zoom controls are 44px rounded dark-glass buttons that match `Reset view`. Attribution is one compact 10px muted line. Map controls stay inside the map card and below the sticky header. On desktop at 1024px and up the map card is 470px tall, `align-self: start`, and sticky at `top: 88px`.
- Service area map card: the map is the service-area explanation. No shortlist sentence and no city or county drawer sit under the map on Electric or Construction. Electric keeps a compact two-item legend under the map: a Voltage Yellow swatch with `Residential · East Texas`, and an Electric Cyan swatch with `Commercial · All of Texas`. The legend items are plain swatch and text, with no pill border or fill. The landing page keeps a visually hidden city list for search engines. JSON-LD `areaServed` stays intact.
- Real work gallery and Google reviews link: both read `src/data/media.ts` and render nothing while it is empty. Gallery frames are 4:3 with the scope, town, and caption below.
- Landing: with no `trade` query, `/` is a split-stage doorway with no visible top bar. The split runs to the top edge, with a 3px Voltage Yellow hairline on Electric and a 3px Orchid hairline on Construction. Each half shows the finalized transparent logo, one short line, an enter button, and a tap-to-call link. Electric reads `East Texas Residential and Statewide Commercial Services`. Construction reads `East Texas Residential and Commercial Services`. About Brightside sits below the split stage on `/` and remains on the trade pages. License `EC-35939` stays on `/electric` and links to TDLR.
- Single trade: compact identity strip, then the estimate form and sticky map column, then How a job works and the FAQ.
- Footer on `/`: the finalized combined logo, sized up and centered above `Coldspring, TX`.
- Electric footer: Electric logo, `Brightside Electric LLC, Coldspring, TX`, `Texas Electrical Contractor EC-35939`, phone, email, Facebook, and a quiet `Both trades` link to `/`.
- Construction footer: Construction logo, `Brightside Construction LLC, Coldspring, TX`, phone, email, Facebook, and a quiet `Both trades` link to `/`.
- Trade footers do not name the other company.
- The landing page carries both service area lists as visually hidden text. Trade pages carry only their own list, in the drawer.
- Trade views at 767px and below show a sticky Call and Free estimate bar. The bar hides with `translateY(110%)` and opacity when `#estimate` is in the viewport or a form field inside it has focus, and it returns when the visitor scrolls away and blurs the fields. The page keeps bottom padding so content can scroll clear of the bar.
- Desktop trade hero headings stay on one line at 1440px.
- Trade URLs are `/electric` and `/construction`. Query links `?trade=` still open the same views. The build writes one HTML file per route, so each has its own title, description, share card, and structured data before scripts run.
- Share cards are 1200x630 PNGs in `public/`: `og-landing.png`, `og-electric.png`, `og-construction.png`. `og-image.png` is a copy of the landing card. `scripts/share-cards.mjs` draws them from the real logos.

## Motion

- View changes use a directional slide and fade with `translate3d` and `opacity`, eased with `cubic-bezier(0.22, 1, 0.36, 1)`. Electric to Construction slides right to left. Construction to Electric slides left to right. Leaving `/` for a trade rises with a short staggered reveal.
- The trade thumb slides with `translate3d` and `cubic-bezier(0.22, 1, 0.36, 1)` when a trade is active. Electric uses a Voltage Yellow tint. Construction uses an Orchid tint. On `/` the thumb fades out.
- Trade pages show a 2px scroll-progress hairline on the bottom edge of the sticky header. The bar uses `transform: scaleX` from the left, updated on a passive scroll listener inside `requestAnimationFrame`.
- Landing doors and About Brightside stay fully painted on load. Hover lifts a door by 3px and brightens the themed border. Buttons scale to 0.985 on press. Resting desktop doors stay aligned at 0.00px.
- Estimate bubbles use a short scale pop. Selected chips enter with a short fade and scale.
- Drawers and FAQ panels are native `details`. The `open` attribute alone decides whether content shows. A short height and opacity animation plays on top, so a skipped or interrupted animation can never leave an open drawer blank. FAQ chevrons rotate with transform.
- The Coldspring map pin has a gentle pulse ring, Voltage Yellow on Electric and Orchid on Construction, using `transform` and `opacity`. The Coldspring label stays clear of San Jacinto.
- Copy and submit confirmation use a short opacity and transform cue.
- Core page sections, including the map, How a job works, Questions, and About Brightside, render at full opacity on load, anchor jumps, and scroll.
- Large surfaces animate `transform` and `opacity` only, except drawers and FAQ panels, which also animate `height`. `will-change` applies only while a slide is running.
- Trade changes move the live page nodes into place. Do not copy them with `innerHTML`, because that drops their event listeners and typed values.
- The sticky header uses an opaque fill, with no blur on the large bar.
- After the slide finishes, the map remounts and `invalidateSize()` runs once.
- `prefers-reduced-motion: reduce` turns off the trade slide, header sweep, entry motion, hover lift, bubble pop, drawer motion, map pulse, and reveal motion.

## Copy rules

Headings, buttons, and labels use sentence case. Visible copy stays in company voice and uses verified facts only. It does not use em dashes, en dashes, or zero-padded numbers. The page does not show a street address, business hours, invented reviews, prices, or years. Only Brightside Electric LLC is described as licensed and insured.
