# Release verification

The production build, strict client/server type checks and ESLint passed. Nine Node tests, including nested API integration cases, passed against disposable PostgreSQL schemas. They cover registration, roles, session expiry, upload decoding, review eligibility, authorization of order conversations, stale stock edits, checkout replay, competition for the last unit and sitemap visibility.

The Playwright suite runs at 375 and 1440 pixels. Its four journeys per viewport cover registration and session restoration, original route navigation and guest cart search, farmer listing through collection and buyer review, and all six language choices across reloads with light/dark mode. Each run uses an isolated database schema. Native-language editorial review is still pending.

The visual sweep directly loaded Home, Marketplace, Dashboard, Weather, Schemes, Banking, registration and cart at both widths. It reported zero horizontal document overflow, zero failed image decodes and zero uncaught page errors. The original six screens were compared to their baseline captures. Actual sales data, empty states, theme controls, source attribution and removal of sample claims account for intentional differences. The original photography is served locally. The initial JavaScript payload measured approximately 85 kB gzipped after language dictionaries were split out.

| Homepage Lighthouse lab preset | Performance | Accessibility | Best practices | SEO | Largest contentful paint |
|---|---:|---:|---:|---:|---:|
| Mobile | 77 | 95 | 96 | 100 | 2.8 s |
| Desktop | 95 | 95 | 96 | 100 | 0.5 s |

One local Chromium production-server run per preset. Actual public hosting, network conditions and free-tier cold starts have different latency. Lighthouse still flags insufficient contrast with the original colors. The production-dependency audit reported zero known advisories in this run. The local preview and automated tests do not measure real traffic capacity or guarantee Google indexing.

The original design evidence is in docs/baseline in the complete archive. The smaller deployment archive omits historical screenshots and the old published bundle. Current screenshots are in docs/screens.
