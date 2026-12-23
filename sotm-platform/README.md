# SOTM Platform

The Segun Obadje Teaching Ministries website and its sermon library.

| Folder | What it is | Built with |
|---|---|---|
| `website/` | Public site | Vite, React |
| `admin/` | Admin panel for managing messages | Next.js |
| `api/` | Sermon library API | NestJS, Prisma |

Data is in Postgres ([Neon](https://neon.tech)). Audio and images are in
[Cloudflare R2](https://developers.cloudflare.com/r2/).

## Running locally

You need Node.js 22.12 or newer. Run each app in its own terminal.

**API**, http://localhost:3001. Create `api/.env` first (see
[Settings](#settings)).

```bash
cd api
npm install
npx prisma generate
npx prisma migrate deploy
npm run start:dev
```

**Website**, http://localhost:5173

```bash
cd website
npm install
VITE_API_URL=http://localhost:3001 npm run dev
```

**Admin**, http://localhost:3000

```bash
cd admin
npm install
NEXT_PUBLIC_API_URL=http://localhost:3001 npm run dev
```

If `api/.env` points at the live database, local changes and deletions are
real. Use a separate Neon branch for testing.

## Settings

**API** (`api/.env`)

| Name | Value |
|---|---|
| `DATABASE_URL` | Neon pooled connection, used by the app |
| `DIRECT_URL` | Neon direct connection, used only for migrations |
| `JWT_SECRET` | Generate with `node generate-secret.js` |
| `ALLOWED_ORIGINS` | Website and admin addresses, separated by commas. Empty allows every site |
| `R2_ENDPOINT` | R2 S3 API endpoint |
| `R2_ACCESS_KEY_ID`, `R2_SECRET_ACCESS_KEY` | R2 API token |
| `R2_BUCKET_NAME` | Bucket name |
| `R2_PUBLIC_URL` | Public address of the bucket |

**Website:** `VITE_API_URL`. **Admin:** `NEXT_PUBLIC_API_URL`. Both are the API
address and are read at build time, so changing them needs a new deploy.

## Common tasks

Run these in `api/`.

| Task | Command |
|---|---|
| Run the tests | `npm test` |
| Create the first admin | Set `ADMIN_EMAIL` and `ADMIN_PASSWORD` in `.env`, then `npm run seed:admin` |
| Change the database | Edit `prisma/schema.prisma`, then `npx prisma migrate dev --name <change>` |
| List R2 files no message uses | `npm run cleanup:r2` |
| Delete those files | `npm run cleanup:r2 -- --delete` |

## Uploads

The admin uploads audio straight from the browser to R2, so the bucket needs a
CORS policy that allows `PUT` with the `Content-Type` header from the admin's
address. Images go through the API and are limited to 4 MB.

Deleting a message also deletes its files from R2.

## Deploying on Vercel (current)

Each app is its own Vercel project with its root directory set to
`sotm-platform/<app>`. Merging to `main` deploys all three. Add the settings
above to each project. The API project doesn't need `DIRECT_URL`.

- Vercel doesn't run migrations. Run `npx prisma migrate deploy` in `api/`
  before merging a database change.
- To check the API, open `<api-address>/messages`. It should return JSON.
- If the API moves to a new domain, add it to `connect-src` in
  `website/vercel.json`, or browsers will block the website's requests.

## Deploying to the church server (planned)

`.github/workflows/deploy.yml` builds and deploys all three apps over SSH. It
only runs when started by hand (Actions > Deploy to church server) until the
server is ready.

**On the server, once**

1. Install Git, Node.js 22.12 or newer, PM2 and Nginx. `node`, `npm` and `pm2`
   must work in a non-interactive SSH session (nvm often doesn't).
2. Clone this repo, for example into `/var/www/sotmapp`. The deploy user must
   own the folder and be able to `git pull`.
3. Create `sotm-platform/api/.env` with all the API settings above, including
   `DIRECT_URL`, because this deploy runs migrations.
4. Change the domains and folder in `deploy/nginx.conf`, enable it and add
   HTTPS. Block ports 3001 and 3002 from the internet.
5. Run `pm2 startup` so the apps come back after a reboot.

**In GitHub** (Settings > Secrets and variables > Actions)

| Type | Name | Value |
|---|---|---|
| Secret | `SSH_HOST` | Server address |
| Secret | `SSH_USERNAME` | Deploy user |
| Secret | `SSH_PRIVATE_KEY` | That user's private key |
| Secret | `SSH_APP_DIR` | Folder of the clone, e.g. `/var/www/sotmapp` |
| Variable | `API_URL` | Public API address, e.g. `https://api.segunobadje.org` |
