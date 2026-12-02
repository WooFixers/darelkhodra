# Dar El Khodra — دار الخضرة

Website for Dar El Khodra: fresh vegetables, fruits and poultry, ordered via WhatsApp.
Domain: `https://www.darelkhodra.ma`.

## Local Setup

1. Copy `.env.example` to `.env` (or `.env.local`) and fill in values.
2. Install dependencies:
   ```bash
   npm install
   ```
3. Run database migrations and seed:
   ```bash
   npm run db:migrate
   npm run db:seed
   ```
4. Start the development server:
   ```bash
   npm run dev
   ```

## Deploy on Vercel

1. Push this repository to GitHub.
2. In **Vercel**, import the repository (Framework Preset: **Next.js**).
3. In your Vercel project → **Storage**, create a **Vercel Blob** store (this automatically adds `BLOB_READ_WRITE_TOKEN`).
4. In **Settings → Environment Variables**, set:
   - `DATABASE_URL` — your Turso `libsql://...` URL
   - `DATABASE_AUTH_TOKEN` — your Turso auth token
   - `ADMIN_PASSWORD` — your `/wfx-dash` dashboard password
   - `AUTH_SECRET` — a random 32+ character string
   - `NEXT_PUBLIC_SITE_URL` — `https://www.darelkhodra.ma`
   - `NEXT_PUBLIC_GTM_ID` — *(optional)* Google Tag Manager container ID (e.g. `GTM-XXXXXXX`)
   - `BREVO_API_KEY` — *(optional)* Brevo API key for B2B email notifications
   - `BREVO_FROM_EMAIL` — *(optional)* verified sender email in Brevo
   - `BREVO_TO_EMAIL` — *(optional)* recipient email for B2B requests
   - `BLOB_READ_WRITE_TOKEN` — from Vercel Blob Storage
5. Deploy!

## Database Scripts

- `npm run db:generate` — generate Drizzle SQL migrations from `src/db/schema.ts`
- `npm run db:migrate` — apply migrations to SQLite / Turso (`DATABASE_URL`)
- `npm run db:seed` — idempotent seed of initial categories and products
- `npm run db:studio` — open Drizzle Studio

## Docs & Progress

- Plan: `docs/plan/`
- Progress: `PROGRESS.md`
- Owner guide: `docs/admin-guide.md`
- Rules for coding agents: `AGENTS.md` (Claude Code reads `CLAUDE.md`, which points there)
