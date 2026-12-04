---
name: Azur Digital
description: Today's offer chalked on a raised slate, on a midnight-blue ground that runs to every edge.
colors:
  paper: "oklch(14% 0.048 264)"
  paper-2: "oklch(18.5% 0.052 264)"
  paper-3: "oklch(23% 0.055 264)"
  ink: "oklch(95% 0.016 250)"
  ink-2: "oklch(88% 0.05 245)"
  muted: "oklch(73% 0.04 256)"
  rule: "oklch(29% 0.058 264)"
  rule-2: "oklch(40% 0.06 262)"
  accent: "oklch(80% 0.11 230)"
  accent-2: "oklch(58% 0.1 236)"
  accent-ink: "oklch(16% 0.05 264)"
  focus: "oklch(84% 0.12 228)"
  error: "oklch(75% 0.15 25)"
  success: "oklch(80% 0.12 155)"
  veil: "oklch(95% 0.016 250 / 0.08)"
typography:
  display:
    fontFamily: "Mona Sans, ui-sans-serif, system-ui, sans-serif"
    fontSize: "clamp(2.375rem, 1.4rem + 3.4vw, 4.25rem)"
    fontWeight: 300
    lineHeight: 1.04
    letterSpacing: "-0.015em"
    fontVariation: "'wdth' 125"
  headline:
    fontFamily: "Mona Sans, ui-sans-serif, system-ui, sans-serif"
    fontSize: "clamp(1.875rem, 1.3rem + 2.2vw, 3rem)"
    fontWeight: 300
    lineHeight: 1.04
    letterSpacing: "-0.015em"
    fontVariation: "'wdth' 125"
  title:
    fontFamily: "Mona Sans, ui-sans-serif, system-ui, sans-serif"
    fontSize: "clamp(1.625rem, 1.3rem + 1vw, 2.25rem)"
    fontWeight: 500
    lineHeight: 1.1
    letterSpacing: "0em"
    fontVariation: "'wdth' 100"
  lead:
    fontFamily: "Mona Sans, ui-sans-serif, system-ui, sans-serif"
    fontSize: "clamp(1.125rem, 1.05rem + 0.35vw, 1.375rem)"
    fontWeight: 400
    lineHeight: 1.5
  body:
    fontFamily: "Mona Sans, ui-sans-serif, system-ui, sans-serif"
    fontSize: "1.0625rem"
    fontWeight: 400
    lineHeight: 1.6
    letterSpacing: "0em"
  label:
    fontFamily: "Mona Sans, ui-sans-serif, system-ui, sans-serif"
    fontSize: "0.9375rem"
    fontWeight: 600
    lineHeight: 1.45
  fine:
    fontFamily: "Mona Sans, ui-sans-serif, system-ui, sans-serif"
    fontSize: "0.875rem"
    fontWeight: 400
    lineHeight: 1.5
rounded:
  none: "0"
spacing:
  gutter: "clamp(1.25rem, 0.8rem + 2.4vw, 3rem)"
  section-y: "clamp(4.5rem, 3rem + 6vw, 8rem)"
  container: "1180px"
  header: "60px"
  control-min: "44px"
components:
  button-primary:
    backgroundColor: "{colors.accent}"
    textColor: "{colors.accent-ink}"
    typography: "{typography.body}"
    rounded: "{rounded.none}"
    padding: "12px 24px"
    height: "44px"
  button-primary-hover:
    backgroundColor: "{colors.focus}"
  button-ghost:
    backgroundColor: "transparent"
    textColor: "{colors.ink}"
    rounded: "{rounded.none}"
    padding: "12px 24px"
    height: "44px"
  button-ghost-hover:
    backgroundColor: "{colors.paper-2}"
  board:
    backgroundColor: "{colors.paper-3}"
    textColor: "{colors.ink}"
    rounded: "{rounded.none}"
    padding: "clamp(1.5rem, 1rem + 2.4vw, 2.75rem)"
  trade-chip:
    backgroundColor: "transparent"
    textColor: "{colors.ink}"
    rounded: "{rounded.none}"
    padding: "0.5rem 1.15rem"
    height: "48px"
  trade-chip-hover:
    backgroundColor: "{colors.veil}"
  form-panel:
    backgroundColor: "{colors.paper-2}"
    rounded: "{rounded.none}"
    padding: "clamp(1.5rem, 1rem + 2vw, 2.5rem)"
  input:
    backgroundColor: "{colors.paper}"
    textColor: "{colors.ink}"
    typography: "{typography.body}"
    rounded: "{rounded.none}"
    padding: "12px 20px"
    height: "44px"
  chat-panel:
    backgroundColor: "{colors.paper-2}"
    textColor: "{colors.ink}"
    rounded: "{rounded.none}"
  method-band:
    backgroundColor: "{colors.paper-2}"
    textColor: "{colors.ink}"
---

# Design System: Azur Digital

## Overview

**Creative North Star: "The Night Slate"**

A cold, calm night instrument: midnight blue is the ground itself and runs to every edge, the ink is a cool white, and the one bright thing on the page is azure chalk. The site is built on the Hallmark theme Midnight (stamped at the top of `style.css`: v2.0.0, theme midnight, restyle, genre atmospheric). The restyle kept the layout, the copy and the signature interaction: the slate of the day (the board) lists today's offers in chalk, and the "Je suis :" trade choice circles a trade in chalk and pre-fills the contact form.

Depth is lightness, not light. Surfaces are cut square and stepped from paper to paper-2 to paper-3. Only the raised slate and the product pictures carry the ground's own dark shadow. One family, Mona Sans, at two widths: titles in a wide, light cut like film credits, reading text at the normal width. The density is spare: full-width sections are separated by a change of ground, not by lines or cards.

This is not a neon dark mode, not frosted glass, and not a black page with a blue button. No warm accent survives from the earlier sand-and-ochre world. Its alias names stay in the code but now all point to night values.

**Key Characteristics:**
- Midnight-blue ground to every edge. No light section anywhere, legal pages included.
- Mona Sans self-hosted as a variable font (weight 200–900, width 75–125%). Headings are 300 at 125% width, item titles 500 at 100%, body 400.
- Radius 0 on every surface, control, field, chip and avatar.
- Surfaces step up in lightness: paper → paper-2 (form, chat, Méthode band, mobile menu) → paper-3 (the board, chat header, the brand mark).
- Azure stays under ~5% of any screen. It only marks action and chalk.
- Motion only draws chalk or fills a meter. Nothing fades in on scroll.

## Colors

A night palette of one hue family (264, blue-violet) stepped in lightness, with a single cold azure (230) as the signal.

### Primary
- **Chalk Azure** (`accent`): the only signal. It appears on primary buttons, the chalk strokes (the hand-drawn underline under the board title, the underline under each board offer, the circle around the chosen trade), the check marks in service lists, the Méthode timeline fill and active step, the contact title's accent word, the contact icons, the brand mark's stroke and the link-hover underline. Text on it uses **Night Ink** (`accent-ink`, about 9:1).
- **Deep Azure** (`accent-2`): text selection background only.
- **Focus Azure** (`focus`): the `:focus-visible` outline (2px, offset 3px), the focus border on fields and the primary button's hover fill.

### Neutral
- **Midnight Ground** (`paper`): the page, the header, hero, services, work, about, contact, footer and legal pages. It is also the fill of form inputs and of bot chat bubbles.
- **Night Well** (`paper-2`): the first step up. Used for the contact form panel, the chat demo, the Méthode band, the mobile menu, the ghost-button hover and the demo screen behind the iframe.
- **Raised Slate** (`paper-3`): the second step up. Used for the board, the chat header bar, visitor chat bubbles, the brand mark and the disabled submit button.
- **Cool White Ink** (`ink`, about 17:1 on paper): headings, body text, links at rest.
- **Moonlit Ink** (`ink-2`, about 14:1): leads, card text, hints, secondary copy.
- **Night Muted** (`muted`, about 9:1): notes on the board, labels in the chat bar, input borders, the brand's light word, timeline steps not yet reached.
- **Hairline** (`rule`): header border once scrolled, the footer top border, project feature rules, the chat bar divider.
- **Strong Rule** (`rule-2`): the ruled service rows, the about-facts rows, ghost-button and trade borders, the board's dotted leaders, the timeline track, the scrollbar thumb.
- **Veil** (`veil`, ink at 8%): trade hover fill and the 1px inset outline on the demo frame and the portrait.

### Status
- **Error Coral** (`error`, about 8:1) for invalid field borders and messages. **Success Mint** (`success`) for the form's success status.

### Legacy aliases
Components still read the earlier world's names. Each one is now an alias to a Midnight token: `--azure`, `--primary`, `--primary-on-dark` and `--ochre` → accent; `--azure-deep` → accent-2; `--primary-focus` → focus; `--chalk`, `--ink`, `--link`, `--on-dark` → ink; `--ink-80` → ink-2; `--chalk-muted`, `--ink-48`, `--on-dark-muted` → muted; `--sand`, `--sand-light`, `--paper`, `--canvas` → paper; `--parchment`, `--tile-1` → paper-2; `--frame` → paper-3; `--chip` → rule-2; `--hairline`, `--divider` → rule; `--product-shadow` → shadow-card. New code should use the `--color-*` names. Never point an alias back at a warm value.

### Named Rules
**The One Azure Rule.** Azure covers less than ~5% of any viewport. It marks only action (primary button, link hover) and chalk (strokes, checks, the timeline meter, one accent word). Never use it as a field, a band, a gradient or a second light.

**The Cold Light Rule.** There is no warm accent. The chalk strokes are azure, even where the code calls them `--ochre`.

## Typography

**Display Font:** Mona Sans at 125% width, weight 300 (with ui-sans-serif, system-ui)
**Body Font:** Mona Sans at 100% width, weight 400
**Label Font:** Mona Sans at 100% width, weight 500–600, sentence case, untracked

**Character:** One family at two widths. The wide, light cut is the voice; the coldness comes from the ground and the ink, never from a second face. The font is self-hosted from `assets/fonts/` (latin and latin-ext subsets, `font-display: swap`).

### Hierarchy
- **Display** (300, 125% width, `clamp(2.375rem, 1.4rem + 3.4vw, 4.25rem)`, line-height 1.04, -0.015em): the hero `h1`, max 13ch. Fixed at 2.125rem on phones.
- **Headline** (300, 125%, `clamp(1.875rem, 1.3rem + 2.2vw, 3rem)`, 1.04): section `h2`s and the board title (`clamp(1.75rem, …, 2.375rem)`). The same cut is used in large phrases set in the display face: the hero phone number, the board question "Je suis :", the services call to action, about facts, mobile menu links and Méthode step titles.
- **Title** (500, 100%, `clamp(1.625rem, 1.3rem + 1vw, 2.25rem)`, 1.1, 0 tracking): `h3` service and project titles. Méthode step titles are the one `h3` set back in the display cut (300, 125%).
- **Lead** (400, `clamp(1.125rem, …, 1.375rem)`, 1.5): section leads and the hero subtitle in ink-2, max about 40rem.
- **Body** (400, 1.0625rem, 1.6): reading text, max about 36rem in rows.
- **Label** (600, 0.9375rem): field labels, service list items, trade chips, badges. Navigation is 500 at the same size.
- **Fine** (400, 0.875rem): hints, footer, form notes, chat meta.

### Named Rules
**The Two Widths Rule.** Headings use 300 at 125% width; item titles use 500 at 100%. Never a heavy display weight, and never a section heading at the normal width.

**The Typographic Apostrophe Rule.** French copy uses curly apostrophes (’) and guillemets with non-breaking spaces (« … »), never straight quotes.

## Layout

Single column on phones. The container is 1180px plus gutters (`clamp(1.25rem, …, 3rem)`). Sections are full width with `clamp(4.5rem, …, 8rem)` vertical padding, and a change of ground does the job of a divider. The header is fixed at 60px on the paper ground and gains a hairline once you scroll. Section heads are left-aligned (max 48rem).

Breakpoints as used:
- **560px and below:** the board moves up into the first screen. Leaders and notes hide, and the hero phone number is dropped because the board's foot repeats it.
- **834px:** desktop navigation replaces the menu toggle, and projects go to two columns.
- **900px:** service rows split 5fr/7fr with the title on the left.
- **1000px:** the hero becomes a full-height split (5fr text, 6fr board).
- **1024px:** the Méthode head is sticky beside the timeline, and contact goes into two columns.
- **1069px:** the featured project splits 1.45fr/1fr.

Services and about facts are ruled rows (a 1px rule-2 line on top of each row), not cards.

## Elevation & Depth

Depth comes from lightness steps, plus one shadow for lifted things. Surfaces have no outline; rules only separate rows.

### Shadow Vocabulary
- **Card lift** (`box-shadow: 0 24px 48px -24px oklch(6% 0.04 264 / 0.7)`): the ground's own dark below a raised surface. Used on the board, the chat demo, the live demo frame and the portrait. Nothing else.

### Named Rules
**The No Lamp Rule.** No glow, halo, lit edge, glass, blur or texture. A lifted surface is one lightness step up and gets the card lift. It never lights up.

## Shapes

Square-cut everywhere: radius 0 on buttons, trade chips, tags, fields, the board, the form panel, chat bubbles, the chat avatar and the brand mark. The only curves are hand-drawn chalk: SVG strokes with round caps (`pathLength="1"`) and SVG masks under the board offers and on the check marks. The live demo is a plain square frame with a 1px veil inset outline and the card lift. There is no drawn browser chrome.

## Components

### Buttons
Square panels. When pressed, the button sinks 1px.
- **Shape:** square (0).
- **Primary:** azure fill, Night Ink text, 500 weight, 12px 24px padding, min height 44px. Hover moves to focus azure.
- **Ghost:** transparent with a 1px rule-2 border, ink text. Hover fills with paper-2.
- **Small:** 8px 16px padding at label size, still at least 44px tall.
- **Transitions:** 200ms on `cubic-bezier(0.16, 1, 0.3, 1)`.

### The Board (signature)
The day's offers chalked on a raised slate: paper-3, the card lift, square.
- The title has a chalk underline that draws on load (900ms, after a 300ms delay).
- Each offer has an azure chalk-stroke mask under it, a dotted rule-2 leader and a muted note.
- Under "Je suis :" sit the trade chips. Each is square with a 1px rule-2 border, 600 weight and at least 48px tall. Hover fills with veil and lifts the border to muted. The chosen trade (`aria-current`) drops its border and gets a chalk circle that draws in over 650ms. The choice also pre-fills the contact form.

### Cards / Containers
- **Service rows:** ruled rows, no card background, and the decorative icon is hidden. The checklist uses azure SVG-mask check marks.
- **Form panel:** paper-2, square, padding `clamp(1.5rem, …, 2.5rem)`.
- **Chat demo:** paper-2 with the card lift. The header bar is paper-3 with a square azure avatar. Visitor bubbles are paper-3; bot bubbles are paper with a rule-2 border.
- **Live demo:** a square frame showing a scaled iframe over a screenshot fallback. 16:10, or 3:4 below 700px.

### Inputs / Fields
- **Style:** paper fill, 1px muted border, square, 12px 20px padding, 1.0625rem text (so iOS does not zoom).
- **Focus:** 2px focus-azure outline, offset 0, and the border turns focus azure.
- **Error:** the border and message turn error coral. The disabled submit is paper-3 with muted text.

### Navigation
- Desktop links are 500 at label size, ink. Hover and the current section get a 2px azure underline at 0.4em offset.
- The mobile menu is a full-screen paper-2 sheet with links in the display cut. The toggle is two 1.5px bars that cross into an X.
- The brand is a small paper-3 square mark with an azure stroke, plus the name at 112% width with a muted second word.

### Méthode timeline
A numbered `<ol>` on the paper-2 band. A 2px rule-2 track fills with azure as you scroll. Each step marker is a square, 1px azure border, with tabular figures. An active step fills with azure and its number turns to Night Ink. Steps not reached yet have a rule-2 border and a muted title.

## Do's and Don'ts

### Do:
- **Do** keep the ground midnight blue to every edge and move up only in lightness steps (paper → paper-2 → paper-3).
- **Do** keep azure under ~5%: primary buttons, chalk strokes, check marks, the timeline fill, one accent word, link hover.
- **Do** set headings in Mona Sans 300 at 125% width with -0.015em tracking, and item titles in 500 at 100%.
- **Do** draw chalk as SVG strokes or masks coloured by token (`--color-accent`), never as raster art.
- **Do** show live demos in a plain square frame with a 1px veil inset outline and the card lift.
- **Do** use curly apostrophes and French guillemets in all copy.
- **Do** limit motion to drawing chalk and filling the meter, and turn all of it off under reduced motion.

### Don't:
- **Don't** add a warm accent. No ochre, sand or wood: the light is cold.
- **Don't** round a corner anywhere, and don't add a light section.
- **Don't** add glow, glass, blur, bloom, a radial light or a lit edge on a card.
- **Don't** draw fake browser chrome around a demo.
- **Don't** put eyebrows or kickers above headings.
- **Don't** build meta strings joined with middle dots.
- **Don't** fade or slide content in on scroll.
