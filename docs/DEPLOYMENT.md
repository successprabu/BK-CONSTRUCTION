# Deployment and maintenance — Hostinger

The site is a Next.js server app (pages, API routes, middleware, admin). On Hostinger it runs on the
**managed Node.js Web Apps** hosting, available on **Business Web Hosting** and **Cloud** plans.
Shared Single/Premium plans without Node.js will not run it.

## 1. Create the web app

1. hPanel → **Websites** → **Add Website** → **Node.js Web App**, choose the domain.
2. **Import from GitHub** → connect GitHub → pick `successprabu/BK-CONSTRUCTION`, branch `main`.
3. Check the detected build settings:

   | Field | Value |
   |---|---|
   | Framework preset | **Next.js** (`next`) |
   | Node.js version | **22** |
   | Package manager | npm |
   | Build command | `build` / `npm run build` |
   | Output directory | `.next` |
   | Entry file | leave empty (ignored for Next.js) |

   Hostinger adds standalone output itself; `next.config.ts` (an object config) is supported.

4. **Environment variables** — Hostinger pre-fills the names from `.env.example`; enter the values:

   | Name | Value |
   |---|---|
   | `ADMIN_USERNAME` | admin user name |
   | `ADMIN_PASSWORD_HASH` | output of `npm run hash-password -- "your password"` (run on any computer with Node) |
   | `SESSION_SECRET` | 48+ random characters, e.g. from `node -e "console.log(require('crypto').randomBytes(48).toString('base64url'))"` |
   | `NEXT_PUBLIC_SITE_URL` | `https://www.your-domain.com` |
   | `ENQUIRY_DATA_DIR` | optional — see below |

5. **Deploy.** Every push to `main` redeploys automatically.

## 2. Where enquiries are stored (important)

Hostinger rebuilds the app folder (`~/domains/<domain>/hbuilds/current/nodejs`) on every deploy, so
anything written inside it is lost. Enquiries are therefore stored **outside** it:

- Default in production: `~/bk-construction-data/` in your hosting account's home folder
  (`/home/<username>/bk-construction-data`). Nothing to configure.
- Or set `ENQUIRY_DATA_DIR` to another folder outside `domains/<domain>/hbuilds` and outside `public_html`.

If the storage folder is ever inside the app folder, `/admin` shows a red warning.

**Projects and listings** edited in `/admin/projects` and `/admin/listings` are stored there too
(`catalog/projects.json`, `catalog/properties.json`).

**Website images** uploaded in `/admin/media` live in the same folder:
`media/files/<place>/<id>.webp` plus `media/media.json` (which photo goes where). They are served at
`/media/...` and survive deploys for the same reason. Back this folder up together with the enquiries
(hPanel File Manager → download `bk-construction-data`).

Files there:

| File | |
|---|---|
| `enquiries.json` | all enquiries (never served on the web) |
| `backups/enquiries.previous.json` | the version before the last change |
| `backups/enquiries-YYYY-MM-DD.json` | one copy per day, 30 kept (`ENQUIRY_BACKUP_KEEP`) |

Download them any time from hPanel **File Manager**, or export CSV from `/admin`. A regular CSV export
kept off the server is the simplest off-site backup. If `enquiries.json` is ever damaged, the app moves
it aside as `enquiries.corrupt-<time>.json` and continues from the newest backup.

## 3. After the first deploy

1. Open `https://your-domain/en` — the site; `/` redirects to `/en` (or `/ta` for Tamil browsers).
2. Open `/admin`, sign in, send a test enquiry from `/en/contact`, and check it appears.
3. Point the domain's DNS to Hostinger if it is registered elsewhere; SSL is issued automatically.
4. Submit `https://your-domain/sitemap.xml` in Google Search Console and create a Google Business Profile for Coimbatore.

## Logs and troubleshooting

- Build and runtime logs: hPanel → the web app → **Deployments** / **Logs**.
- Fonts (Tinos, Arimo, Noto Sans Tamil) are bundled from npm (@fontsource), so the build never downloads fonts.
- Requests are stopped after 120 seconds on Hostinger; nothing in this site comes close.
- Rate limits (5 enquiries / 10 min, 5 logins / 15 min per visitor) are kept in memory and reset when the app restarts.

## GitHub Actions

`.github/workflows/ci.yml` runs on every push and pull request: install, type check, production build,
then starts the built server and runs `scripts/smoke-test.mjs` (all pages in both languages, enquiry
validation, spam and rate limits, admin login, status update, CSV export). It does not deploy —
Hostinger pulls from GitHub itself. A red ✗ on a commit means: don't expect that deploy to work.

## Updating content

Edit files in `content/` and images in `public/images/`, commit, push to `main`. See `content/README.md`.

## Other hosts

Any Node.js host with a persistent disk works (Hostinger VPS, Azure App Service, a plain VPS):
`npm ci && npm run build`, copy `public/` and `.next/static/` into `.next/standalone/`, run
`node .next/standalone/server.js` with the same environment variables, and point `ENQUIRY_DATA_DIR`
at persistent storage outside the app folder.
