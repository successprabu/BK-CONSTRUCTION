# Content

Public website content, edited by hand and deployed with the site.

| File | What it holds |
|---|---|
| `company.json` | name, tagline, phones, WhatsApp number, address, map query, social links, verified stats |
| `services.json` | services shown on Home and Services |
| `projects.json` | portfolio (category `residential` / `commercial`, status `completed` / `ongoing`) |
| `properties.json` | real estate listings (type `residential` / `commercial` / `plot`) |
| `testimonials.json` | verified customer testimonials only — the section is hidden while empty |
| `i18n/en.json`, `i18n/ta.json` | interface text in English and Tamil |

Every text field is `{ "en": "…", "ta": "…" }`. Entries with `"placeholder": true` are shown with a "Placeholder" badge — set it to `false` (or remove it) once real content and photos are in place.

Images go in `public/images/…` and are referenced from the root, e.g. `/images/projects/villa-saravanampatti/1.jpg`.

Customer enquiries are **not** stored here; see `docs/DEPLOYMENT.md`.
