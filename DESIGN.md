---
name: Club Vital UCEBOL
description: Programa de puntos de la farmacia de la Clínica Universitaria UCEBOL, vestido como un envase de medicamento.
colors:
  ucebol: "#0c5496"
  ucebol-700: "#0a4580"
  marino: "#0d2e6e"
  marino-900: "#091f4c"
  vida: "#2f7a35"
  vida-claro: "#3d8c41"
  ambar: "#e0a040"
  ambar-claro: "#f6e3bd"
  carton: "#ffffff"
  mostrador: "#eef3f8"
  filete: "#c9d5e3"
  tinta-suave: "#3d5378"
  alerta: "#b42318"
  bronce: "#9a5f2e"
  plata: "#5d6a78"
  oro: "#866608"
  platino: "#2f3a4a"
typography:
  display:
    fontFamily: "Archivo, Arial Narrow, sans-serif"
    fontSize: "clamp(3.2rem, 13vw, 6rem)"
    fontWeight: 900
    lineHeight: 0.9
    letterSpacing: "-0.02em"
    fontVariation: "'wdth' 125"
  headline:
    fontFamily: "Archivo, Arial Narrow, sans-serif"
    fontSize: "clamp(1.9rem, 5vw, 2.75rem)"
    fontWeight: 800
    lineHeight: 0.9
    letterSpacing: "-0.02em"
    fontVariation: "'wdth' 125"
  title:
    fontFamily: "Archivo, Arial Narrow, sans-serif"
    fontSize: "1.25rem"
    fontWeight: 800
    lineHeight: 0.9
    letterSpacing: "-0.02em"
    fontVariation: "'wdth' 125"
  figure:
    fontFamily: "Archivo, Arial Narrow, sans-serif"
    fontSize: "1.35rem"
    fontWeight: 900
    lineHeight: 1
    fontFeature: "'tnum' 1"
    fontVariation: "'wdth' 100"
  body:
    fontFamily: "Atkinson Hyperlegible Next, system-ui, sans-serif"
    fontSize: "1.0625rem"
    fontWeight: 400
    lineHeight: 1.55
  label:
    fontFamily: "Archivo, Arial Narrow, sans-serif"
    fontSize: "0.95rem"
    fontWeight: 700
    letterSpacing: "0.01em"
    fontVariation: "'wdth' 75"
rounded:
  celda: "2px"
  troquel: "3px"
  dato: "4px"
spacing:
  gutter: "16px"
  gutter-sm: "24px"
  row: "12px"
  section: "56px"
  container: "72rem"
components:
  button-ambar:
    backgroundColor: "{colors.ambar}"
    textColor: "{colors.marino-900}"
    typography: "{typography.label}"
    rounded: "{rounded.troquel}"
    padding: "12px 22px"
    height: "48px"
  button-ambar-hover:
    backgroundColor: "#eab259"
  button-azul:
    backgroundColor: "{colors.ucebol}"
    textColor: "{colors.carton}"
    typography: "{typography.label}"
    rounded: "{rounded.troquel}"
    padding: "12px 22px"
    height: "48px"
  button-azul-hover:
    backgroundColor: "{colors.ucebol-700}"
  button-linea:
    textColor: "{colors.ucebol}"
    rounded: "{rounded.troquel}"
    padding: "8px 16px"
    height: "44px"
  campo:
    backgroundColor: "{colors.carton}"
    textColor: "{colors.marino}"
    rounded: "{rounded.troquel}"
    padding: "11px 14px"
    height: "48px"
  caja:
    backgroundColor: "{colors.carton}"
    rounded: "{rounded.troquel}"
  franja-bronce:
    backgroundColor: "{colors.bronce}"
    textColor: "{colors.carton}"
    padding: "20px 28px"
  franja-plata:
    backgroundColor: "{colors.plata}"
    textColor: "{colors.carton}"
    padding: "20px 28px"
  franja-oro:
    backgroundColor: "{colors.oro}"
    textColor: "{colors.carton}"
    padding: "20px 28px"
  franja-platino:
    backgroundColor: "{colors.platino}"
    textColor: "{colors.carton}"
    padding: "20px 28px"
  tab-activa:
    backgroundColor: "{colors.marino}"
    textColor: "{colors.carton}"
    typography: "{typography.label}"
    rounded: "{rounded.celda}"
    height: "44px"
---

# Design System: Club Vital UCEBOL

## Overview

**Creative North Star: "La Caja de Medicamento"**

Every surface is a well-made pharmacy box. White matte carton sits on a pale counter. Flat bands of printed colour carry identity the way a dosage stripe does, and level (Bronce, Plata, Oro, Platino) reads as concentration. Rules and figures are set like a package insert (prospecto): hairline 1px rules between rows, tabular figures aligned right, labels in a narrow condensed cut. Nothing glows, floats, or blurs. Depth is the thickness of cardboard.

The system is light only. It was chosen from the use scene: a brightly lit pharmacy counter and a phone in a clinic waiting room. Density is calm on the client surfaces and tighter on the cashier and admin surfaces, but both use the same carton, bands and rules. Legibility leads, because the audience includes older adults and chronic patients. Body text never drops below 0.9rem, controls are at least 44px tall, and every band carries white text at AA contrast.

The house rejects the generic "loyalty club" page: no gradient heroes, no glass cards, no confetti, no photographic stock. The only raster in the system is the clinic's own logo.

**Key Characteristics:**
- White carton boxes (`caja`) on a pale blue-grey counter, with a 1px rule border and a soft cardboard shadow.
- Flat full-bleed colour bands (franjas) as the main identity device; tiers are four stacked bands.
- Package-insert rows: 1px rules between items, label left, tabular figure right.
- Wide uppercase Archivo (wdth 125) for packaging display; narrow Archivo (wdth 75) for labels; Atkinson Hyperlegible Next for reading.
- Almost-square corners (2 to 4px).
- Hand-drawn 24px stroke icons (1.75 stroke, round caps).

## Colors

A clinic palette taken from the UCEBOL logo, flattened into printed ink: two blues, one green, one amber, and four metal-tone tier inks, all on white carton.

### Primary
- **Azul UCEBOL** (#0c5496): the brand ink. The registration band, primary buttons, figures for points, links and "Ver tabla" summaries, icon strokes, filled blister cells, the 6px rule under the app header, and the first chart series. Hover deepens to **Azul Prensa** (#0a4580).

### Secondary
- **Marino Envase** (#0d2e6e): the default text ink (body colour is marino) and the heavy 2px rule under box headers. Fills the footer, the active cashier tab, step numerals and tooltips. **Marino Profundo** (#091f4c) is the text colour on amber.

### Tertiary
- **Verde Vida** (#2f7a35): the logo green darkened for AA text. Points earned, discount percentages, completed blister cells, success notices, the "24 h" claim. **Verde Logo** (#3d8c41) is the logo's original green, reserved for non-text use.
- **Ámbar Botica** (#e0a040): the action and attention ink. The registration button, the focus ring, text selection, trophy icon, the second chart series. **Ámbar Prospecto** (#f6e3bd) is its paper tint: highlighted figures on the blue band and footer, warning notices, small "receta" tags.

### Tier inks (franjas de concentración)
- **Bronce** (#9a5f2e), **Plata** (#5d6a78), **Oro** (#866608), **Platino** (#2f3a4a): flat band fills for each level, always with white text. Plata and Oro were darkened from their natural metal tones so white text clears 5.1:1.

### Neutral
- **Cartón** (#ffffff): every box, the header, card bodies, inputs.
- **Mostrador** (#eef3f8): the page background, the empty blister tray, hover fills on quiet controls.
- **Filete** (#c9d5e3): every 1px rule, box border, input border, empty blister cell.
- **Tinta Suave** (#3d5378): secondary text, captions, sub-labels, chart ticks.
- **Alerta** (#b42318): errors, expired points, near-expiry warnings, invalid field borders.

### Named Rules
**The Flat Ink Rule.** Colour is printed, never lit. Bands and fills are single flat values; no gradients, glows or tinted overlays.

**The Concentration Rule.** Tier inks only ever identify a level. They appear as bands, tabs and card headers for that tier and are never used as decoration or as chart series.

**The White-on-Band Rule.** Any text on a band (ucebol, marino, vida, any tier ink) is white or Ámbar Prospecto, at 90% opacity minimum.

## Typography

**Display Font:** Archivo, variable width axis (with Arial Narrow, sans-serif)
**Body Font:** Atkinson Hyperlegible Next (with system-ui, sans-serif)
**Label Font:** Archivo at wdth 75, uppercase

**Character:** Archivo stretched wide reads like the brand name on the front of a box; pinched narrow it reads like the dosage line on the side panel. Atkinson carries everything a patient has to read, chosen for low-vision legibility.

### Hierarchy
- **Display** (900, clamp(3.2rem, 13vw, 6rem), 0.9): the product name on the landing front face only. Uppercase, wdth 125.
- **Headline** (800, clamp(1.9rem, 5vw, 2.75rem), 0.9): section titles. Uppercase, wdth 125, balanced wrap.
- **Title** (800, 1.25 to 1.5rem): box headers, chart titles, tier names (1.75rem). Uppercase, wdth 125.
- **Figure** (700 to 900, 1.35rem in rows, 1.9rem on the card, up to 3.5rem on tier bands): every number. Archivo at wdth 100 with tabular figures. Codes (UCB-, cupones) add 0.06 to 0.08em tracking.
- **Body** (400, 1.0625rem, 1.55): reading text, 34 to 40rem measure on the landing. Lead lines step up to 1.1 to 1.125rem; secondary lines step down to 0.95rem in Tinta Suave.
- **Label** (600 to 700, 0.875 to 1.05rem, 0.01em, uppercase): field labels, table headers, KPI labels, nav links, tabs, tags, side notes on box headers. Archivo wdth 75.
- **Button** (700, 1.0625rem, uppercase): Archivo at wdth 110.

### Named Rules
**The Tabular Figure Rule.** Every point total, price, percentage and code is set as a figure (Archivo, tabular). Numbers never appear in the body face where they can be compared.

**The Two-Width Rule.** Archivo appears only wide (wdth 125, display) or narrow (wdth 75, labels), plus 100 for figures and 110 for buttons. Body copy is always Atkinson.

## Layout

A single centred container (max 72rem) with a 16px gutter on phones and 24px from the small breakpoint up. Sections are full-bleed bands of carton, mostrador, ucebol or marino, alternating so each section reads as a new face of the box; content inside keeps to the container. Vertical rhythm is 56px per section (py-14), with 40px gaps between columns (56px on large screens for the landing front face).

Two-column splits appear only at the large breakpoint (1024px): front face 1.25fr / 1fr, health section 1fr / 1.15fr, client dashboard 22rem card column / fluid. Below that everything stacks, and the client card becomes the first block. On the client surface the card column is sticky at large widths.

Inside boxes, rows run 12px vertical padding with 16 to 20px horizontal padding and a 1px rule between rows. The registration form lays its fields in one row on medium screens (1.1fr 1.2fr 1fr auto) and stacks on phones.

## Elevation & Depth

Mostly flat, with one material shadow. Depth is the thickness of carton on a counter, not floating UI. Bands are fully flat. Boxes carry a soft, blue-tinted, low shadow. The card (solapa) and tooltips lift a step further.

### Shadow Vocabulary
- **Caja** (`box-shadow: 0 1px 2px rgb(13 46 110 / 0.06), 0 8px 24px -8px rgb(13 46 110 / 0.18)`): every carton box at rest.
- **Levantada** (`box-shadow: 0 2px 4px rgb(13 46 110 / 0.08), 0 18px 40px -12px rgb(13 46 110 / 0.28)`): chart tooltips and elements that sit above a box.
- **Solapa** (`filter: drop-shadow(0 14px 22px rgb(13 46 110 / 0.22))`): the client card only, as a drop-shadow so it follows the die-cut tab silhouette.

### Named Rules
**The Cardboard Rule.** Shadows are always tinted with marino, never neutral black, and always soft and offset downward. Bands never carry a shadow.

## Shapes

Almost-square, die-cut geometry. Boxes, buttons, inputs, notices and step numerals use a 3px corner (troquel). Inner pieces that sit inside a container (blister cells, tags, the active segment of a tab group, legend swatches) use 2px. Data marks get a 4px rounded end on the value side only (bar tops, horizontal bar ends). Full circles appear only on the clinic logo.

Stacked bands round only the outer corners: the first tier band rounds its top, the last its bottom, so the four read as one printed strip. The client card's tab is a clip-path trapezoid (shoulders cut at 9% each side). Dashed rules mark folds and tear lines: a 2px dashed marino rule is the fold where the card tab meets the body; a dashed 1px border marks a redeemable coupon. Solid 1px rules divide rows; a 2px marino rule underlines a box header; a 1px marino rule frames the landing contents label top and bottom.

## Components

### Buttons
Solid, square-shouldered, uppercase. They feel pressed into the box, not floating.
- **Shape:** 3px corner (troquel), minimum height 48px (44px for compact header actions).
- **Ámbar:** amber fill, Marino Profundo text. Reserved for the one joining action. Hover lightens to #eab259.
- **Azul:** Azul UCEBOL fill, white text. The default primary action on carton. Hover deepens to Azul Prensa.
- **Línea:** transparent, Azul UCEBOL text and 1.5px border in the same ink; hover adds a 7% blue wash. For secondary and header actions ("Ingresar").
- **States:** 160ms transitions on the exit ease; pressing drops 1px; disabled is 55% opacity with no movement. Icons trail the label at 20px.

### Cards / Containers (Caja)
- **Corner Style:** 3px.
- **Background:** Cartón on a Mostrador page.
- **Shadow Strategy:** Caja shadow (see Elevation).
- **Border:** 1px Filete.
- **Internal Padding:** 16 to 20px horizontal; headers 16px top, 12px bottom, closed by a 2px marino rule; rows divided by 1px Filete rules (prospecto rows).

### Inputs / Fields (Campo)
- **Style:** white fill, 1.5px Filete border, 3px corner, minimum height 48px, 1.0625rem text, placeholder #5f7393.
- **Hover:** border darkens to #9fb3cc.
- **Focus:** border becomes Azul UCEBOL with a 3px 20% blue halo; caret is Azul UCEBOL.
- **Error:** border turns Alerta; the message sits below in a 3px notice with an alert icon.
- **Label:** narrow uppercase label above the field, 6px gap. On a blue band the label is white at 90%.

### Navigation
- **Header:** a white carton strip with a 1px Filete bottom rule, logo plus the two-line club wordmark at left (wide "Club Vital", narrow sub-label in Tinta Suave). App surfaces add a 6px Azul UCEBOL band under the header.
- **Links:** narrow uppercase labels in Azul UCEBOL, 3px corner, hover fills Mostrador.
- **Segmented tabs (cashier):** a carton tray with a 1px rule and 4px inset; the active segment is Marino with white text at 2px corner; inactive segments are Azul UCEBOL text with a Mostrador hover. Minimum 44px tall.

### Prospecto Rows
The package-insert list: label (or icon plus two-line label) on the left, a tabular figure on the right in Azul UCEBOL (purchases), Verde Vida (earned or health points) or Marino (values). 1px Filete between rows, 12px row padding. Used for the club composition, health actions, challenges and movement history.

### Tier Bands (Franjas de nivel)
Four flat bands stacked with no gap, one per level, each in its tier ink with white text: wide tier name and narrow threshold on the left, benefits in the middle, a large tabular discount figure on the right with a narrow "de descuento" caption. Rounded only at the outer ends of the stack.

### Client Card (Tarjeta Solapa)
The die-cut flap of the box. A trapezoid tab in the tier ink carries the narrow club name; the card header is a band in the same tier ink (wide "Tarjeta de socio", narrow "Nivel X"); a dashed fold line; then a carton body with the QR, the card code as a tracked figure, and a two-cell split (points in Azul UCEBOL, discount in Verde Vida) divided by 1px rules. Lifted with the Solapa drop-shadow.

### Blister
Challenge progress as a flat blister strip: a Mostrador tray with a 1px rule and 4px inset, holding one 20px-tall cell per step (up to 12). Empty cells are carton with a Filete border; filled cells are Azul UCEBOL; once the challenge is complete every filled cell turns Verde Vida. Always carries an accessible label ("Título: 2 de 3").

### Charts
One axis, light 1px gridlines at 0, 50% and 100%, bars at most 24px wide with a 4px rounded value end, the last value labelled in a tabular figure. Two series use Azul UCEBOL and Ámbar Botica with a legend; single series use Azul UCEBOL. Hover or keyboard focus shows a Marino tooltip with the Levantada shadow. A "Ver tabla de datos" disclosure with the full table is always present. Charts sit inside a Caja.

### Notices
3px-corner strips. Success: Verde Vida fill, white text, check icon. Warning: Ámbar Prospecto fill with a 1px amber border. Error: Alerta text on a pale red tint with an alert icon.

### Motion
The registration band prints once on load: a left-to-right clip-path reveal over 900ms on the exit ease (`cubic-bezier(0.16, 1, 0.3, 1)`). Secondary content can fade up 6px over 600ms after a 250ms delay. State transitions run 160ms on the same ease. Under reduced motion all animation and transition collapses to 1ms, looping motion stops, and the level simulator switches state instantly with no transition.

The authored moments, all on the same exit ease (motion styles live in `src/app/movimiento.css`, client helpers in `src/components/movimiento.tsx`):
- **The box in your hand (focal):** the member card settles in when it enters the viewport (600ms), its flap tab unfolds from the fold line (rotateX -100deg to 0, 800ms), and with a mouse the card tilts toward the pointer (up to ~7deg, shadow shifting sideways but always offset downward) and springs back on leave. No tilt on touch or under reduced motion.
- **Level simulator (the one interactive exception to 160ms):** the slider readout follows the thumb instantly; derived figures count to their new value in 300ms; the tier stamp re-stamps (300ms) only when the tier changes; the ruler marker travels 400ms; the matching tier band lifts (scale 1.02 + Levantada shadow, 300ms). Every band reserves the "Tu nivel" tag slot so the stack never changes height; the band that stops being active stays on top for 300ms so its shadow fades instead of vanishing.
- **Supporting:** the ECG pulse under the title draws once (1400ms) and its dot beats three times; Composición rows stagger once (55ms step); blister pills drop into their cells one by one when the blister enters the viewport; the marino "precinto" tape scrolls in a 42s loop, pausing offscreen, on hover or focus and with its own pause button; admin chart marks grow from the baseline; the cashier receipt prints in top to bottom (clip-path, 600ms).
- Content is visible by default: entrance states are applied only after JavaScript measures the element off screen.

## Do's and Don'ts

### Do:
- **Do** build every surface from carton boxes on the Mostrador counter: white fill, 1px Filete border, 3px corner, Caja shadow.
- **Do** carry identity on flat full-bleed bands: Azul UCEBOL for the main action band, Marino for the footer, tier inks for levels.
- **Do** set every number in tabular Archivo figures, right-aligned in prospecto rows.
- **Do** divide list content with 1px Filete rules instead of gaps or separate cards.
- **Do** keep text on bands white (or Ámbar Prospecto for a highlighted figure) and keep every tier band at 4.5:1 or better.
- **Do** keep controls at least 44px tall and primary buttons and fields at 48px.
- **Do** give every chart a single axis, a legend when there are two series, and the data table disclosure.
- **Do** draw new icons in the house style: 24px viewBox, 1.75 stroke, round caps and joins, currentColor.

### Don't:
- **Don't** use gradients, glassmorphism, blur or glows; colour is flat printed ink.
- **Don't** round surfaces beyond 4px; circles are for the clinic logo only.
- **Don't** use tier inks for anything other than identifying a level.
- **Don't** use amber as text on white; it is a fill, focus and series colour, and amber series need direct labels plus the table.
- **Don't** add photographs or stock imagery; the clinic logo is the only raster.
- **Don't** add a dark theme; the system is light by design for a lit pharmacy.
- **Don't** set body copy in Archivo or labels in Atkinson.
