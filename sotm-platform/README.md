# SOTM Platform

One repo, three deployable apps, merged from `sotm-main`, `glt-sermon-lib` and `aso-media`.

```
sotm-platform/
├── website/   Main ministry site (Vite + React) — deploy to Vercel
├── api/       Sermon library API (NestJS + Prisma/Postgres) — deploy to Vercel
└── admin/     Admin panel (Next.js) — deploy separately, e.g. admin.segunobadje.org
```

## Aug 2026: moved off MongoDB/Cloudinary to Postgres/Prisma + R2

**api/** was rewritten from MongoDB (Mongoose) + Cloudinary to Postgres
(via [Neon](https://neon.tech), using [Prisma](https://www.prisma.io/) 7)
and [Cloudflare R2](https://developers.cloudflare.com/r2/) for cover-art
storage. This was a clean-slate schema cutover (no production data existed
in Mongo at the time), driven by the domain being genuinely relational —
`Speaker`/`Series`/`Category`/`SpecialMeeting` are now real foreign-key
relations instead of Mongo "shadow collections" whose message counts were
kept in sync by hand. The REST contract (routes, request/response field
names) is unchanged, so `website` and `admin` needed no changes — except
every record's id field is now `id` rather than Mongo's `_id`, which is a
tracked follow-up for the frontends (still pending as of this migration).

## What changed in the merge

**website/** now pulls the message library live from the API instead of the hardcoded samples in `data.ts`:

- `/messages` — full library with search, year / minister / category filters, pagination and a direct Download button on every card
- `/messages/:id` — message detail page with download, share buttons and related messages
- Homepage — new photo-led hero (no video), impact stats strip, and a live "Latest messages" section fed by the API (featured messages first, newest uploads as fallback)
- New files: `src/lib/api.ts` (API client + download-link handling), `src/components/MessageCard.tsx`
- `vercel.json` CSP updated — the old policy (`connect-src 'self'`) would have blocked every API call, Cloudinary thumbnail and OneDrive download
- API base URL is configurable via `VITE_API_URL` (see `.env.example`); defaults to the deployed App Runner instance

**api/** received targeted fixes:

- `GET /messages/:id`, `GET /speakers`, `GET /series`, `GET /special-meetings` are now public reads (they were behind JWT, which broke the public site — a visitor could never open a message deep link or load the minister filter)
- Removed the startup `console.log` that printed the Cloudinary API key into logs
- CORS is now driven by an `ALLOWED_ORIGINS` env var (comma-separated); falls back to allow-all until you set it. Set it in production.

**Redeploy the API for the message detail deep links and minister filter to work.** Until then the website degrades gracefully: detail pages open from the library via navigation state, and the minister filter falls back to a curated list.

**admin/** bug fixes:

- All sixteen hardcoded API URLs (mix of the App Runner URL and `localhost:3001`) replaced with a single `API_URL` from `lib/api.ts`, configurable via `NEXT_PUBLIC_API_URL`
- `hooks/use-auth.ts` actually validates now — it previously called a hardcoded localhost URL, never sent the token, and ignored the response entirely
- Year filter no longer stops at 2025; it runs through the current year automatically
- Downloads now handle OneDrive links, not just Cloudinary

## Uploading message audio

In the admin's message form, pick the audio file under **Audio**. The browser
uploads it straight to R2 (`audio/` in the bucket) using a one-hour signed URL
from `POST /messages/audio-upload-url`, then fills in Download URL and Size.
Large files never pass through the API. Pasting a link instead still works.

This needs a CORS policy on the R2 bucket (Cloudflare dashboard → R2 →
bucket → Settings → CORS Policy → JSON), listing every admin origin:

```json
[
  {
    "AllowedOrigins": ["http://localhost:3002", "https://<admin-domain>"],
    "AllowedMethods": ["PUT"],
    "AllowedHeaders": ["Content-Type"],
    "ExposeHeaders": ["ETag"],
    "MaxAgeSeconds": 3600
  }
]
```

### Cleaning up unused files

Deleting a message also deletes its audio and image from R2. Files that are left
behind (an upload whose form was never saved, or audio/images replaced in the edit
form) can be removed with:

```bash
cd api
npm run cleanup:r2             # lists unused files older than a day
npm run cleanup:r2 -- --delete # deletes them
```

## Hosting messages on OneDrive (older messages)

Personal OneDrive links can no longer be turned into direct downloads
(Microsoft disabled that in late 2024); prefer the R2 upload above.

Upload the audio file to OneDrive, copy the share link (set to "Anyone with the link"), and paste it as the message's `downloadUrl` in the admin panel. The site converts share links to direct downloads automatically:

- `https://1drv.ms/...` short links → Microsoft's shares API (streams the file directly)
- `https://onedrive.live.com/...` → `download=1`
- `https://*.sharepoint.com/...` (OneDrive for Business) → `download=1`
- Legacy Cloudinary URLs still work (`fl_attachment`)

No re-uploading of the existing library is needed — old and new links coexist.

## Running locally

```bash
# API
cd api               # fill in .env: DATABASE_URL, DIRECT_URL (Neon), JWT_SECRET, R2_*
npm install && npx prisma migrate dev && npm run start:dev # http://localhost:3001

# Website
cd website && cp .env.example .env  # point VITE_API_URL at your API
npm install && npm run dev          # http://localhost:5173

# Admin
cd admin && cp .env.example .env.local
npm install && npm run dev          # http://localhost:3000
```

## Deploying everything on Vercel

Three Vercel projects from this one repo. Create each with "Add New →
Project", import the same GitHub repo, and set the Root Directory.

**1. API** (deploy this first)
- Root Directory: `api` (or `sotm-platform/api` if the repo has the wrapper folder)
- Framework preset: Other
- Environment variables: `DATABASE_URL` (Neon pooled connection), `DIRECT_URL`
  (Neon direct connection, used only by `prisma migrate`), `JWT_SECRET`,
  `ALLOWED_ORIGINS`, `R2_ENDPOINT`, `R2_ACCESS_KEY_ID`,
  `R2_SECRET_ACCESS_KEY`, `R2_BUCKET_NAME`, `R2_PUBLIC_URL`
- Run `npx prisma migrate deploy` against the production `DIRECT_URL` before
  the first deploy (applies committed migrations without generating new ones).
- The included `api/vercel.json` handles the build and routes every request
  into the NestJS serverless function. Visit `<api-url>/messages` after
  deploying to confirm it returns JSON.

**2. Website**
- Root Directory: `website` — Framework preset: Vite
- Environment variable: `VITE_API_URL` = the API project URL from step 1

**3. Admin**
- Root Directory: `admin` — Framework preset: Next.js
- Environment variable: `NEXT_PUBLIC_API_URL` = the API project URL

### Security follow-ups (do these the same day)

1. Generate a fresh `JWT_SECRET` with `node api/generate-secret.js`.
2. Set `ALLOWED_ORIGINS` on the API project to your website and admin URLs.
3. Keep the Neon `DIRECT_URL` (used for migrations) out of any
   non-admin/CI context — only `DATABASE_URL` (pooled) belongs in the
   running app's environment day to day.

### First admin on a fresh database

If you are starting a new database (or lost the old admin credentials):

```bash
cd api
DATABASE_URL="..." ADMIN_EMAIL="you@example.org" ADMIN_PASSWORD="..." \
  npm run seed:admin
```

### Notes on the serverless API

- The Nest app and its database connection are cached per lambda instance, so
  warm requests are fast; the first request after idling takes a few seconds.
- It runs in Frankfurt (`regions` in `api/vercel.json`), next to the Neon
  database.
- Vercel limits request bodies to ~4.5 MB, so the admin rejects images over
  4 MB. Audio files are unaffected (they go straight to R2, not the API).
- `.github/workflows/deploy-api.yml` is for moving the API to our own server
  later. Until then it only runs when started by hand.
