# Kisaan Mitra · Phase 0 audit

**3 December 2026 · Decision requested:** approve recovery of the editable frontend and the backend foundation. The six deployed screens can already run locally from the reference included in this project. The uploaded source cannot rebuild them. Four sample products power both the marketplace and the dashboard. A shopper can search, filter and add items to the header count, but cannot open a cart, register or place an order.

[Open the screenshot index](baseline/INDEX.md) · [Live deployment](https://kisaanmitra-san.vercel.app/) · [Audited source revision](https://github.com/Sanjeety7/kissan-mitra/tree/45556d13ee94f19b853cfe314e3217f74b33137b)

## Run the reference

From the extracted project root, run the following command and open `http://localhost:3000/`. Navigate using the site's links. Python 3 serves the published HTML, JavaScript and CSS without a build step. The five original photographs still load from Pixabay and Pexels. Use this copy for design review only. The names, sales, weather, loan offers, scheme figures and verification claims are historical demo content.

```sh
python3 -m http.server 3000 --bind 127.0.0.1 --directory docs/baseline/reference
```

## Evidence and coverage

- Compared all 16 files in the uploaded ZIP to Git commit `45556d13ee94f19b853cfe314e3217f74b33137b`. All matched byte for byte. Neither the archive nor the public branch history contains the imported screens. The live deployment's build commit is unknown.
- Read the shipped application code, its data constants, route declarations, event handlers and compiled styles. Ran the published app locally. Independently visited the live origin with Chromium and exercised the public controls. Compared the six screens' main content with the local reference at both widths.
- Captured 57 full-page PNGs directly from the deployment, including all six screens, three additional banking tabs, interaction states, missing destinations and a direct-load 404. Six additional images show the dormant farmer branch and its two farmer-only broken destinations. For those six, a browser-only fixture changed the initial role on the local copy. There is no public farmer session. The deployed service and frozen files were untouched.
- The captures use 375 × 812 and 1440 × 900 CSS-pixel viewports, DPR 1, Chromium, en-US formatting and the Asia/Kolkata time zone. Full-page heights vary. Images finished decoding before capture. At 375px the banking page measures 467px wide. Its screenshots preserve the visible 375px slice. The header and Tailwind breakpoints determine the mobile layout.
- Inspected application requests and browser storage through the flows. Observed document, JavaScript, stylesheet, image and favicon traffic. Observed zero business API requests. Both browser storage areas were empty after reload. The audit covers public client behavior and the supplied source. Private infrastructure behind the hosting account is outside this evidence.

## Stack and file inventory

| Files | Current purpose |
|---|---|
| `App.tsx`, `main.tsx`, `index.html` | React entry, BrowserRouter and six route declarations. HTML imports `/src/main.tsx`; the archive puts both TSX files in the root. |
| `index.css`, `tailwind.config.js`, `postcss.config.js` | Three Tailwind directives, theme tokens, spacing and keyframes, PostCSS and Autoprefixer. The class scanner targets `src/**`. |
| `package.json`, `package-lock.json` | npm lockfile v3. Locked React/React DOM 18.3.1, React Router DOM 6.30.1, Lucide React 0.344.0, Vite 5.4.8, React plugin 4.3.2, TypeScript 5.6.3, Tailwind 3.4.17 and ESLint 9.12.0. Versions describe the archive. |
| `vite.config.ts`, `vite-env.d.ts` | React plugin, Lucide dependency optimization exclusion, Vite client types. |
| `tsconfig.json`, `tsconfig.app.json`, `tsconfig.node.json` | Strict application and build-tool projects. Application config only includes `src`. |
| `eslint.config.js`, `.gitignore`, `README.md` | Flat ESLint configuration with TypeScript and React hooks rules, ignores including `.env`, one-line project title. |
| Missing imports | `context/AppContext`, `components/Header`, `components/Footer`, `pages/{Home,Marketplace,Dashboard,Weather,Schemes,Banking}`. Product-card and weather-widget renderers are identifiable in the bundle. Their original filenames are unknown. |
| Audit additions | `docs/AUDIT.md`, `docs/baseline/INDEX.md`, two viewport directories, local role-fixture captures and `docs/baseline/reference/` with the exact public runtime. |

The shipped UI uses a sticky white header, KM monogram, system sans-serif stack, Lucide strokes, green hero gradient, amber CTA, blue weather panel, white cards, gray surfaces, rounded corners and subtle shadows. Its shared container uses `max-w-7xl` and responsive side padding. The navigation changes at the Tailwind medium breakpoint. Listings use one, two, three or four columns depending on width. Source theme tokens include primary green `#16a34a`, accent amber `#eab308`, secondary orange, success, warning and error scales, and fade, slide and gentle bounce keyframes. Preserve the compiled styles and screenshots as comparison references during source recovery.

## Routes, screens, components and roles

| Route | Screen and component inventory |
|---|---|
| All routes | AppProvider with user, language and cart state; BrowserRouter, App shell, Header, language dropdown, mobile menu, bell badge, cart/profile links, main outlet and Footer. Footer has quick links, social icons, support links and contact details. |
| `/` | Home. Hero, farmer-satisfaction badge, four platform counters, six benefit tiles, three shared product cards, support-service links, compact weather widget and two join CTAs. |
| `/marketplace` | Marketplace. Search, category and region selects, More Filters panel, min/max price, organic checkbox, sort, result count, grid/list controls, reusable product card and empty result. |
| `/dashboard` | Dashboard. Welcome text, four role-specific metrics, quick actions, activity feed, recent orders or top products, compact weather widget, tasks and alerts. Consumer by default; farmer is a conditional branch of this screen. |
| `/weather` | Weather Dashboard. Six-city selector, current conditions, seven-day forecast, four crop recommendations, two alerts, monthly summary and irrigation, harvest and pest tips. |
| `/schemes` | Government Schemes. Statistics, search/category, More Filters, two scheme cards, eligibility, benefits, documents, deadline and external application links, empty result, application steps, notices and help. |
| `/banking` | Banking Services. Four in-page tabs: Loan Products, EMI Calculator, Banking Services, Bank Partners. Loan cards, amount/rate/term fields and sliders, result panel, service cards, partner cards and assistance tiles. Tabs share one URL. |
| Linked with no route handler | `/cart`, `/profile`, `/register`, `/product/1` through `/product/4` (pattern `/product/:id`), `/orders`, `/favorites`, `/activity`, plus farmer-only `/add-product` and `/inventory`. In-app navigation leaves the header and footer around an empty main element. Any unmatched path has the same problem. |
| Direct requests | Public GET for each of the five registered non-home paths returned 404. A bookmark or reload fails even though navigation from Home works. `/vite.svg` also returns 404. |

**Roles.** Every visitor starts with the same hardcoded, “verified” consumer. No guest login, session or role selection exists. The farmer branch changes KPIs, quick actions and product headings. It has no normal entry point. No admin route or role enforcement exists. The two join links both go to the same unresolved registration URL.

**Shared components.** The application-specific renderers in the published entry are the provider and its context hook, shell, header, footer, product card, compact weather widget, and the six route screens. The sections above are inline render blocks where no separate application renderer is present. Third-party components include React StrictMode, Router, Routes, Route, Link and Lucide SVGs. The icon set includes navigation, cart, bell, user, weather, location, filters, grid/list, finance, social, rating and alert glyphs. Keep the existing icons and their sizing on recovery.

## Feature inventory

“Working” means the described interaction produced its expected result in the browser. “Mocked” means the app supplies fixed example data. “UI-only” means a control or a marketing claim lacks the corresponding service. “Broken” means a reachable action produces an empty destination, invalid result or failed response.

| Feature | Status | Evidence and current data source |
|---|---|---|
| Home navigation, support shortcuts, desktop/mobile menu | Working | Router links reach all six screens from the homepage. Mobile toggle opens and closes the five navigation links. |
| Platform scale, happiness, verification and quality claims | Mocked | Home counters, benefit copy and trust labels are literals. No verification or statistics source. |
| Language picker | Working / UI-only | Six choices: English, Hindi, Marathi, Tamil, Telugu, Bengali. The selection updates provider state and the header name where visible. Hindi leaves the page copy in English. Reload resets state. |
| Bell and profile | UI-only / broken | Bell permanently shows 3 and has no action. Profile opens an unhandled URL. |
| Footer | Working / UI-only | Five quick links navigate. Three social icons and five support/legal links target `#`. The contact block displays literal text. |
| Join as Farmer / Consumer | Broken | Both CTAs open `/register`; no form or onboarding. |
| Listings, featured products, photos, stock, organic labels, ratings | Mocked | Four bundled records; Home displays the first three. Five third-party photo URLs include the hero. All four listing photos loaded in the capture. Review totals and farmer names are constants. |
| Search, category, region and advanced filters | Working | Browser filters product name and description, category, region, inclusive price range and organic flag together. “Grains” yields two; adding Punjab yields one. Organic alone yields three. Region options omit Jharkhand despite a Jharkhand listing. “mango” finds the banana because of its description. |
| Sorting, list/grid and no results | Working | Verified name, ascending/descending price, rating and harvest date; list changes the grid to one column. An unmatched query renders “No products found”. |
| Product detail | Broken | All four product-card URLs render an empty main region. |
| Add to cart and header count | Working, memory only | Two adds to the same item produced a count of 2. SPA navigation preserves it. Reload resets it. Provider implements remove, update and clear functions without a cart screen. Adds have no stock ceiling. |
| Cart, checkout and purchase | Broken / absent | The cart link opens an empty body. No checkout screen, payment integration, order creation, receipt or fulfilment flow. Digital-payment copy in Banking describes a service. |
| Consumer dashboard and recent orders | Mocked | Four KPI literals. “Recent Orders” uses the first three catalog records, their prices and stock. Sales-oriented activity and farming tasks appear for this consumer. |
| Farmer dashboard and management | Mocked / broken | Local role fixture shows four farmer KPIs and “Top Performing Products” from the catalog slice. Add Product, Inventory and Orders have no screens. Weather shortcut works. |
| Track Orders, Saved Farmers, View All activity | Broken | Dashboard links resolve to missing routes. Browse Products and Weather Updates navigate correctly. |
| Weather location | Working selection / mocked readings | Switching Delhi to Mumbai changes the displayed city. Temperature remains 28°C, humidity 65%, wind 12 km/h, rainfall 0 mm. All six cities share one data object. |
| Forecast, advisories, tasks, alerts and monthly summary | Mocked | Forecast dates are 15–21 December 2024. Messages, tips, task priorities and “this month” figures are static. No forecast provider or AI call. |
| Schemes catalog, metrics, steps and notices | Mocked | Two bundled records and fixed aggregate claims (“25+” active). PM-KISAN displays a 2024 deadline. No sync, source timestamp or eligibility determination. |
| Scheme search and category | Working | Title/description and category filter the two records, including a real empty-result view. |
| Schemes More Filters | UI-only | Click toggles a boolean that the render never reads. No new fields or list change. |
| Scheme applications and help | Working links / UI-only tracking | Two official-domain links open a new tab with opener protection. Helpline/email use URI handlers. The app does not submit applications or track them. Recipient availability and program terms were not verified. |
| Banking tabs, loan/service/partner cards | Working navigation / mocked content | Two static loan offers, four services and six partner entries. Rates, limits, ratings and partner status have no verified source. |
| Banking Apply Now, Learn More, View Products, live chat, branch finder | UI-only | Buttons have no handlers; assistance tiles are display blocks. No lender, chat, payment or location integration. |
| EMI calculator | Working for positive inputs / broken edge cases | ₹100,000 at 7.5% for 5 years yields ₹2,004/month. Text fields and sliders change the estimate. Zero rate produces ₹NaN; zero tenure also makes the denominator zero. Number fields accept values outside slider bounds. Totals use the rounded monthly EMI. |
| Deep linking, error and loading UX | Broken / incomplete | Five direct route requests return 404. Missing routes have no in-app 404. Catalog and scheme searches have empty states. No business request loading, retry or API error states exist. |

**Scope boundaries.** Uploads, review submission, buyer–seller chat, AI inference and official mandi comparisons have no implemented workflows. “Real-time” prices, credit, support and quality claims alone cannot establish these capabilities. Where an existing control promises a destination, wire it in the recovery plan. A new AI feature, financial transaction service or entirely new workflow needs its own agreed scope.

## Security, privacy, accessibility and performance

| Finding | Exposure and proposed treatment |
|---|---|
| Public identity data | The shipped JavaScript includes a fixed user's full name, email, phone, location, role and verified flag. Anyone downloading the bundle receives them. Confirm consent/provenance and replace with clearly fictional demo identity before a public rebuild. |
| Client-only trust | No server identity, authorization, private data boundary or inventory/order validation exists. Before accepting real data, derive the actor from a secure server session and enforce role and resource ownership in every protected route. Public catalogue reads return only published fields. |
| Keys and config | Static review of the archive and delivered application found no apparent API credentials, payment keys, password hashes or private key material. Public addresses and phone numbers are personal/contact data. The hosting account, private environment and original missing files were unavailable for review. Keep provider secrets server-side; provide a value-free `.env.example`. |
| Dependencies | npm's audit of the archive lockfile reported 24 affected package entries (1 critical, 15 high, 6 moderate, 2 low). Production-only audit reported 3 high entries in React Router DOM, React Router and its underlying router. The critical entry is cross-spawn in the full tree. Advisory counts include transitive packages; review patched compatible versions and retest navigation before release. This does not establish exploitation of the live site. |
| Response headers and remote media | The home response included HSTS. CSP, frame restrictions, nosniff, Referrer-Policy and Permissions-Policy were absent from the observed response. Restrict allowed origins and framing, and set cookie/session protections when building the API. Photos currently depend on two external hosts. Verify rights, availability and accessible descriptions before caching or replacing any asset. |
| Data integrity | There is no payment handoff. Weather, reviews, banking figures and “verified” claims look authoritative. Use source/date and explicit demo or unavailable states before public use. Never turn a provider outage into a fabricated successful result. |

**Accessibility.** axe-core checks on the local byte-matched runtime at both widths found unnamed buttons/links, unnamed selects and insufficient contrast. On desktop Home, axe identified three unnamed buttons, four unnamed links and twelve contrast failures. The white 14px bold “KM” on green has a measured 3.29:1 ratio against the 4.5:1 text target. The cart add button is nested inside a product link and its visibility depends on hover. Provide separate keyboard-operable controls, visible focus, accessible names, explicitly associated labels and menu state announcements during recovery. Flag colour, focus and mobile banking overflow changes for visual approval. Keep an original screenshot beside any proposed accessibility exception.

**Performance.** Lighthouse 13.7.0, Chromium 156, one navigation run per preset on the live homepage, through this environment's network. These are baseline lab observations. The Lighthouse presets use their own dimensions and throttling, separately from the screenshot widths.

| Preset | Performance | Accessibility | Best practices | SEO | LCP | Total blocking time | CLS |
|---|---:|---:|---:|---:|---:|---:|---:|
| Mobile | 83 | 73 | 96 | 100 | 3.5 s | 340 ms | 0 |
| Desktop | 99 | 73 | 96 | 100 | 1.0 s | 50 ms | 0.042 |

The public build serves 246,841 bytes of JavaScript and 24,484 bytes of CSS before transfer compression. Photos use external full image URLs without per-viewport source sets. Introduce image dimensions, responsive variants and below-fold lazy loading with screenshot comparisons. Paginate catalogue results when they move into PostgreSQL.

## Verification results

| Check | Result |
|---|---|
| Archive install and lint | `npm ci` installed 277 packages. `npm run lint` exited successfully. Missing screens are outside lint coverage. |
| Archive type check | `tsc -b` failed with TS18003 because the configured `src` directory contains no inputs. |
| Archive production build | `npm run build` failed because Rollup could not resolve `/src/main.tsx`. Simply moving the entry would still leave the nine app imports unresolved. |
| Archive tests | `npm test` reports a missing script. No unit, integration, E2E or CI definitions were included. |
| Browser checks | Verified local rendering for all six routes and exercised the live site at both widths. Checked search/filter combinations, sort ordering, empty states, cart count and refresh reset, locale behavior, weather selection, scheme filters, calculator inputs, mobile navigation and missing destinations. No real purchase, submission, notification or external message was sent. |
| Source fidelity | Archive and Git trees matched. SHA-256 values for the reference files appear in the screenshot index. The closest executable baseline available is the actual deployed bundle. Editable TypeScript for the missing components still needs recovery. |

In a keyboard check, Tab reached the language button and Enter opened it. Escape left it open. On Marketplace, tabbing from a card focused the unnamed add button while its computed opacity remained zero.

## Proposed architecture

Keep Vite, React 18, React Router, Tailwind and Lucide. Recover the missing screens into editable strict TypeScript from the route tree, the observed rendering logic, the existing theme and the captured states. Keep the frozen assets under documentation as the acceptance reference. The first recovery commit should render the same six screens with explicitly isolated demo data, pass a build from a clean checkout and match both baselines. Flag any intentional visible change, including truth-in-demo labels, for review.

| Layer | Responsibility |
|---|---|
| React frontend | Restore `src/main.tsx`, `src/App.tsx`, `pages/`, `components/`, `context/`, then add `api/` and narrowly scoped hooks. Use existing links, visual tokens and breakpoints. Every remote view gets loading, empty, error/retry and success states. |
| Express + TypeScript | Mount a same-origin `/api/v1` service, with a Vite proxy in development. Route handlers authenticate, enforce access, validate input with Zod and map domain errors. Services own business rules and Prisma repositories own persistence. Serve the SPA fallback for document navigation while keeping real asset and API 404s. |
| PostgreSQL + Prisma | Versioned SQL migrations with foreign keys, checks, unique constraints and indexes. Apply migrations before rolling out dependent code. Seed a disposable demo environment with fictional records that are labelled demo; production starts without seeded identities or fabricated activity. |
| Authentication | Argon2id password hashes, random opaque session tokens stored hashed, expiring and revocable. Secure, HttpOnly, SameSite cookies, session rotation, CSRF/origin checks on writes, throttling on authentication and costly endpoints. Signup permits farmer/consumer only. Admin provisioning is separate from public signup. |
| External data and files | Server-only adapters and environment variables for weather and curated official content. Record source, observation date and retrieval time. Serve last known data with a stale label or show unavailable. Farmer uploads use authenticated ownership checks, type and size validation, image decoding, metadata stripping and random object keys. Select providers and hosting within an approved budget. |
| Delivery | Docker Compose runs app/API/PostgreSQL locally. CI runs lint, type check, unit/integration/UI tests and a clean build. Plan a single-origin deployment or path proxy with managed PostgreSQL. Verify the selected free plan's current limits, region, backups and cold starts in the deployment guide before launch. |

### Proposed relational model

UUID primary keys unless specified. Store monetary values in integer paise, quantities as constrained decimals with a declared unit, timestamps in UTC, and displayed calendar dates in the applicable local timezone. Use migration-level checks for positive quantities and nonnegative prices. Mark records with foreign-key references as archived where deleting them would destroy purchase history.

| Table(s) | Keys, relationships, constraints and principal indexes |
|---|---|
| users, sessions | Unique normalized email, password hash, role, account status, language and timestamps. Sessions FK to user, unique token hash, expires_at, revoked_at, indexed by user/expiry. Keep credentials out of all serializers. |
| farmer_profiles, user_addresses | Profile PK/FK user_id, display name, farm/location, contact visibility. Addresses FK to owner. Never include private contacts or delivery addresses in public listings. Verification status and reviewer metadata are gated below. |
| categories, products, product_images | Unique category slug; product FKs to farmer and category, SKU/slug, name, description, state, price, unit, available quantity, organic declaration, harvest date, publication status. Unique (farmer_id, sku); indexes on status/category/state/price, farmer/status, and (created_at,id). Images FK to product with key, alt, order and unique (product_id,position). Full-text index if search volume warrants it. |
| carts, cart_items | One active cart per user, FK to owner. Unique (cart_id,product_id), positive quantity. Re-read authoritative product state and price for placement. |
| checkouts, orders, order_items | Checkout belongs to one consumer and has unique (consumer_id,idempotency_key) plus request fingerprint. One order per seller per checkout. Immutable address, price, unit and product-name snapshots; buyer/seller FKs, consistent computed totals, indexes on (buyer_id,created_at,id) and (seller_id,created_at,id). Item quantities positive. Explicitly distinguish order placement from payment. |
| favorites, reviews | Composite unique (consumer_id,farmer_id). If review entry is approved, link author to an eligible purchased item, unique (author_id,order_item_id), rating constrained to 1–5 and moderation state. Derive aggregates from visible reviews. |
| schemes, scheme_notices, bank_products, bank_services, bank_partners | Editorial records with official link, eligibility/terms, applicable dates, reviewed_at, source, display order and publication status. Relate notices to schemes and products to partner. Publish checked content; mark expired notices. Index published category and dates. |
| weather_snapshots | Location/provider, issued_at, fetched_at, expires_at, current readings, forecast and alerts with units; unique (provider,location,issued_at), index (location,issued_at). Keep advisory authorship distinct from measurements. |
| Only with Phase 3 approval | order_status_events FK order/actor plus transition and time; inventory_movements FK product/order_item with deduplication key; payments, payment_events with unique provider order/payment/event IDs; verification_requests FK farmer/reviewer, private document keys; disputes FK order/parties; notifications FK user/event plus unique dedupe key; mandi_quotes unique by source/date/market/commodity/variety/unit. Derive analytics from orders with an agreed definition of earnings. |

### Proposed API list

Paths below are relative to `/api/v1`. Responses use `{data, meta?}` and paginated lists carry a cursor. Errors use `{error:{code,message,fields?,requestId}}`. Use 400/422 for malformed or invalid input, 401/403 for missing session/forbidden action, 404 for missing or concealed resources, 409 for conflicts and 429 for throttling. Provide stable pagination with a unique tie-breaker and a bounded page size.

| Endpoints | Access and contract |
|---|---|
| POST /auth/signup, /auth/login, /auth/logout; GET /me; PATCH /me | Signup/login public and rate-limited. Authenticated logout invalidates the session. The owner can edit permitted profile/locale fields only. Never accept role or verified status through a profile update. |
| GET /categories, /products, /products/:id, /farmers/:id | Public published catalogue and public farmer profile. Products accept search, category, region, organic, price bounds, sort and cursor. Return server-derived availability and review counts. |
| POST /products; PATCH or DELETE /products/:id; POST /products/:id/images; DELETE /products/:id/images/:imageId | Farmer role plus listing ownership on every write. Delete archives a published listing with history. Validate media and scope access to final object keys. |
| GET /cart; PUT or DELETE /cart/items/:productId; DELETE /cart | Authenticated consumer's cart. Set absolute quantities for retry safety; return authoritative totals. |
| POST /orders; GET /orders, /orders/:id, /dashboard, /activity | Place an order with an idempotency key, ownership and server price checks. Buyer views purchases; farmer views only their seller-specific portion. Dashboards/feeds aggregate the actor's records and handle zero purchases/listings honestly. |
| GET /favorites; PUT or DELETE /favorites/:farmerId; GET /products/:id/reviews | Authenticated owner for favorites. Public reviews are published only. A future POST /orders/:id/items/:itemId/review requires verified purchase and defined eligibility. |
| GET /weather, /schemes, /schemes/:id, /scheme-notices, /bank/products, /bank/services, /bank/partners | Public read-only resources with source/date metadata. Validate location and filter values. Scheme applications remain outbound unless a real workflow is explicitly approved. Keep the EMI formula local and unit tested. |
| Gated business endpoints | PATCH /orders/:id/status and GET /orders/:id/history; POST /payments/razorpay/orders, /payments/razorpay/verify and /webhooks/razorpay; GET/PATCH /admin/verification-requests/:id; scoped admin users, listings, orders and disputes; GET /farmer/analytics, /notifications, /mandi-quotes and PATCH /notifications/:id/read. Webhook ingress uses provider signature validation, raw body and deduplication; other writes require the proper session and ownership. |

### Build order and acceptance

1. **After Phase 0 approval, recover a buildable client.** Keep the source stack, component boundaries and styling. Restore the nine missing imports. Add explicit route-not-found handling, isolate historical fixtures, and compare the six routes at both widths. Capture intentional differences separately. Fix direct navigation in hosting without rewriting API or asset URLs.
2. **Phase 1 foundation.** Add Express, strict shared contracts, Prisma migrations, PostgreSQL, local Compose and labelled seeds. Implement authentication, session expiry/revocation, role/ownership checks, Zod validation, rate limits, secure headers and a redacted error envelope. Add migration and authorization integration tests, including cross-user access denial. Run lint/type/test/build; report and wait.
3. **Phase 2, one vertical slice per review.** First listings/search/detail and farmer inventory editing with image upload; then identity/profile and saved farmers; then cart, checkout and owned order views. Resolve UI promises using real records. Define fulfilment/payment collection before taking any real order. Continue with dashboard aggregates, weather, schemes/official links and sourced banking information. Repair calculator edge cases. Preserve each of the six language choices, with truthful availability and approved translations. For learning resources, legal/support, bank contact and social links, obtain verified destinations or show an honest unavailable state. Do not fabricate bank applications, legal text, translations, AI output or successful transactions.
4. **Per-slice release checks.** Unit-test money, quantity, EMI and transitions; API-test invalid inputs, authorization, idempotency and failure rollback. Playwright covers signup, farmer listing, consumer ordering and, after approval, fulfilment. Compare each changed screen to both baselines including keyboard navigation; report any material colour/spacing conflict. CI must pass lint, types, tests and production build. Add documented API contracts, architecture/ER diagrams, setup, demo accounts by role, limitations and current free-tier deployment instructions. Re-run Lighthouse under the same presets. Stop after Phase 2 for approval.

### Phase 3 options for individual approval

| Option | Proposed acceptance condition |
|---|---|
| Order lifecycle | Persist placed, accepted, packed, shipped, delivered and cancelled with legal transitions, actor/timestamp history and permission checks. |
| Razorpay test payments | Server creates orders using authoritative paise totals. Verify payment signatures and raw-body webhooks, reject replays, reconcile out-of-order events, and visibly label test mode. |
| Inventory concurrency | Use conditional stock updates in one database transaction with order creation. Simultaneous buyers cannot both buy the last unit; retries and cancellation release stock exactly once. Do not launch inventory-backed purchasing until this invariant is covered. |
| Farmer verification | Private submissions, restricted review, recorded approval/rejection and an accurate public badge. |
| Farmer analytics | Seller-scoped totals, top products and earnings with date windows and defined cancellation/refund handling. |
| Admin panel | Server-authorized users, listings, orders and dispute queues with auditable actions. |
| Order notifications | Create deduplicated events after commit; restrict recipients and track read/delivery state. |
| Hindi/English and installable PWA | Reviewed translations, persisted locale, install metadata and low-bandwidth caching. Keep private pages, checkout and sensitive API responses out of public caches. |
| Official mandi prices | Identify official source, market, commodity, variety, unit and observation date. Normalize comparable units; show stale/missing states explicitly. |

**Approval checkpoint.** The next decision is whether to recover the six editable screens against this baseline and start Phase 1. The source-recovery path does not require another ZIP. The nine Phase 3 options remain separate decisions. The audit branch contains documentation, screenshots and a frozen runtime. No paid service, production write or application migration was used.
