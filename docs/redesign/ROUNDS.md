# Look-and-fix rounds

Each round: a production build on the Agent37 box, stills at 1440, 768 and 390 (Playwright, `docs/redesign/rN/`), axe, a throttled phone LCP (4x CPU, 1.6 Mbps, 150 ms), a scripted drag of a piece into the ask, then one blind Haiku judge against `BAR.md`. The judge's score is reported minus 2, its known lift.

## Round 1

- **Measured:** LCP 0.86 s on the throttled phone (the h1), 0.28 s at 1440. No horizontal scroll. Axe: 1 serious (`scrollable-region-focusable` on the phone strips). Drag: lands, token reads "about soft trash".
- **Judge:** 6.2 (accepts 5.5 to 7.0), so **4.2 after minus 2 (3.5 to 5.0)**.
- **Weakest:** the dragged card and the token showed a broken image, so the signature looked unfinished.
- **Then:** the wall is a long stack of near-identical captioned tiles in small grey type, and hiring sits at the very bottom; on the phone the ask bar covers soft trash's Trash button.
- **Fixed:**
  - The broken image was a poster pushed to the box after the server started. Posters for both live pieces are now captured from the live sites, so the poster and the iframe match.
  - The ghost card now takes the page's face (it was falling back to a serif).
  - Wide tiles get a two-column caption, titles go from 17 to 22 px and results to 28 px, so a piece reads by its result first.
  - The column gets an index of the wall with each piece's result ("23.9k views", "1.5m users", "won the internship"); the piece in view is set in ink. It replaces the three proof lines.
  - "hiring? here's my cv" is in the column, always in reach.
  - The phone column is shorter (index hidden), so soft trash starts higher.
  - Axe: the scrolling strips are focusable regions with a label.
  - The membrane bulges harder (30 to 46 px) and swells round a piece once it is inside.
  - The share image moved to the app root, so the home keeps it.

## Round 2

- **Measured:** LCP 1.04 s on the throttled phone, 0.30 s at 1440. Axe 0 at all three widths. No console errors. Drag lands.
- **Judge:** 6.4 (accepts 5.8 to 7.0), so **4.4 after minus 2 (3.8 to 5.0)**.
- **Weakest (major):** below the first screen the wall is a uniform stack of near-equal captioned pieces; it reads as a standard portfolio after the hero.
- **Then:** on the phone the docked ask covers content from the first screen; at 1440 the soft trash panel is mostly empty ground with small cards.
- **Fixed:**
  - Results became the page's typography: "23.9k views", "1.5m users" and "won the internship" are set at display size (up to 120 px) above their pieces, so the wall alternates between big type and work.
  - Pairs are uneven: shaders 4 columns beside button maker 2, captain sidebar 2 beside ignaru 4, ambitious 2:1.
  - Okara moved after the ads, so two big results never sit together.
  - On the phone the ask sits under the line and only docks to the bottom once it has scrolled away, with a spacer so nothing jumps.
  - The column's height uses `svh`, and its footer sits under the index.
  - Not changed: the soft trash panel. It is the live component at its own layout; zooming the iframe makes it scroll inside.
