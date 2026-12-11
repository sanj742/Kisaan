# Marketplace feature and API inventory

All paths in the API column start with /api/v1. Sessions use a host-only HTTP-only cookie. Writes require the configured same-origin header. API results use a data envelope or an error with code, message and request ID. Request validation, payload limits and rate limiting run on the server.

| Feature | Working behavior and data | API |
|---|---|---|
| Accounts and profiles | Farmer and consumer registration, sign-in, sign-out, session recovery and profile edits. Admin is provisioned separately. | POST /auth/signup, /auth/login, /auth/logout · GET/PATCH /me |
| Prototype farmer | A guest can open a private farmer session and publish practice listings visible in the marketplace. The browser cookie controls editing. An existing signed-in account keeps its role. | GET /prototype · POST /auth/demo-farmer |
| Home | Published featured products, registered non-demo farmer and buyer counts, regions with listings and current local forecast | GET /market/summary, /products, /weather |
| Catalog | Search name and description, category, region, price and organic filters, five sorts, grid/list, pagination and a product detail page. Counts, stock and ratings come from PostgreSQL. | GET /products, /products/:id |
| Farmer inventory | Create, edit, publish or hide own listings. An edit based on stale stock or listing details is rejected. | GET/POST /farmer/products · GET/PUT /farmer/products/:id |
| Product photos | Farmer-only upload of JPEG, PNG or WebP up to 3 MB and 16 megapixels. Server re-encodes to WebP and stores bytes in PostgreSQL. | PUT /farmer/products/:id/photo · GET /products/:id/photo |
| Cart and checkout | Device-local guest cart, signed-in consumer cart, guest import, add, change quantity and remove. Checkout verifies the displayed quantities and prices, reserves stock and creates a separate order per farmer. The buyer pays at collection. | GET /cart · PUT /cart/:id · POST /cart/import, /orders |
| Orders and activity | Owned purchases or sales with line items, amounts and collection status. Replaying the checkout key returns the existing orders. Farmers can record collection. | GET /orders · POST /orders/:id/fulfil |
| Order messages | Buyer and selling farmer can coordinate collection in a private, paginated conversation. Use Refresh messages to load new replies. | GET/POST /orders/:id/messages |
| Saved farmers | Save or remove a farm and browse its published listings. | GET /favorites · PUT /favorites/:id |
| Ratings and reviews | After collection a buyer can create or update one review per product. The database supplies the rating and review count. | GET /products/:id/reviews · PUT /products/:id/review |
| Dashboards | Account-specific quantities, recent activity, collection tasks and product history. Farmer order value excludes practice orders. Admin sees account counts. | GET /dashboard, /farmer/farm, /consumer/summary, /admin/summary |
| Weather | Six shortcuts plus searchable Indian settlements from the Open-Meteo geocoder (GeoNames IDs), source timestamp in IST, current readings, seven-day forecast, month-to-date model summary and rule-based weather alerts. General growing tips are editorial. Provider outages show an error and retry. | GET /weather/locations?q=Jaipur · GET /weather?place=1269515 · GET /weather?city=Delhi%2C%20India |
| Schemes and banking | Curated directories, search, category and document filters, official destinations and a local EMI calculator including zero interest. Rates, approvals, applications and bank support belong to the linked institutions. | GET /schemes, /banking |
| Languages and appearance | English, Hindi, Marathi, Tamil, Telugu and Bengali interface text, document language, light and dark themes and saved browser preferences. User-authored names and messages keep their original text. Each selected language loads from a bundled dictionary. Translations include machine-assisted copy and need native-speaker review before a commercial launch. | Browser preferences |
| Help, legal and social | Help and FAQs explain actual usage. Pages identify missing operator policies, support details and social profiles. | Public app routes under /help |
| Discovery and health | Public sitemap index, paginated sitemaps and crawler instructions. Private application pages have a noindex response header. Health verifies the database connection. | GET /health · site-root /robots.txt, /sitemap.xml |
 
The preview contains four explicitly labelled sample listings. Demo orders are for practice. Bank or scheme applications open external sites. Online payments, official mandi pricing, formal farmer verification, shipment tracking, push notifications, external AI, full admin dispute handling and an installable PWA remain outside this release. See the original audit for the proposed business upgrades.
