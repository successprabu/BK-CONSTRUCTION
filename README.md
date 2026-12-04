# BK Construction and Real Estate — website

Corporate website and enquiry management for **BK Construction and Real Estate**, Coimbatore.
*Building Dreams. Creating Landmarks.*

One Next.js application: public site (English + Tamil), enquiry API, and a private admin portal at `/admin`. No database — content lives in JSON files and enquiries in a private JSON file on persistent server storage.

## Stack

Next.js 15 (App Router) · TypeScript · Tailwind CSS 4 · Motion (Framer Motion) · Swiper · Lucide icons · Node route handlers.

## Quick start

```bash
npm install
cp .env.example .env.local          # then fill in the values below
npm run hash-password -- "a-strong-admin-password"   # paste output into ADMIN_PASSWORD_HASH
npm run dev                          # http://localhost:3000  (redirects to /en)
```

`.env.local` needs `ADMIN_USERNAME`, `ADMIN_PASSWORD_HASH`, `SESSION_SECRET` (32+ random characters) and optionally `ENQUIRY_DATA_DIR` (default `./data` in development, `~/bk-construction-data` in production).

**Hosting:** Hostinger Node.js Web Apps (Business or Cloud plan), deployed from GitHub — see `docs/DEPLOYMENT.md`.

| Command | |
|---|---|
| `npm run dev` | development server |
| `npm run build` / `npm start` | production build / server |
| `npm run typecheck` | TypeScript check |
| `npm run hash-password -- "…"` | create `ADMIN_PASSWORD_HASH` |
| `npm run backup-enquiries` | manual backup of the enquiry file |

## Structure

```
content/                 public site content (JSON) — see content/README.md
  i18n/en.json, ta.json  interface text, English and Tamil
public/images/           images (placeholders/ are clearly labelled — replace them)
src/app/[locale]/        public pages: home, about, services, projects, real-estate, contact
src/app/admin/           admin portal (login, dashboard, enquiry detail)
src/app/api/             enquiry submission + admin route handlers
src/components/          ui/ (PointButton, Reveal…), layout/, home/, projects/, enquiry/, admin/
src/lib/                 i18n, content loading, auth, rate limiting, enquiry store, CSV
src/styles/point-button.css   signature hover button (see .reanimate/point-button/spec.md)
docs/DEPLOYMENT.md       Hostinger deployment, enquiry storage, backups, CI
```

## Design system

| Token | Value | Use |
|---|---|---|
| `black` | `#0b0b0b` | page background |
| `ink` / `charcoal` | `#111111` / `#1c1c1c` | alternate sections, surfaces |
| `gold` | `#c9a24d` (light `#e3c47e`) | accents, CTAs, lines |
| `ivory` | `#f6f1e7` | text |
| `stone` / `mist` | `#d9d2c3` / `#a39e94` | secondary text |

Type: **Cormorant Garamond** (display), **Manrope** (text), **Noto Sans Tamil** (Tamil). Utility classes in `src/app/globals.css`: `display-xl/lg/md`, `eyebrow`, `glass`, `blueprint`, `container-bk`, `field`, `img-zoom`.

Motion: masked word reveals (`RevealText`), fade-up (`Reveal`), gold curtain image wipe (`ImageReveal`), hero parallax, scroll-drawn process line, animated filters, page transitions (`[locale]/template.tsx`), first-visit intro loader. All of it respects `prefers-reduced-motion`.

**PointButton** (`src/components/ui/PointButton.tsx`) — the site's CTA. Its hover (dot grows into a circle, arrow appears) is cloned frame-by-frame from entrar.in; timing verified at 60 fps, see `.reanimate/point-button/`. Variants `solid`, `outline`, `outline-light`; sizes `md`, `lg`.

## Content rules

- Do not invent experience, project counts, reviews, certifications or awards.
- `company.json › stats` and `testimonials.json` are empty on purpose; their sections appear only when verified data is added (testimonials also need `"verified": true`).
- Projects and properties marked `"placeholder": true` show a *Placeholder* badge.
- Tamil text was drafted for this build — have a native speaker review `content/i18n/ta.json` and the `ta` fields before launch.

## Enquiries

Form → `POST /api/enquiries` → validated (Indian 10-digit mobile, required fields), spam-checked (honeypot, minimum fill time, link count), rate-limited (5 per 10 min per IP) → appended to `enquiries.json` in the private data folder with an ID like `BK-20261204-7K3QF` and status *New*.

Storage is atomic (temp file + fsync + rename), serialised across requests and processes with a lock file, keeps the previous version plus 30 daily backups, and recovers automatically from a damaged file. The file is outside `public/` and never served.

**Website images** (`/admin/media`): pick a place (home hero, page banners, services, each project and property gallery), upload JPG/PNG/WebP. Photos are resized to ≤2400 px WebP with EXIF/GPS removed, get a blurred preview, are stored next to the enquiries (outside the app folder) and served at `/media/...`; pages refresh immediately (on-demand revalidation) and at least every minute.

**Build or buy:** projects have `type` (apartment / house / villa / commercial) and `purpose` (`client` = built on the customer's land, `sale` = built and sold by BK); properties have `type` and `builtByBK`. Enquiries record what the customer wants (`intent`: build / buy / other).

**Projects & homes for sale** (`/admin/projects`, `/admin/listings`): add / edit / hide / feature / reorder / delete, English + Tamil, key facts; stored in the data folder (`catalog/*.json`), defaults from `content/`.

Admin (`/admin`): scrypt-hashed password from env, signed httpOnly SameSite=Strict session cookie (8 h), login rate limit, same-origin check on writes. Dashboard counts, search and filters, detail view, status updates (New / Contacted / In Progress / Closed), internal remarks, call / WhatsApp buttons, CSV export (Excel-friendly UTF-8).
