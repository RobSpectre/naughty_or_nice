---
name: North Pole Registry
description: An illustrated Christmas bookplate and a ruled guest register.
colors:
  paper: '#fbf8f0'
  sheet: '#fffdf7'
  cover: '#fcf6e9'
  forest: '#203e34'
  green: '#315440'
  wine: '#782a36'
  muted: '#6b695a'
  gold: '#aa8751'
  foil: '#e3c994'
  rule: '#d7cdb7'
  fine: '#e5dece'
  tint: '#f2eddf'
  star-paper: '#e9efdf'
  coal-paper: '#f7e6e2'
  hover: '#f4efdf'
  focus: '#2d6278'
typography:
  display:
    fontFamily: Cormorant, Georgia, serif
    fontSize: clamp(54px, 6.3vw, 89px)
    fontWeight: 600
    lineHeight: 1.03
    letterSpacing: -0.04em
  headline:
    fontFamily: Cormorant, Georgia, serif
    fontSize: 38px
    fontWeight: 600
    lineHeight: 1.15
    letterSpacing: -0.025em
  title:
    fontFamily: Cormorant, Georgia, serif
    fontSize: 24px
    fontWeight: 600
    lineHeight: 1.15
  body:
    fontFamily: system-ui, sans-serif
    fontSize: 16px
    fontWeight: 400
    lineHeight: 1.45
  label:
    fontFamily: system-ui, sans-serif
    fontSize: 13px
    fontWeight: 600
    lineHeight: 1.55
rounded:
  button: 4px
  frame: 6px
  pill: 20px
spacing:
  icon-gap: 8px
  group-gap: 12px
  toolbar-gap: 16px
  row-inset: 24px
components:
  reset-button:
    backgroundColor: '{colors.forest}'
    textColor: '{colors.sheet}'
    rounded: '{rounded.button}'
    padding: 8px 16px
  selected-filter:
    backgroundColor: '{colors.forest}'
    textColor: '{colors.sheet}'
    rounded: '{rounded.button}'
    padding: 0 16px
  search-field:
    backgroundColor: '{colors.sheet}'
    textColor: '{colors.forest}'
    rounded: '{rounded.frame}'
    height: 50px
    padding: 0 16px
  nice-badge:
    backgroundColor: '{colors.star-paper}'
    textColor: '{colors.green}'
    rounded: '{rounded.pill}'
    padding: 4px 12px
    typography: '{typography.label}'
  naughty-badge:
    backgroundColor: '{colors.coal-paper}'
    textColor: '{colors.wine}'
    rounded: '{rounded.pill}'
    padding: 4px 12px
    typography: '{typography.label}'
  guest-card:
    backgroundColor: '{colors.cover}'
    textColor: '{colors.forest}'
    rounded: '{rounded.frame}'
    padding: 12px
    width: min(420px, calc(100% - 32px))
---

# North Pole Registry

## Overview

**Creative North Star: "An illustrated Christmas bookplate"**

A Father Christmas painting and gold snowflake frame the wine-colored title like the cover of a keepsake. The register below feels like its inside pages. An even column of names, short italic notes and fine horizontal rules make the list easy to scan at a party.

- Cream paper and forest-green ink
- A painted cover with gold ornaments
- Serif names and italic notes over ruled rows

## Colors

Forest anchors the masthead, body text and selected filter. Wine identifies the cover title, Santa’s signature and Naughty verdicts. Green and pale sage pair on Nice verdicts. Gold draws the cover ornaments, book icon and row chevrons. Foil catches the light against the dark masthead.

Paper surrounds the lighter ledger sheet. Tint distinguishes the column headings and filter tray. Muted ink recedes on notes, numbers and counts. Blue marks keyboard focus.

**The Verdict Rule.** Pair each verdict with its written name and its emblem, a star for Nice and a lump of coal for Naughty.

## Typography

Use the locally bundled Cormorant semibold for titles and guest names. Its italic face carries Santa’s voice in the cover subtitle, guest notes and signature. System sans carries the search field, filters, column captions and verdict labels. Keep the count in italic with tabular lining figures.

## Layout

Center the masthead, cover and register on the same measure (1100px maximum). The title occupies the left side of the cover and the painting fades into the paper at its edges. Place the search field and verdict filters directly above the ledger. Align the number, name, note, verdict and chevron across each row (64px tall).

Reduce the page gutters from 36px to 24px at 900px, then to 16px at 650px. At the smaller breakpoint, put the filters on their own line, keep the number and verdict visible and move reading the note into the guest card.

## Elevation & Depth

Distinguish sheets with changes in paper tone and fine rules. The open guest card casts the single diffuse shadow above a dark, translucent green backdrop.

## Shapes

Use gently rounded rectangular frames for the ledger, search field and card. Keep full pill ends for verdicts. Snowflakes and small four-point stars punctuate the cover. Thin rounded strokes connect the book, search and verdict icons.

## Components

- **Search field.** A magnifier leads the name prompt. Keyboard focus outlines the entire field.
- **Verdict filters.** Three adjacent buttons share a tinted tray. The pressed button fills with forest green and reverses its text.
- **Ledger entry.** A gold chevron marks the whole row as actionable. Hover and focus tint the paper. Keyboard focus also draws an inset outline.
- **Guest card.** Center the registry number, guest name, verdict and note inside a double rule. Finish with Santa’s italic signature and place the close button in the upper right.
- **Empty register.** Center a short message and a forest-green reset button below the column headings.

## Do's and Don'ts

- Do carry the cover’s double rules into the guest card.
- Do retain the individual note in the guest card on small screens.
- Don’t use a verdict color on its own.
- Don’t add a separate shadow to each ledger row.
