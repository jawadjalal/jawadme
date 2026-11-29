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

## Round 3

- **Measured:** LCP 1.20 s on the throttled phone, 0.38 s at 1440. Axe 0. No console errors. Drag lands.
- **Judge:** 6.8 (accepts 6.0 to 7.5), so **4.8 after minus 2 (4.0 to 5.5)**.
- **Weakest (moderate):** the results at about 120 px are more than double the bar's 36 to 56 px ceiling, so the page shouts its stats.
- **Then:** in the drag the ghost card sits on top of the ask's text (moderate); the Trash pill sits at the phone fold (minor); every piece ends in the same "ask about this" (minor).
- **Fixed:**
  - Results now top out at 76 px (5vw): still the loudest type on the wall, closer to the bar.
  - Near the ask the dragged piece shrinks (to 45%) and straightens, as if the membrane is already pulling it in, so it never covers what the visitor is about to type.

## Round 4

- **Measured:** LCP 0.96 s on the throttled phone, 0.30 s at 1440. Axe 0. No console errors. Drag lands.
- **Judge:** 6.3 (accepts 5.5 to 7.0), so **4.3 after minus 2 (3.5 to 5.0)**. Flat against round 3 within the judge's own range.
- **Weakest (moderate):** every piece ends in the same "ask about this" link, so the wall reads as a template.
- **Then:** the soft trash panel is a flat box with three small cards (moderate); the strips run at thumbnail size (moderate); the ghost still touches "growth role" (minor).
- **Fixed:**
  - With a mouse, "ask about this" appears only when its piece is hovered or focused; the drag is the way in. On touch it stays.
  - Soft trash runs as Rico's zoomed crop: the iframe renders at 1.25x in a 16:10 frame, so the live cards and the pill fill it with no inner scroll.
  - MenuFit shows three screens, not four, each about a third larger.

## Round 5

- **Measured:** LCP 0.96 s on the throttled phone. Axe 0. No console errors.
- **Judge:** 6.8 (accepts 6.0 to 7.6), so **4.8 after minus 2 (4.0 to 5.6)**.
- **Weakest (major):** with "ask about this" hidden until hover, the judge read the drag as the only way in. This reverses round 4's complaint, and the ask itself is always on screen in the column.
- **Then:** results around 70 px still above the bar's 56 px (moderate); the live site's own phone layout clips a card (minor).
- **Fixed:** the link is always shown, quiet (grey) until its piece is hovered; results top out at 56 px, the bar's ceiling.

## Round 6

- **Measured:** LCP 0.94 s on the throttled phone, 0.30 s at 1440. Axe 0 at 1440, 768 and 390. No console errors, no horizontal scroll. Drag lands.
- **Judge:** 6.4 (accepts 5.6 to 7.0), so **4.4 after minus 2 (3.6 to 5.0)**.
- **Weakest (major):** after soft trash no piece carries a finished result at scale; the wall reads as an index. Round 3 asked for the opposite (results too loud), so the judge is oscillating.
- **Then:** "hiring?" only near the foot (moderate; the column already says "hiring? here's my cv" on every screen); the ask's white box with soft corners (minor, 6 px).
- **Fixed:** the token's thumbnail is a crop of soft trash's logo card, so it reads at 32 px.

## Where it stands

Six rounds. The judge has scored 6.2, 6.4, 6.8, 6.3, 6.8, 6.4: every round inside the previous round's range, so after round 3 the changes are not moving its number. Its last two "major" findings contradict its earlier ones. That is the known ceiling of an anchored Haiku judge, so the stop rule (nothing above minor) is **not met**, and the next real signal is Jawad's own look on localhost.

Open, in order:
1. Scale after the first screen: one more piece shown at full width and at its own scale (the composer film is the candidate).
2. The free-ads post (24.9k views, 522 likes) needs a source in PROOF.md before it can carry a result.
3. Ambitious's user count (WorkOS) and Jawad's own words for roles and availability ("evenings, weekends and holidays" is a placeholder to confirm).
4. The films are not in git yet: GitHub refused 12 MB pushes on this connection. They are in `public/v4/` on disk and on the box.
