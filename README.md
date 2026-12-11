# Kisaan Mitra

Kisaan Mitra connects Indian farmers and consumers for direct produce orders and local collection. It runs a React and TypeScript frontend, an Express API and PostgreSQL through Prisma. The original six screens retain their style and photography. Buyers and farmers can register, list produce, coordinate collection and review fulfilled purchases.

**[Deploy on Vercel Hobby](docs/DEPLOY-VERCEL.md)** · **[Deploy on Render and get listed on Google](docs/DEPLOY-FREE.md)** · **[Features and API inventory](docs/FEATURES.md)** · **[Quality report](docs/QUALITY.md)** · **[Original audit](docs/AUDIT.md)**

## Run locally

Install Docker with Compose and Node.js 22.13 or later. From this folder:

```sh
node scripts/setup.mjs
docker compose up --build
```

Open **http://localhost:3000**. Setup generates unique local database and demo passwords in a gitignored `.env`. It preserves an existing file. Compose waits for PostgreSQL, applies the migration and serves the React app and Express API together. Stop with `docker compose down`; the named PostgreSQL volume retains accounts. Keep the same database password when restarting that volume.

To try a real account, choose **Join as Farmer** or **Join as Consumer** on Home. Use the profile icon to edit the name or sign out. A registered farmer sees the recovered farmer dashboard. To demonstrate the prototype without sharing credentials, open **Marketplace → Add New Product → Try as demo farmer**. Enter a product name, description, region, harvest date, price and stock. Leave **Publish listing** selected and save. Open **View listing** in Inventory or search for the item in another browser. Each new demo session has its own farm. Listings persist in PostgreSQL with a demo label. Signing out or losing the session ends access to edit that farm. Set `DEMO_FARMER_ENABLED=false` to disable new demo sessions.

Open **Weather → Find an Indian city**, type a city such as Jaipur, then choose **Search** and select the matching district and state. The dashboard shows the provider timestamp in IST and a seven-day forecast. The browser remembers the chosen city for the weather widgets. An empty database starts with an empty marketplace. Seeding is optional.

**Optional demo accounts.** On a local database, run the following after the app starts:

```sh
docker compose exec -e ALLOW_DEMO_SEED=true app npm run db:seed
```

| Role | Sign-in email | Password |
|---|---|---|
| Farmer | farmer@demo.example | Generated `DEMO_PASSWORD` in your local `.env` |
| Consumer | consumer@demo.example | Same local demo password |
| Admin | admin@demo.example | Same local demo password |

The seed creates four published listings visibly labelled as demo and marks every seeded account as demo. Rerunning the seed preserves existing demo passwords. Use a separate database for demos. Public signup accepts farmer or consumer. Admin provisioning is an operator responsibility.

### Local development

Use a **development** PostgreSQL 16 database. Compose can provide just PostgreSQL; stop a running Compose app first if using its database for development.

```sh
node scripts/setup.mjs
docker compose up -d db
npm ci
npx prisma generate
npm run db:deploy
npm run dev
```

Open **http://localhost:5173**. Vite proxies the API to the Express process on port 3001. Alternatively, point `DATABASE_URL` in `.env` to an existing PostgreSQL database. For the production-style entry point run `npm run build`, `npm run db:deploy`, then `npm start`. `APP_ORIGIN` must exactly match the address used in the browser. Use HTTPS whenever the hostname is outside loopback.

## Features and screenshots

The [feature inventory](docs/FEATURES.md) covers product search and filters, farmer inventory, safe photo uploads, cart, checkout, order messaging and collection, verified-purchase reviews, profiles, saved farms, dashboards, forecasts, government schemes, banking links, languages and themes.

[Desktop home](docs/screens/home-1440.png) · [Mobile home](docs/screens/home-375.png) · [Hindi marketplace in dark mode](docs/screens/marketplace-hindi-dark-375.png)

## Architecture

```mermaid
flowchart LR
    Browser[React · Vite · Tailwind] -->|Same-origin JSON and session cookie| API[Express routes]
    API -->|Validated inputs and authorized actor| Service[Account and marketplace services]
    Service --> Data[Prisma data access]
    Data --> DB[(PostgreSQL)]
    API --> Forecast[Open-Meteo]
    API --> Directory[Curated official links]
```

The React pages share the original header, footer and product card. The app context manages sessions, language, theme and cart state. The browser saves guest preferences and uses the API for account-scoped data. Historical fixtures are preserved for reference. The current app reads published listings from PostgreSQL.

`server/routes/` validates request shape, checks identity/role and serializes responses. `server/services/` handles passwords, signup, session rotation and revocation. `server/data/` configures Prisma, its PostgreSQL adapter and public identity fields. `prisma/` contains the schema, forward migration and opt-in seed.

```mermaid
erDiagram
    User ||--o{ Session : authenticates
    User ||--o| FarmerProfile : owns
    FarmerProfile ||--o{ Product : grows
    Category ||--o{ Product : groups
    Product ||--o{ ProductImage : illustrates
    User ||--o{ CartItem : selects
    Product ||--o{ CartItem : references
    User ||--o{ Order : buys
    FarmerProfile ||--o{ Order : sells
    User ||--o{ Favorite : saves
    FarmerProfile ||--o{ Favorite : follows
    Product ||--o{ Review : receives
    User ||--o{ Review : writes
    Product ||--o| ProductPhoto : stores
    Order ||--o{ OrderMessage : contains
    User ||--o{ OrderMessage : sends
    Order ||--o{ OrderItem : contains
    Product ||--o{ OrderItem : snapshots
```

Prices use integer paise. Order items snapshot the name, unit, quantity and price. The checkout transaction validates the buyer's confirmation and reserves stock across all participating farms. Reviews require a collected purchase.

## HTTP API

[Commerce, directory and weather endpoints](docs/FEATURES.md)

All paths below start with `/api/v1`. Success responses have a `data` property except the 204 logout response. Authenticated calls send the session cookie. Every write requires the configured Origin header. Non-browser clients must send it explicitly and save the returned cookie. JSON bodies are limited to 16 KiB.

| Method and path | Who | Body or result |
|---|---|---|
| GET /health | Public | PostgreSQL readiness and status |
| POST /auth/signup | Public | name (2–100), email, password (12–128), role (consumer/farmer). Creates account and session atomically; 201. |
| POST /auth/login | Public | email, password. Returns account and fresh session; 200. |
| POST /auth/logout | Any session | Revokes the presented token, clears cookie; 204. |
| GET /me | Signed in | Own id, name, email, role, isDemo |
| PATCH /me | Signed in | name only. Updates the actor's account and farmer display name together. |
| GET /farmer/farm | Farmer | Own farm display name, region and listing count |
| GET /consumer/summary | Consumer | Own database order count |
| GET /admin/summary | Admin | Database account counts grouped by role |

Validation failures return 422 with field errors. Other responses include 400 for malformed JSON, 401 for missing/invalid sessions, 403 for origin or role failure, 404 for unknown resources, 409 for registration conflicts, 413 for oversize input and 429 with Retry-After. Each error includes a request ID.

```json
{"error":{"code":"SIGN_IN_REQUIRED","message":"Please sign in to continue.","requestId":"…"}}
```

Passwords use salted Argon2id. Seven-day sessions use 256-bit random tokens with SHA-256 digests stored in PostgreSQL. HTTPS sessions use a Secure, HttpOnly, SameSite=Lax, host-only cookie. Login replaces any presented session. Helmet configures security headers. Authentication has a shared IP budget of 20 requests per 15 minutes and the API has a 300 requests/minute budget per IP. Proxy forwarding headers are untrusted by default. Configure `TRUSTED_PROXIES` only for the actual inbound proxy IPs/CIDRs when the hosting architecture calls for it.

## Verification

Run the following against a development PostgreSQL database. The tests create isolated schemas and remove them afterwards.

```sh
npm run lint
npm run build
npm test
npx playwright install chromium
npm run test:e2e
```

The [quality report](docs/QUALITY.md) includes browser coverage, Lighthouse and remaining limitations. [DEPLOY-FREE.md](docs/DEPLOY-FREE.md) covers free hosting, the health check, farmer onboarding and Google indexing.
