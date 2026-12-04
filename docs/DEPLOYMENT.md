# Deployment and maintenance

## Azure App Service (Linux, Node 22)

1. **Create the Web App**: Runtime stack *Node 22 LTS*, OS *Linux*. B1 or higher.
2. **Configuration → General settings → Startup command**: `node server.js`
3. **Configuration → Application settings**:

   | Name | Value |
   |---|---|
   | `ADMIN_USERNAME` | admin user name |
   | `ADMIN_PASSWORD_HASH` | output of `npm run hash-password -- "…"` |
   | `SESSION_SECRET` | 48+ random characters |
   | `ENQUIRY_DATA_DIR` | `/home/data/bk-construction` |
   | `NEXT_PUBLIC_SITE_URL` | `https://your-domain` |
   | `WEBSITES_ENABLE_APP_SERVICE_STORAGE` | `true` |
   | `SCM_DO_BUILD_DURING_DEPLOYMENT` | `false` |
   | `HOSTNAME` | `0.0.0.0` |

   `/home` is persistent, shared storage on App Service: enquiries survive restarts, scaling and redeployments. Deployments replace `/home/site/wwwroot` only, so keep `ENQUIRY_DATA_DIR` **outside** `wwwroot`.

4. **GitHub**: in the repository *Settings → Secrets and variables → Actions*:
   - Secret `AZURE_WEBAPP_PUBLISH_PROFILE`: contents of the publish profile (Web App → *Download publish profile*; enable *SCM Basic Auth* under Configuration if the download is disabled).
   - Variable `AZURE_WEBAPP_NAME`: the Web App name.
   - Variable `SITE_URL`: the public URL (used at build time for sitemap and metadata).

   Every push to `main` then builds (type check + `next build`), packages the standalone server and deploys it. Without `AZURE_WEBAPP_NAME` the workflow only builds.

5. **Custom domain + HTTPS**: Web App → *Custom domains* → add domain → *Add binding* with a free managed certificate.

## Enquiry data

- File: `$ENQUIRY_DATA_DIR/enquiries.json` (never in Git, never under `public/`).
- Automatic backups in `$ENQUIRY_DATA_DIR/backups/`: `enquiries.previous.json` before every write, and one dated copy per day (30 kept; change with `ENQUIRY_BACKUP_KEEP`).
- Manual backup over SSH (Web App → *SSH*): `cp /home/data/bk-construction/enquiries.json /home/data/bk-construction/backups/enquiries-manual-$(date +%F).json`, or download the file through Kudu (`https://<app>.scm.azurewebsites.net/newui/fileManager`). Locally, `npm run backup-enquiries` does the same.
- Off-site copy: export CSV from `/admin` regularly, or enable App Service *Backups* (Standard tier and up), which includes `/home`.
- If the file is ever damaged, the app moves it aside as `enquiries.corrupt-<time>.json` and continues from the newest backup.

## Scaling note

The rate limiter is in memory per instance. Run a single instance, or move rate limiting to a shared store (e.g. Azure Cache for Redis) before scaling out. The file lock works across instances because `/home` is shared.

## Updating content

Edit files in `content/` and images in `public/images/`, commit, push to `main`. See `content/README.md`.

## Other Node hosts

Any host with persistent disk works: `npm ci && npm run build`, then run `node .next/standalone/server.js` after copying `public/` and `.next/static/` into `.next/standalone/` (the workflow shows the exact steps). Set the same environment variables and point `ENQUIRY_DATA_DIR` at a persistent volume.
