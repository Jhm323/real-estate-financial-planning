# Real Estate + Financial Planning

A private web app for a household shopping for a home. It gathers listings from
every place they arrive, puts them on one page and a map, and checks each one
against your own finances.

## Why

House hunting spreads across Redfin alerts, emails from one or more agents, and
saved searches on MLS portals. Each source has its own format and its own copy
of the same homes, and none of them know what you can actually afford.

This app:

- **Syncs listing emails automatically.** A daily scheduled job on Vercel reads
  your alert emails from Gmail (read-only), from any mix of sources, so new
  homes show up without you opening each email.
- **Merges duplicates.** The same house from Redfin and two agents becomes one
  listing, with its price history and every source it came from.
- **Keeps your financial profile next to the listings.** Your income, budget,
  savings and mortgage assumptions live in the same app, so every home shows
  whether it fits, and "Financial outlook" runs the numbers for a specific
  house (monthly payment, cash to close, what's left over).
- **Lets you curate.** Heart homes, write notes, fix details or photos, and
  delete homes you've ruled out (they stay in a Deleted tab, and syncs won't
  bring them back).

Everything is behind a login limited to the emails you allow, and your data
lives in your own database, not in this repository.

## Supported listing emails

- Redfin listing alerts (`listings@redfin.com`)
- Agent alerts sent through kvCORE / Inside Real Estate
- OneHome saved-search alerts from an agent's MLS (e.g. Canopy MLS, `cml@canopylistings.com`)

Choose which emails to read with `GMAIL_LISTINGS_QUERY` (any Gmail search).
Other sources can be added as parsers in `src/lib/email/parsers/`. You can also
add a listing by pasting its link.

## How it fits together

```
Gmail alerts ──(daily cron on Vercel)──▶ parsers ──▶ Supabase (Postgres)
                                                       │
Your budget & mortgage settings ───────────────────────┤
                                                       ▼
                              Next.js site: listings, map, finances
```

1. `/api/cron/sync` runs once a day (schedule in `vercel.json`). It searches
   Gmail, and a parser per sender turns each email into listing sightings.
2. Sightings are merged by address into listings, recording price and status
   changes. New homes are placed on the map with the US Census geocoder.
3. Each listing is checked against your search criteria and financial profile.

## Setup

You need a Supabase project (database and sign-in), a Google Cloud project (Gmail
read access) and, for the daily sync, a Vercel project.

1. Copy `.env.example` to `.env.local` and fill in the Supabase values and
   `ALLOWED_EMAILS` (see the comments in the file).
2. Install, create the tables, and run:

```bash
npm install
npm run db:migrate
npm run dev
```

3. Create sign-in accounts for the allowed emails in Supabase (Authentication → Users).

### Connecting Gmail

1. Go to https://console.cloud.google.com and create a project.
2. **APIs & Services → Library**: enable the **Gmail API**.
3. **Google Auth Platform → Branding**: fill in an app name, your email, and your
   site's homepage and `/privacy` page. **Audience**: choose External.
4. **Clients → Create client → Desktop app**. Download the JSON and save it as
   `data/google-oauth-client.json`.
5. Set **Audience** to **In production** (otherwise Google expires the login after
   7 days). Google shows an "unverified app" warning, which is expected for a
   personal app.
6. Run `npm run listings:sync`, open the link it prints, and allow read-only access.

The login is cached in `data/google-token.json` (gitignored; treat it like a password).

### Deploying with the daily sync

1. Import the repository in Vercel.
2. Add the environment variables from `.env.local`: the Supabase values,
   `DATABASE_URL` (transaction pooler, port 6543), `ALLOWED_EMAILS`, and
   optionally `PRIVACY_CONTACT_EMAIL`.
3. Run `npm run vercel:env` and add what it prints (`CRON_SECRET`, the Google
   values and `GMAIL_LISTINGS_QUERY`). Then redeploy.

The sync route isn't behind the login; it only runs for requests carrying the
`CRON_SECRET`. To trigger it by hand:

```bash
curl -H "Authorization: Bearer $CRON_SECRET" https://your-site.vercel.app/api/cron/sync
```

`npm run listings:sync` also works locally any time you want new listings sooner.

### Importing a budget

```bash
npm run budget:import -- data/budget-import.json            # first time
npm run budget:import -- data/budget-import.json --replace  # overwrite
```

The file holds `incomes`, `items` and optional `settings`; see
`src/lib/budget/importBudget.ts` for the shape. Afterwards, edit everything on
the Finances tab.

## Security

- Sign-in is limited to `ALLOWED_EMAILS`; pages and every server action check it.
- Every table has row-level security on with no policies, so Supabase's public
  API can't read anything. Only the server's `DATABASE_URL` connection can.
- Gmail access is read-only. Secrets live in environment variables and the
  gitignored `data/` folder, never in the repository.

## Scripts

| Script | What it does |
| --- | --- |
| `npm run dev` | Start the app |
| `npm test` | Run unit tests |
| `npm run lint` | ESLint |
| `npm run typecheck` | TypeScript |
| `npm run listings:sync` | Pull listings from Gmail, then place new ones on the map |
| `npm run listings:geocode` | Place listings on the map (add `-- --retry` to retry addresses that didn't match) |
| `npm run budget:import` | Load a budget JSON file into the database |
| `npm run vercel:env` | Print the settings the daily Vercel sync needs |
| `npm run db:migrate` | Create or update the database tables |
| `npm run db:timing` | Time the database queries the pages make |
| `npm run db:copy-from-sqlite` | One-time copy of an old local SQLite database into Supabase |

## Layout

```
src/app/            pages, server actions and the cron route
src/lib/finance/    mortgage math, monthly cost, affordability, per-home outlook
src/lib/budget/     household budget: frequencies, totals, 50/30/20, import
src/lib/listings/   address keys, merging sightings, criteria, edits
src/lib/email/      email → listing parsers (Redfin, kvCORE, OneHome) and ingest
src/lib/gmail/      read-only Gmail OAuth and fetching
src/lib/sync/       the sync run shared by the CLI and the cron route
src/lib/db/         Postgres migrations and repositories (PGlite in tests)
src/lib/auth/       Supabase sign-in, allow-list and session checks
src/lib/geo/        address → coordinates (US Census geocoder)
src/lib/map/        map pins (MapLibre + OpenFreeMap tiles)
src/components/     UI components (BEM CSS, one block per folder)
```
