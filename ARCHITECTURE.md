# Nutrox — Architecture & File Reference

Single source of truth for what's in this codebase and how it fits together.
Read this instead of re-scanning `src/` from scratch. Update it when you add,
rename, or meaningfully change a file's responsibility.

## Stack & version pins (do not casually upgrade)

| Package | Version | Why pinned |
|---|---|---|
| Next.js | 16.2 | Turbopack default, async `params`/`searchParams`/`cookies()`, `middleware` renamed to `proxy.ts`, Tailwind v4 (`@theme` in CSS, no `tailwind.config.ts`) |
| Prisma | **6.x** (not 7) | Prisma 7 removed `url` from `datasource` and requires driver adapters + `prisma.config.ts`. v6 keeps the classic flow. |
| next-auth | v5 beta | New `auth()`/`handlers` API, not the v4 `getServerSession` pattern |
| Zod | v4 | |
| Zustand | v5 | |
| React | 19.2 | Canary features via Next's App Router |

Market: **Morocco**. Currency **MAD** (stored as integer centimes). Payment =
**Cash on Delivery only** (no Stripe). UI copy is French except the header,
which was deliberately matched word-for-word to the English design prototype
(`design_handoff_nutrox/prototypes/Nutrox Homepage v2.dc.html`) at the user's
request — this is an intentional inconsistency, not a bug.

## Local dev

```bash
cd nutrox
npm run dev          # Turbopack dev server, http://localhost:3000
npm run db:studio    # Prisma Studio — browse/edit the SQLite DB visually
npm run db:migrate   # after editing prisma/schema.prisma
npm run db:seed      # re-run prisma/seed.ts
npm run db:reset     # drop + recreate + reseed
npx tsc --noEmit     # typecheck (has been kept green after every change)
```

Seeded logins: **admin@nutrox.ma / admin123** (ADMIN), **sam@example.ma /
password123** (CUSTOMER). No self-serve path to ADMIN exists — only seeded or
DB-promoted.

DB is **SQLite** locally (`prisma/dev.db`, gitignored) for zero-setup dev. The
schema is written to be **portable to PostgreSQL** for production: no native
enums (SQLite doesn't support them — statuses/roles are `String` fields
validated by Zod/const-array "enums" in `src/lib/enums.ts`), no Postgres-only
column types, `Event.metadata` is a JSON string not a native `Json` column.
To go to production: flip `provider = "postgresql"` in `prisma/schema.prisma`,
point `DATABASE_URL` at Neon/Supabase/Vercel Postgres, `prisma migrate deploy`.
No model changes needed.

---

## Directory map

```
nutrox/
├─ prisma/
│  ├─ schema.prisma          Full data model — see "Data model" below
│  └─ seed.ts                 Wipes + reseeds: 7 categories, 8 brands, 12
│                              products (MAD prices), 2 banners, admin +
│                              customer user. Run via `npm run db:seed`.
├─ next.config.ts             Security headers (CSP/HSTS/X-Frame/etc.),
│                              images.remotePatterns (Unsplash + catbox.moe
│                              for admin-uploaded product photos)
├─ src/
│  ├─ proxy.ts                 Next 16's `middleware` replacement. Layer 1 of
│  │                            the 3-layer admin gate: fast redirect for
│  │                            unauthenticated /admin or /account requests.
│  ├─ types/next-auth.d.ts     Module augmentation: session.user.{id,role}
│  │
│  ├─ lib/                     Framework-agnostic logic, importable from
│  │  │                        both Server and Client Components
│  │  ├─ db.ts                 Prisma client singleton (hot-reload safe)
│  │  ├─ auth.ts                NextAuth v5 config: Credentials provider
│  │  │                        (bcrypt), JWT session strategy (required for
│  │  │                        Credentials), PrismaAdapter, role→JWT→session
│  │  │                        callback chain
│  │  ├─ guards.ts              requireAuth() / requireAdmin() (redirect-based,
│  │  │                        for Server Components) and assertAdmin()
│  │  │                        (throw-based, for Server Actions). Layers 2+3
│  │  │                        of the admin gate — every mutation re-checks
│  │  │                        role server-side; the client is never trusted.
│  │  ├─ enums.ts               String-literal "enums" (ROLES, ORDER_STATUSES,
│  │  │                        ORDER_FLOW, PAYMENT_METHODS, BANNER_SLOTS,
│  │  │                        EVENT_TYPES) — single source of truth shared
│  │  │                        by Prisma string columns, Zod schemas, and UI.
│  │  ├─ money.ts               formatMoney() (centimes → "1 799 MAD" via
│  │  │                        Intl.NumberFormat fr-MA), discountPct()
│  │  ├─ queries.ts             All read-side Prisma queries for the
│  │  │                        storefront: getCategories, getFeaturedProducts,
│  │  │                        getDealOfTheDay, listProducts (filter/sort for
│  │  │                        browse), getBrowseFacets, getProductBySlug,
│  │  │                        getRelatedProducts, getAllProductSlugs /
│  │  │                        getAllCategorySlugs (sitemap), toCard() mapper
│  │  │                        → ProductCardData. Marked `server-only`.
│  │  ├─ admin.ts               Read-side queries for the admin console:
│  │  │                        getDashboardStats, adminListProducts,
│  │  │                        adminListOrders, adminListBanners. `server-only`.
│  │  ├─ rate-limit.ts          In-memory fixed-window limiter (rateLimit(),
│  │  │                        clientIp()) — used by /api/events and
│  │  │                        /api/search/suggest. Swap for
│  │  │                        @upstash/ratelimit + Redis for multi-instance
│  │  │                        prod deployments.
│  │  ├─ product-art.ts         Ported from design_handoff_nutrox's
│  │  │                        product-art.js: hand-built studio-render SVG
│  │  │                        illustrations (fridge, tv, phone, washer,
│  │  │                        headphones, laptop, etc.) used as photo
│  │  │                        stand-ins. pickArtKind() maps a product
│  │  │                        name+category to the right illustration.
│  │  │                        getProductPhotoUrl() optionally resolves a
│  │  │                        real Unsplash photo per product/category.
│  │  ├─ whatsapp.ts            WhatsApp click-to-chat helper: WHATSAPP_NUMBER
│  │  │                        (from NEXT_PUBLIC_WHATSAPP_NUMBER — the store's
│  │  │                        own number), waLink() builds wa.me links,
│  │  │                        waDisplay() pretty-prints, normalizeMaPhone()
│  │  │                        converts a customer's local MA number
│  │  │                        (06…/+212…/00212…) to wa.me form for the admin
│  │  │                        order-contact button, WA_MESSAGES holds
│  │  │                        prefilled FR templates (storefront + admin→
│  │  │                        customer). Free — no paid WhatsApp API needed.
│  │  ├─ settings.ts            Admin-editable key/value store settings
│  │  │                        (Setting model). getWhatsappNumber() = DB
│  │  │                        setting → env fallback. Written only via the
│  │  │                        saveSettings action (/admin/settings). All
│  │  │                        storefront WhatsApp surfaces read this, so the
│  │  │                        number is changeable from the admin panel
│  │  │                        without redeploying.
│  │  ├─ dom-effects.ts         triggerFlyToCart() — imperative DOM animation
│  │  │                        (clones a small dot, flies it from the clicked
│  │  │                        button to #header-cart-tile, then removes it).
│  │  │                        Not React state — direct DOM manipulation for
│  │  │                        a one-shot visual effect.
│  │  ├─ store/cart.ts          Zustand + persist (localStorage key
│  │  │                        "nutrox-cart"). CartLine shape, add/remove/
│  │  │                        setQty/clear/open/close/toggle, selectCount,
│  │  │                        selectSubtotal selectors. Guest cart; not yet
│  │  │                        merged into the DB on login.
│  │  ├─ store/wishlist.ts      Zustand + persist (localStorage
│  │  │                        "nutrox-wishlist") — guest-only id list.
│  │  │                        Logged-in wishlist state actually lives in the
│  │  │                        DB (WishlistItem table) via
│  │  │                        (shop)/account/actions.ts; WishlistButton
│  │  │                        reconciles both (see below).
│  │  └─ validations/
│  │     ├─ auth.ts             loginSchema, signupSchema (Zod)
│  │     └─ checkout.ts         checkoutAddressSchema, checkoutItemSchema,
│  │                            checkoutSchema (Zod) — server-side validation
│  │                            for the COD order-placement action.
│  │
│  ├─ components/               Shared UI, mostly Client Components
│  │  ├─ Logo.tsx                Orange bolt tile + "Nutrox" wordmark
│  │  ├─ Header.tsx              3-tier sticky header matching the v2
│  │  │                         prototype 1:1 (English labels: "Deals",
│  │  │                         "Phones", "All departments", "Hello, Sam /
│  │  │                         Account & orders", "Your cart", "Track
│  │  │                         order"/"Support" with icons). Search input
│  │  │                         always rendered (not hidden behind a
│  │  │                         responsive breakpoint — this was a real bug
│  │  │                         where sm:/md: unhide classes silently failed
│  │  │                         for one user). Active department gets an
│  │  │                         inset orange underline.
│  │  ├─ CartDrawer.tsx          Right-side slide-over cart (qty steppers,
│  │  │                         remove, free-shipping progress bar, checkout
│  │  │                         CTA)
│  │  ├─ Footer.tsx              Benefits bar + link columns
│  │  ├─ ProductScene.tsx        Renders a product's visual: real photo if
│  │  │                         imageUrl/getProductPhotoUrl resolves one,
│  │  │                         else the matching product-art.ts SVG
│  │  │                         illustration on a pastel category-tinted
│  │  │                         background tile.
│  │  ├─ ProductCard.tsx         Canonical catalog card (brand eyebrow,
│  │  │                         2-line clamped name, rating, price+compare,
│  │  │                         wishlist heart, add-to-cart)
│  │  ├─ AddToCartButton.tsx     Simple add button w/ "Ajouté" confirmation
│  │  │                         flash (qty=1, used on cards)
│  │  ├─ QtyAddToCart.tsx        Quantity stepper + add button (used on the
│  │  │                         product detail page)
│  │  ├─ WishlistButton.tsx      Heart toggle. Calls toggleWishlistAction
│  │  │                         (DB) first; if the user is a guest, falls
│  │  │                         back to the local Zustand store; keeps both
│  │  │                         in sync either way.
│  │  ├─ LiveCounter.tsx         Ambient "N shoppers online" ticker
│  │  │                         (setInterval, wanders around a base value)
│  │  ├─ DealCountdown.tsx       "Deal ends in HH:MM:SS" hero pill
│  │  ├─ WhatsAppButton.tsx      Floating green WhatsApp bubble (bottom-right,
│  │  │                         on every storefront page via (shop)/layout)
│  │  │                         with an expandable chat popup → wa.me. Hidden
│  │  │                         on print.
│  │  ├─ admin/Sidebar.tsx       Dark admin shell nav (Dashboard/Products/
│  │  │                         Orders/Banners), sign-out form
│  │  ├─ admin/ProductsTable.tsx Product table + create/edit slide-over
│  │  │                         drawer (name/description/price/compareAt/
│  │  │                         stock/badge/category/brand/active/featured
│  │  │                         + image upload-or-URL). Inline Active and
│  │  │                         Featured (star) toggles.
│  │  ├─ admin/OrdersTable.tsx   Order table: shows customer email+phone,
│  │  │                         "advance stage" (walks ORDER_FLOW), cancel,
│  │  │                         and a green "WhatsApp customer" button that
│  │  │                         opens wa.me to the buyer's number with a
│  │  │                         status-aware prefilled message (confirm COD
│  │  │                         order / notify shipped / generic). The COD
│  │  │                         confirm-by-WhatsApp step is standard Moroccan
│  │  │                         e-commerce practice to cut no-show orders.
│  │  ├─ admin/BannersManager.tsx Banner cards with show/hide toggle
│  │  ├─ admin/CatalogManager.tsx Categories + Brands CRUD (create/edit
│  │  │                         drawers, delete blocked while products still
│  │  │                         reference them). Slugs auto-generated
│  │  │                         (accent-stripped) server-side.
│  │  ├─ browse/BrowseView.tsx  Shared server component behind both
│  │  │                         /category/[slug] and /search: hero banner,
│  │  │                         sidebar + grid layout, empty state
│  │  ├─ browse/FilterControls.tsx  Client filter sidebar (brand pills,
│  │  │                         price range, rating radio), SortPills,
│  │  │                         ActiveChips — all drive URL search params,
│  │  │                         which the server re-reads to requery Prisma
│  │  ├─ product/Gallery.tsx    Product detail image gallery w/ thumbnails
│  │  └─ product/ProductTabs.tsx  Overview / Specifications / Reviews tabs
│  │
│  └─ app/
│     ├─ layout.tsx              Root layout: next/font (Bricolage
│     │                         Grotesque, Hanken Grotesk, Space Mono),
│     │                         metadataBase, suppressHydrationWarning on
│     │                         <html> (silences a benign next/font
│     │                         hydration warning)
│     ├─ globals.css             Tailwind v4 @theme tokens (all design
│     │                         tokens from the handoff: cream/paper/ink/
│     │                         orange/lime/etc. colors, font vars, radii,
│     │                         keyframes: fadeUp/wiggle/floaty/shine),
│     │                         .btn-shine sweep, .no-scrollbar,
│     │                         prefers-reduced-motion override
│     ├─ sitemap.ts              Dynamic MetadataRoute.Sitemap from
│     │                         getAllProductSlugs/getAllCategorySlugs
│     ├─ robots.ts               Disallows /admin, /account, /checkout,
│     │                         /api/, /login
│     │
│     ├─ (shop)/                 Route group = storefront chrome
│     │  ├─ layout.tsx            Announcement marquee + <Header/> +
│     │  │                       <main/> + <Footer/> + <CartDrawer/>.
│     │  │                       Fetches categories server-side, builds nav
│     │  │                       in prototype order (Deals, Fridges, TVs,
│     │  │                       Kitchen, Laundry, Phones, Laptops, Audio).
│     │  ├─ page.tsx              Homepage: animated dark hero (drifting
│     │  │                       gradient blobs, DealCountdown, gradient
│     │  │                       price text, wiggling discount badge,
│     │  │                       LiveCounter), bento department grid
│     │  │                       (BENTO_ORDER/BENTO config — big gradient
│     │  │                       Fridges 2×2 tile w/ giant ghost icon
│     │  │                       outline, matching the prototype), featured
│     │  │                       products grid, brand marquee, promo band
│     │  ├─ category/[slug]/page.tsx  generateMetadata + <BrowseView/>
│     │  │                       scoped to one category
│     │  ├─ search/page.tsx      generateMetadata + <BrowseView/> across
│     │  │                       all products, reads ?q= and ?deals=1
│     │  ├─ product/[slug]/page.tsx  Product detail: gallery, price/save,
│     │  │                       stock/urgency, QtyAddToCart, delivery
│     │  │                       tiles, ProductTabs, related products,
│     │  │                       Product JSON-LD + SEO metadata
│     │  └─ account/              Customer account area (all pages call
│     │     ├─ layout.tsx          requireAuth() — gated). Sidebar nav w/
│     │     │                     order/wishlist counts, sign-out.
│     │     ├─ actions.ts          Server actions: updateProfileAction,
│     │     │                     saveAddressAction, deleteAddressAction,
│     │     │                     toggleWishlistAction (DB-backed; returns
│     │     │                     {guest:true} for anonymous callers so the
│     │     │                     client can fall back to local storage)
│     │     ├─ page.tsx / ProfileForm.tsx     Name/email edit
│     │     ├─ addresses/page.tsx / AddressManager.tsx   CRUD saved
│     │     │                     addresses, default-address selection
│     │     ├─ orders/page.tsx / OrderCard.tsx  Order history w/
│     │     │                     fulfillment status per order
│     │     └─ wishlist/page.tsx  DB-backed wishlist → ProductCard grid
│     │
│     ├─ checkout/                Deliberately OUTSIDE the (shop) group —
│     │  ├─ page.tsx              minimal header (logo + "Secure checkout"),
│     │  │                       no department nav, no distractions.
│     │  │                       Server-fetches session + saved addresses,
│     │  │                       hands off to the client component.
│     │  ├─ CheckoutClient.tsx    4-step client flow: Cart review → Shipping
│     │  │                       (saved-address picker or new-address form,
│     │  │                       delivery method radio) → Payment (DEMO card
│     │  │                       mockup — no real processor, since payment
│     │  │                       is COD) → Confirmation (confetti, order #,
│     │  │                       delivery estimate). Promo code SAVE10 =
│     │  │                       10% off. NOTE: still computes a 7.25% "TVA
│     │  │                       estimée" line inherited from the original
│     │  │                       US-market prototype — flagged as needing a
│     │  │                       Morocco-appropriate fix (prices are meant
│     │  │                       to be VAT-inclusive already; not yet done).
│     │  └─ actions.ts            submitOrderAction: re-validates every
│     │                          item server-side against live Product rows
│     │                          (isActive, stock), recomputes
│     │                          subtotal/discount/shipping/tax/total from
│     │                          scratch (never trusts client totals),
│     │                          creates Address + Order + OrderItems +
│     │                          decrements stock inside a single
│     │                          prisma.$transaction, writes a PURCHASE
│     │                          Event, generates order number
│     │                          NTX-2026-###### . Guest checkout supported
│     │                          (userId nullable).
│     │
│     ├─ login/ , signup/         Credentials auth. actions.ts wraps
│     │                          next-auth's signIn()/signOut() in a Server
│     │                          Action (AuthError → friendly French
│     │                          message); *Form.tsx use useActionState.
│     │                          No self-serve admin signup — role is
│     │                          always CUSTOMER on /signup.
│     │
│     ├─ admin/                   Role-gated console (ADMIN only —layout.tsx
│     │  ├─ layout.tsx             calls requireAdmin(), the authoritative
│     │  │                       layer-2 check; renders the dark Sidebar)
│     │  ├─ actions.ts             Every mutation starts with
│     │  │                       `await assertAdmin()` (layer 3 — never
│     │  │                       trust the client role even though layout +
│     │  │                       proxy already checked). Contains:
│     │  │                       toggleProductActive/Featured,
│     │  │                       createProduct/updateProduct (Zod-validated,
│     │  │                       optional file upload via
│     │  │                       saveUploadedFile()→catbox.moe with
│     │  │                       server-side MIME-type allowlist + 8MB cap
│     │  │                       — NOTE: catbox.moe is a convenient
│     │  │                       anonymous dev-only host with no SLA; swap
│     │  │                       for S3/Cloudinary/Vercel Blob before
│     │  │                       production), advanceOrder/cancelOrder,
│     │  │                       toggleBanner.
│     │  ├─ page.tsx              Dashboard: KPI cards from real orders/
│     │  │                       catalog data (revenue, order count,
│     │  │                       customers, conversion %), low-stock alert,
│     │  │                       recent orders, top products. Funnel/
│     │  │                       traffic charts are NOT built yet — the
│     │  │                       Event table exists and is being written to
│     │  │                       (see /api/events) but nothing reads it for
│     │  │                       charts yet.
│     │  ├─ products/page.tsx     <ProductsTable/> w/ full category/brand
│     │  │                       lists for the create/edit form's selects
│     │  ├─ orders/page.tsx       <OrdersTable/>
│     │  └─ banners/page.tsx      <BannersManager/>
│     │
│     └─ api/
│        ├─ auth/[...nextauth]/route.ts   Exports next-auth's handlers
│        ├─ events/route.ts        POST-only analytics ingest. Zod-validates
│        │                        a single event or a capped batch (max 20).
│        │                        Sets/reads an httpOnly `nx_sid` cookie
│        │                        (1yr) for anonymous session tracking.
│        │                        Rate-limited via lib/rate-limit.ts (100/
│        │                        min/IP). Attaches userId from the session
│        │                        when present. This endpoint is public and
│        │                        unauthenticated by design (it needs to
│        │                        fire from anonymous shoppers) — treat all
│        │                        fields as hostile input.
│        └─ search/suggest/route.ts  GET autosuggest (products + categories
│                                  matching a query prefix), rate-limited.
```

---

## Data model (`prisma/schema.prisma`)

- **Auth**: `User` (role: CUSTOMER|ADMIN, nullable passwordHash for
  OAuth-only), `Account`/`Session`/`VerificationToken` (NextAuth's Prisma
  adapter shape).
- **Catalog**: `Category` (self-referential tree via parentId, unused depth
  currently — all 7 seeded categories are top-level), `Brand`, `Product`
  (priceCents/compareAtCents as integers, stock, isActive/isFeatured, badge
  string, ratingAvg/ratingCount denormalized, freightOnly flag for large
  appliances), `ProductImage`, `ProductSpec`.
- **Commerce**: `Order` (status walks ORDER_FLOW, paymentMethod defaults
  "COD", snapshot totals — never recomputed from live prices after
  placement), `OrderItem` (nameSnapshot + priceCents frozen at purchase),
  `Address` (Morocco-shaped: region string, country defaults "MA").
- **Engagement**: `WishlistItem` (unique per user+product), `Review`
  (unique per user+product, 1–5 rating).
- **Marketing**: `Banner` (slot: HERO/PROMO_LEFT/PROMO_RIGHT/STRIP,
  schedulable via startsAt/endsAt, currently only toggled active/inactive
  from admin — scheduling UI not built).
- **Analytics**: `Event` — append-only, type is one of EVENT_TYPES
  (PAGE_VIEW, PRODUCT_VIEW, ADD_TO_CART, REMOVE_FROM_CART, BEGIN_CHECKOUT,
  PURCHASE, SEARCH, WISHLIST_ADD, BANNER_CLICK, SIGNUP). Currently only
  PURCHASE is actually written (from checkout/actions.ts) plus whatever the
  client sends to POST /api/events — **no client-side code calls
  /api/events yet**, so PAGE_VIEW/PRODUCT_VIEW/etc. are effectively unused
  today. The admin dashboard also doesn't query this table for
  funnel/traffic charts yet — that's the next real gap if "analytics
  pipeline" work resumes.

All money is integer **centimes** (1 MAD = 100 centimes) — never floats.

---

## Security model (why each piece exists)

1. **Proxy gate** (`src/proxy.ts`) — coarse, fast redirect for `/admin/**`
   and `/account/**` before any React renders. Not authoritative by itself.
2. **Server Component gate** (`requireAdmin()`/`requireAuth()` in
   `src/lib/guards.ts`, called from `admin/layout.tsx` and every
   `account/**` page) — the real check, re-verified server-side every
   render.
3. **Server Action gate** (`assertAdmin()`, called at the top of every
   function in `admin/actions.ts`) — because a Server Action can be invoked
   directly (bypassing the layout), every mutation independently re-checks
   `role === "ADMIN"`. The client's belief about its own role is never
   trusted anywhere in the mutation path.
4. **Input validation** — every Server Action and API route parses input
   through a Zod schema before touching Prisma. Prisma itself parameterizes
   all queries (no raw SQL string-building anywhere in this codebase).
5. **Headers** (`next.config.ts`) — CSP (script-src allows 'unsafe-inline'
   + 'unsafe-eval' only in dev for Turbopack HMR), HSTS, X-Frame-Options
   DENY, nosniff, Referrer-Policy, Permissions-Policy.
6. **Rate limiting** — in-memory fixed-window (`lib/rate-limit.ts`) on the
   two public unauthenticated endpoints (`/api/events`,
   `/api/search/suggest`). Not distributed — fine for one instance;
   swap for Upstash Redis before scaling to multiple servers.
7. **File upload** (admin product images) — server-side MIME-type allowlist
   + 8MB size cap before forwarding to catbox.moe (client's `accept=`
   attribute is not trusted, since it's trivially bypassable).
8. **Admin provisioning** — no UI or API path grants ADMIN. Only via
   `prisma/seed.ts` or a manual `UPDATE "User" SET role='ADMIN'`.

---

## Known gaps / deliberately deferred (as of this writing)

- ~~Tax line in checkout~~ — **fixed 2026-07-12**: prices are TVA-inclusive
  (20%); the checkout total no longer adds tax, the summary shows an
  informational "dont TVA (20%)" line, and `Order.taxCents` stores the VAT
  portion contained in the total (`total * 20/120`).
- ~~Guest cart not merged into DB on login~~ — **fixed 2026-07-12**: new
  `CartItem` model (migration `20260712012751_cart_items`),
  `src/app/cart/actions.ts` (mergeCartAction/replaceCartAction), and
  `src/components/CartSync.tsx` mounted in the root layout. Merges on first
  load and after leaving /login//signup (login redirects client-side, so
  the layout never remounts), then mirrors cart changes to the DB debounced.
  Merge is idempotent: max(guest, DB) qty, clamped to stock.
- ~~Event pipeline half-wired~~ — **fixed 2026-07-12**: `src/lib/analytics.ts`
  (batched track() via sendBeacon/keepalive fetch, ≤20 events per batch to
  match the ingest cap), `AnalyticsTracker` in the root layout (PAGE_VIEW +
  SEARCH on route change, skips /admin), `TrackProductView` on product pages,
  ADD_TO_CART/REMOVE_FROM_CART fired from the cart store, BEGIN_CHECKOUT
  from CheckoutClient. Admin dashboard renders a 30-day conversion funnel
  (unique sessions per stage) via `getFunnelStats()` in `src/lib/admin.ts`.
- **No real payment gateway** — by design (Morocco COD-first), but the
  schema (`Order.paymentMethod`, `paymentRef`) leaves room for CMI /
  YouCan Pay / PayZone later without migration.
- **catbox.moe** is a dev convenience for admin image uploads, not
  production-appropriate (no SLA, anonymous, public forever).
- **Not yet deployed** — still SQLite + local dev server. Switching
  `provider` to `postgresql` in schema.prisma + pointing `DATABASE_URL` at
  a hosted Postgres is the only schema-level step needed before a Vercel
  deploy.

---

## Conventions worth knowing before editing

- Money: always integer centimes in the DB/logic layer; only format with
  `formatMoney()` at the UI boundary.
- "Enums": add new values to the const arrays in `src/lib/enums.ts`, not
  as Prisma native enums (SQLite compatibility).
- Any new admin mutation **must** start with `await assertAdmin()`.
- Any new page under `/account/**` or `/admin/**` is already covered by
  `proxy.ts`'s matcher (`/admin/:path*`, `/account/:path*`) — no extra
  wiring needed there, but the page/layout itself still needs its own
  `requireAuth()`/`requireAdmin()` call (defense in depth, not redundant).
- Prefer extending `src/lib/queries.ts` (storefront reads) or
  `src/lib/admin.ts` (admin reads) over writing ad-hoc Prisma calls inside
  page components, to keep the data-access layer discoverable in one place.
