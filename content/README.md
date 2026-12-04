# Content

Public website content, edited by hand and deployed with the site.

| File | What it holds |
|---|---|
| `company.json` | name, tagline, phones, WhatsApp number, address, map query, social links, verified stats |
| `services.json` | services shown on Home and Services |
| `projects.json` | **starting data only** — once the admin saves a project in `/admin/projects`, the live list is stored on the server (see below). Fields: portfolio: `type` apartment / house / villa / commercial, `purpose` client (built on the customer's land) or sale (built and sold by BK), `status` completed / ongoing |
| `properties.json` | **starting data only** — edit live in `/admin/listings`. Fields: homes and property for sale: `type` apartment / house / villa / plot / commercial, `builtByBK` true for BK-built homes |
| `chat.json` | **everything the website chat assistant says**: company facts (phones, city…), greeting, quick questions, FAQs with keywords and answers, buttons |
| `testimonials.json` | verified customer testimonials only — the section is hidden while empty |
| `i18n/en.json`, `i18n/ta.json` | interface text in English and Tamil |

Every text field is `{ "en": "…", "ta": "…" }`. Entries with `"placeholder": true` are shown with a "Placeholder" badge — set it to `false` (or remove it) once real content and photos are in place.

Photos are best uploaded in **/admin → Website images** (no redeploy needed). Images referenced here are the defaults until something is uploaded; they go in `public/images/…` and are referenced from the root, e.g. `/images/projects/villa-saravanampatti/1.jpg`.

Customer enquiries are **not** stored here; see `docs/DEPLOYMENT.md`.

## Chat assistant (`chat.json`)

- `company` — facts the answers can insert: `{name}`, `{phone1}`, `{phone2}`, `{city}`, `{address}`, `{email}`, `{hours}`.
- `faqs` — each has `question`, `keywords` (English and Tamil words or short phrases, lower case), `answer` and `actions`.
  Action types: `link` (`href` like `/projects`), `call` (`phone1`/`phone2`), `whatsapp`, `callback` (call-me-back form; requests appear in `/admin` as enquiries).
- `quickReplies` — FAQ ids shown as buttons. `weight: 2` makes an FAQ win when a question mentions other topics too.
- Unmatched questions get the `fallback` answer with call / WhatsApp / call-back buttons. The chat never makes things up: it only says what is in this file.

## Projects and homes for sale are edited in the admin

`/admin/projects` and `/admin/listings` add, edit, hide (draft), feature, reorder and delete entries, in
English and Tamil. The live lists are saved in the private data folder as `catalog/projects.json` and
`catalog/properties.json` (next to enquiries and photos), so they survive deploys. Until the first save,
the files in this folder are used. To start over from these files, delete the two `catalog/*.json` files
on the server.
