# Future Museum 2046 — Final report

The application contains six rooms, 28 exhibits, an interactive timeline, room-level search and filters, keyboard-operable exhibit dialogs, a climate activity, and a locally saved message for 2046. Historical exhibits link to references, and future scenarios carry a speculative label. Everything needed to run the museum is in the project source and lockfile.

## Launch

Run `npm ci` then `npm run dev`. To show the jury the production version and its budgets, run `npm run build` and `npm run preview`. Start at the entrance in a fresh browser tab with the cache disabled to reproduce the measured route order.

## Measured EROOM results

Clean Chromium 158 profile, HTTP cache disabled through the DevTools protocol, default floor of 100,000 bytes, production preview. Transfers are reported in decimal KB. Positive reduction is lower transfer than the previous room.

| Route | Transfer | Change from previous | EROOM result |
|---|---:|---:|---|
| Entrance | 102.82 KB | — | Baseline |
| Technology & AI | 4.19 KB | 95.92% reduction | Compliant |
| Climate & Environment | 2.12 KB | 49.37% reduction | Compliant, within floor |
| Medicine & Human Health | 1.54 KB | 27.66% reduction | Compliant, within floor |
| Space & Exploration | 1.37 KB | 10.81% reduction | Compliant, within floor |
| The Future | 2.12 KB | 54.57% increase | Compliant, within floor |

Total unique transfer was 114.15 KB. The runtime panel shows observed current and previous transfers, signed reduction, decoded bytes, deduplicated session transfer, configurable floor and museum progress. The independent build report also passed the canonical path for raw and gzip payloads. See `asset-budget.md` for the per-file budget and `browser-validation.json` for exact transfers and warnings.

## Validation

The production build and all five scoring and measurement unit tests passed. Browser automation checked all six routes, direct URLs, desktop (1440 × 950) and mobile (375 × 812) layouts, the timeline, exhibit search and filters, keyboard dialog focus, route navigation and restart, the climate activity, message save and delete, the configurable floor, and independent session-byte calculations. It recorded zero failed local requests and zero uncaught page errors. Both an in-document revisit and a cached return to a new document showed a cache warning.

## Limits

The demonstration covers Chromium and the tested route sequence. Other browsers, servers, visit orders and cache modes can produce different transfers. A module already loaded in the browser can have zero observed transfer on a revisit, which triggers an unverified comparison. The tracker’s session value counts each resource URL once. The future message stays on the visitor’s device. Accessibility checks covered the interactions listed above and did not constitute a full accessibility audit.
