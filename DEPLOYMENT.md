# Deploying Nutrox (going live)

Goal: put the store on the internet on a real database, for free. Two accounts
you'll create yourself (I can't — they need your email/login): a **Postgres
database** (Neon) and a **host** (Vercel). ~20–30 minutes.

The production build already passes (`npm run build` → success), so the code is
ready. This guide only covers the hosting/database switch.

---

## Step 0 — Push the code to GitHub (Vercel deploys from a git repo)

The app lives in the `nutrox/` folder and is already a git repo.

1. Create a free account at https://github.com and a new **empty** repository
   (e.g. `nutrox`). Don't add a README.
2. In a terminal, from the `nutrox/` folder:
   ```bash
   git add -A
   git commit -m "Nutrox storefront"
   git branch -M main
   git remote add origin https://github.com/<your-username>/nutrox.git
   git push -u origin main
   ```
   `.env` and `dev.db` are gitignored — your secrets and local DB are NOT
   uploaded. Good.

---

## Step 1 — Create a free Postgres database (Neon)

1. Sign up at https://neon.tech (free tier, no card).
2. Create a project (region: pick **Europe**, closest to Morocco — e.g.
   Frankfurt).
3. On the dashboard, copy the **connection string**. It looks like:
   ```
   postgresql://user:password@ep-xxx.eu-central-1.aws.neon.tech/neondb?sslmode=require
   ```
   Keep it — you'll paste it into Vercel and use it once locally.

> Supabase (https://supabase.com) works identically if you prefer it — use its
> "Connection string" (URI) from Project Settings → Database.

---

## Step 2 — Switch the schema to PostgreSQL

In `prisma/schema.prisma`, change the datasource provider from `sqlite` to
`postgresql`:

```prisma
datasource db {
  provider = "postgresql"   // was "sqlite"
  url      = env("DATABASE_URL")
}
```

The rest of the schema needs **no changes** — it was written to be portable
(string statuses instead of native enums, JSON-as-string, etc.).

Then create the tables on Neon and load the starter catalog. Run these locally
with the Neon URL (one-time), from `nutrox/`:

```bash
# point at the Neon DB just for these two commands
DATABASE_URL="postgresql://...your neon string..." npx prisma db push
DATABASE_URL="postgresql://...your neon string..." npx prisma db seed
```

- `db push` creates all tables from the schema (simpler than migrations for
  this scale — skips the SQLite-vs-Postgres migration-file mismatch).
- `db seed` loads the 7 categories, 8 brands, 12 products, and the admin +
  demo customer users.

> After this, browsing Neon's "Tables" tab should show your data. The seeded
> admin login (admin@nutrox.ma / admin123) now lives in the cloud DB — **change
> that password after first login in production.**

---

## Step 3 — Deploy on Vercel

1. Sign up at https://vercel.com with your GitHub account.
2. **Add New → Project**, import the `nutrox` repo.
3. If the repo root is the `nutrox` folder itself, leave Root Directory as `./`.
   If you pushed the whole `Nutrox e-commerce platform` folder, set **Root
   Directory = `nutrox`**. Framework preset auto-detects **Next.js**.
4. Before clicking Deploy, add these **Environment Variables** (Settings →
   Environment Variables — or the import screen):

   | Name | Value |
   |---|---|
   | `DATABASE_URL` | your Neon connection string |
   | `AUTH_SECRET` | `Bo2Tr/UjpG1ZsLURBFuQYSiVtiktf97v8kL3/z9Da88=` (freshly generated — or make your own with `openssl rand -base64 32`) |
   | `NEXTAUTH_URL` | `https://<your-project>.vercel.app` (update after first deploy if the URL differs) |
   | `NEXT_PUBLIC_SITE_URL` | same as NEXTAUTH_URL |
   | `NEXT_PUBLIC_WHATSAPP_NUMBER` | your real WhatsApp number, e.g. `212612345678` |
   | `BLOB_READ_WRITE_TOKEN` | from Vercel → Storage → **Create Blob store** → connect to the project (it can inject this automatically). Powers admin product-image uploads. |

5. Click **Deploy**. In ~2 minutes you'll get a live `https://….vercel.app`
   URL. Open it — the store is online.

---

## Step 4 — (Optional) custom domain

- Buy a domain: `.com` (~$12/yr, e.g. Namecheap) or a Moroccan **`.ma`**
  (via a registrar like Genious/HostoWeb, ~150–300 MAD/yr).
- In Vercel → Project → **Domains**, add it and follow the DNS instructions.
- Update `NEXTAUTH_URL` and `NEXT_PUBLIC_SITE_URL` to the new domain, redeploy.

---

## After you're live — recommended next

- **Change the admin password** (currently the seeded admin123).
- Add real **product photos** via the admin (Products → edit → upload).
- Fill in **legal pages** (CGV, mentions légales, confidentialité) — still
  missing; required to sell in Morocco.
- Wire **order-confirmation emails** (Brevo/Resend free tier) so customers get
  a receipt, not just the on-screen confirmation.
- Every push to your GitHub `main` branch now auto-deploys to Vercel.

## Notes / gotchas

- Product images uploaded through the admin go to **Vercel Blob** when
  `BLOB_READ_WRITE_TOKEN` is set (production), and fall back to catbox.moe
  when it isn't (local dev convenience). `next.config.ts` allowlists
  `*.public.blob.vercel-storage.com`, `files.catbox.moe`, and
  `images.unsplash.com` in its CSP + image config.
- Neon free tier sleeps an idle database; the first request after idle is a bit
  slow, then fast. Fine for launch.
- Keep `prisma/schema.prisma` on `postgresql` once switched; if you want to keep
  developing locally on SQLite too, you'd maintain a separate local setup —
  simplest is to just use the Neon DB for both (set the same DATABASE_URL in
  your local `.env`).
