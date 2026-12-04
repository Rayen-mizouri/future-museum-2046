# Future Museum 2046

**Discover the future without consuming it.**

A virtual museum built for Nuit de l’Info 2026 and the EROOM challenge. Its six rooms span a historical archive (2006–2026) and clearly marked speculative scenarios (2027–2046). Search exhibits within a room, filter by category and era, open exhibit details, explore a city design activity, and leave a message for 2046. Historical exhibit dialogs include reference links.

## Run locally

Requires Node.js 20.19+ on the 20.x line, or 22.12+. Install dependencies from the lockfile.

```sh
npm ci
npm run dev
```

Open the address printed by Vite. To demonstrate the production version and regenerate the asset budget:

```sh
npm run build
npm run preview
```

A production host should serve `dist/` at the site root and serve `index.html` for client routes such as `/medicine`. The exhibition works with no external service after install. Reference links open external sites only when selected.

## Bonus game: Archive Escape (Project MNEMOSYNE)

`/game` hosts **Project MNEMOSYNE**, a 3D cybersecurity escape game, outside the six-room EROOM journey (linked from the header and the entrance). The game is a standalone page in `public/mnemosyne/`, with Three.js 0.160.0 bundled locally (`three.min.js`, MIT licence included), so no third-party request is made. The route only embeds the game after the visitor presses **Launch the game**, so the 0.7 MB 3D engine is never part of a room's measured transfer unless the visitor chooses to play. The original game documentation is in `docs/mnemosyne-game.md`.

## How EROOM is measured

- Each link opens a lazy route. The tracker reads Browser Navigation Timing and Resource Timing for that transition and settles after 160 ms with no new resource entries and after room images are loaded. The first visit includes the HTML document and establishes the baseline. Interrupted or timed-out visits are flagged.
- **Current page transfer** is the sum of observed `transferSize` during the navigation window. It includes HTTP response header estimates and any transferred encoded body. **Current decoded body** sums `decodedBodySize` for the entries exposed by the browser. Already loaded JavaScript modules can produce no new timing entries on a repeat visit.
- **Unique session transfer** counts each positively measured resource URL once and treats the HTML fallback document as one shared resource. This is a deduplicated sum of observed transfers, rather than all wire traffic. The unique URL ledger persists across reloads in the same tab where session storage is available.
- The default floor is **100 KB** (100,000 bytes). For complete samples, the cap for a subsequent page is `max(floor, previousTransfer × 2/3)`. Above the floor the required reduction is at least one third. At or below the floor, staying within it is sufficient. The tracker still displays the signed percentage change when both samples support it. The floor can be changed during the visit in the expanded tracker.
- If the previous weight is available, reduction is `(1 − currentTransfer / previousTransfer) × 100`. A cached, interrupted, missing, or incomplete sample can prevent a verdict. An amber warning marks such samples. Extra transfers outside the room window still contribute to the session if the browser exposes them.
- Browser cache policies, revalidation, header accounting, concurrent requests, and available timing data can change observed weights. Already-loaded shared code has no further transfer cost during the same document visit. The clean test uses the six-room forward order as its reproducible demonstration. Arbitrary navigation is evaluated in its actual order.

## Project layout

- `src/App.jsx` contains routing, deferred room entry points, and navigation.
- `src/pages/`, `src/components/`, and `src/data/` contain the rooms, shared interface, and local JSON exhibits.
- `src/services/` contains EROOM scoring, navigation sampling, and the unique transfer ledger.
- `src/index.css` uses Tailwind CSS and custom styles. Illustrations use local SVG and CSS. Lucide supplies tree-shaken icon components. No external fonts, autoplay media, or third-party requests are needed to view the museum.
- `scripts/budget.mjs` walks the Vite manifest, charges shared files on first use, and reports raw and independently gzipped bytes. It writes Markdown and JSON reports under `docs/`. These budgets are reproducible payload sizes and exclude HTTP headers.
- The UI includes a skip link, visible focus states, semantic landmarks, a keyboard-operable native dialog, responsive layouts, live measurement and result status, and reduced-motion support. The future message is stored locally in the browser and can be cleared from its form.

## Verify

```sh
npm test
npm run build
npm run test:browser
```

Browser validation uses the production preview on port 4179, an installed Chromium, and two browser contexts. If Chromium is installed elsewhere, set `CHROME_PATH` to its executable before running the test. The machine-readable results are written to `docs/browser-validation.json`.
