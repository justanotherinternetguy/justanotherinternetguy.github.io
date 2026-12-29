# Design: noon, nobody home

The usual way to draw "the Wired" is a black screen, green mono type and glitches. This does the opposite: overexposed daylight, quiet serif type, nothing flickering. What is wrong is in the shadows.

## The one rule

A shadow is the exact negative of the page. Shadows are white shapes with `mix-blend-mode: difference`, so whatever they fall on inverts and stays readable. Night is the whole page inverted, and there the shadows are light.

So every colour has a partner, `#FFFFFF` minus itself. Change one, change the other (`src/styles/global.css`).

| Token | Day | Night | For |
|---|---|---|---|
| `--sky` | `#F1F5EA` | `#0E0A15` | top of the page, text on ink |
| `--ground` | `#DDE5D3` | `#221A2C` | bottom of the page |
| `--ink` | `#160F1E` | `#E9F0E1` | text, wires, blocks of shadow |
| `--ink-2` | `#51475F` | `#AEB8A0` | dates, labels |
| `--rule` | `#A9B3A1` | `#564C5E` | row lines |
| `--wash` | `#CDD7C3` | `#32283C` | inline code, quotations |
| `--link` | `#9B0F2E` | `#64F0D1` | links, focus, "ours" in charts |
| `--seen` | `#5B3E96` | `#A4C169` | visited links |

Text is at least 5.5:1 on `--ground` and `--wash`. Code blocks use the opposite light's colours.

## Type

- **Redaction** (OFL) for everything you read. It has grades that break down into bitmap. The grade means one thing only: a post's age (`src/utils/decay.ts`: 30, 90, 180 days, counted from the build). In the archive a title is whole again under the pointer or focus. Never use the grades as decoration.
- **Libre Franklin** for dates, tables, controls and anything beginning "1st" (Redaction's 1 looks like an l).
- **Iosevka** for code.

## Parts

- **The wire** (`Layout.astro`): the site's links hang from it, one wire per row of links. The current section hangs lower, in shadow. Touching a link plucks the wire.
- **The pole** (`Shadows.astro`): stands in the gap between the text and the side column, or at the right edge where there is no side column. Below 1000px only the crossarm shows.
- **The someone** (`Shadows.astro`, moved by `Layout.astro`): gets closer after 7 seconds without input, and by a larger step when the tab is hidden. Never moves while the visitor does, never goes back, and is remembered for the visit (`sessionStorage`).
- **Blocks of shadow:** `mark`, the current link, won schools, the sorted column. Ink behind sky-coloured text, square corners. This is the only emphasis; there are no cards, borders around boxes, or drop shadows.

## Motion

Shadows swing into place on the first page of a visit. After that things move only when touched, except the someone. The "animations" switch and `prefers-reduced-motion` stop all of it. Shadows are left out in print, forced colours and high contrast.

## Day and night

Follows the visitor's clock (night is 19:00 to 6:00) until they use the switch.
