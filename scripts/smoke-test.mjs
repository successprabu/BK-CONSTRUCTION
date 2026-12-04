#!/usr/bin/env node
// End-to-end smoke test against a running production server.
// Usage: BASE_URL=http://localhost:3000 ADMIN_USERNAME=… ADMIN_PASSWORD=… node scripts/smoke-test.mjs
// Prints GitHub Actions annotations (::notice / ::error) and exits non-zero on failure.
const BASE = (process.env.BASE_URL || "http://localhost:3000").replace(/\/$/, "");
const results = [];
const ok = (name, cond, detail = "") => {
  results.push({ name, pass: !!cond, detail });
  console.log(`${cond ? "::notice title=PASS::" : "::error title=FAIL::"}${name}${detail ? ` — ${detail}` : ""}`);
};
const get = (path, init = {}) => fetch(BASE + path, { redirect: "manual", ...init });
const json = (path, body, init = {}) =>
  fetch(BASE + path, {
    method: "POST",
    redirect: "manual",
    ...init,
    headers: { "Content-Type": "application/json", Origin: BASE, ...(init.headers || {}) },
    body: JSON.stringify(body),
  });

// --- public pages ---
const root = await get("/", { headers: { "accept-language": "en-IN,en;q=0.9" } });
const loc = (r) => { try { const u = new URL(r.headers.get("location"), BASE); return u.pathname + u.search; } catch { return null; } };
ok("/ redirects to /en", root.status === 307 && loc(root) === "/en", `${root.status} ${root.headers.get("location")}`);
const deep = await get("/projects?x=1");
ok("/projects keeps path and query on redirect", loc(deep) === "/en/projects?x=1", `${deep.headers.get("location")}`);
const proxied = await get("/contact", { headers: { host: "127.0.0.1:3100", "x-forwarded-host": "www.bkconstruction.example", "x-forwarded-proto": "https" } });
ok("redirect uses the public host behind a proxy", proxied.headers.get("location") === "https://www.bkconstruction.example/en/contact", `${proxied.headers.get("location")}`);
const rootTa = await get("/", { headers: { "accept-language": "ta-IN,ta;q=0.9" } });
ok("/ redirects Tamil browsers to /ta", new URL(rootTa.headers.get("location") || "/", BASE).pathname === "/ta", `${rootTa.headers.get("location")}`);

const pages = ["", "/about", "/services", "/projects", "/projects/sample-villa-for-client", "/real-estate", "/real-estate/sample-bk-villa", "/contact"];
for (const locale of ["en", "ta"]) {
  for (const p of pages) {
    const res = await get(`/${locale}${p}`);
    const html = await res.text();
    const hasLang = html.includes(`<html lang="${locale}"`);
    const hasCta = html.includes("bk-btn");
    const hasChat = html.includes(locale === "ta" ? "எங்களுடன் பேசுங்கள்" : "Chat with us");
    ok(`GET /${locale}${p}`, res.status === 200 && hasLang && hasCta && hasChat, `${res.status}, lang=${hasLang}, PointButton=${hasCta}, chat=${hasChat}, ${Math.round(html.length / 1024)} KB`);
  }
}
const notFound = await get("/en/projects/does-not-exist");
ok("unknown project is 404", notFound.status === 404, `${notFound.status}`);
const home = await (await get("/en")).text();
ok("home has JSON-LD + hreflang + OG", home.includes("application/ld+json") && home.includes('hrefLang="ta"') && home.includes("og:image"), "");
for (const p of ["/sitemap.xml", "/robots.txt", "/images/placeholders/hero.webp", "/icon.png", "/brand/lockup.png"]) {
  const r = await get(p);
  ok(`GET ${p}`, r.status === 200, `${r.status} ${r.headers.get("content-type")}`);
}
const img = await get("/_next/image?url=%2Fimages%2Fplaceholders%2Fhero.webp&w=1080&q=75", { headers: { accept: "image/avif,image/webp" } });
ok("next/image optimiser works", img.status === 200, `${img.status} ${img.headers.get("content-type")}`);

// --- enquiries ---
const started = Date.now() - 6000;
const valid = { name: "Smoke Test", mobile: "+91 98765 43210", email: "test@example.com", projectType: "house", intent: "build", location: "Saravanampatti", budget: "50L", area: "1800", requirements: "Two storey house with parking", startedAt: started, locale: "en", reference: "project:sample-villa-for-client" };
let r = await json("/api/enquiries", valid, { headers: { "x-forwarded-for": "10.0.0.1" } });
const created = await r.json().catch(() => ({}));
ok("valid enquiry is saved", r.status === 201 && /^BK-\d{8}-[A-Z0-9]{5}$/.test(created.id || ""), `${r.status} ${created.id}`);

r = await json("/api/enquiries", { ...valid, mobile: "123", requirements: "x" }, { headers: { "x-forwarded-for": "10.0.0.2" } });
const inv = await r.json().catch(() => ({}));
ok("invalid enquiry is rejected with field errors", r.status === 422 && inv.errors?.includes("mobile") && inv.errors?.includes("requirements"), `${r.status} ${JSON.stringify(inv)}`);

r = await json("/api/enquiries", { ...valid, website: "http://spam" }, { headers: { "x-forwarded-for": "10.0.0.3" } });
const spam = await r.json().catch(() => ({}));
ok("honeypot spam is not stored", r.status === 200 && spam.id === "BK-RECEIVED", `${r.status} ${spam.id}`);

r = await json("/api/enquiries", { ...valid, startedAt: Date.now() }, { headers: { "x-forwarded-for": "10.0.0.4" } });
ok("instant (bot-speed) submission is not stored", (await r.json()).id === "BK-RECEIVED", "");

let last = 0;
for (let i = 0; i < 6; i++) last = (await json("/api/enquiries", valid, { headers: { "x-forwarded-for": "10.9.9.9" } })).status;
ok("rate limit after 5 enquiries", last === 429, `6th status ${last}`);
const spoof = (await json("/api/enquiries", valid, { headers: { "x-forwarded-for": "1.2.3.4, 10.9.9.9" } })).status;
ok("rate limit not bypassed by forged X-Forwarded-For", spoof === 429, `status ${spoof}`);

const pub = await get("/data/enquiries.json");
ok("enquiry file is not publicly served", pub.status === 404 || pub.status >= 300, `${pub.status}`);

// --- admin ---
r = await get("/admin");
ok("/admin requires login", [307, 308].includes(r.status) && r.headers.get("location")?.includes("/admin/login"), `${r.status} ${r.headers.get("location")}`);
r = await json("/api/admin/login", { username: process.env.ADMIN_USERNAME, password: "wrong-password" }, { headers: { "x-forwarded-for": "10.1.1.1" } });
ok("wrong password rejected", r.status === 401, `${r.status}`);
r = await json("/api/admin/login", { username: process.env.ADMIN_USERNAME, password: process.env.ADMIN_PASSWORD }, { headers: { Origin: "https://evil.example", "x-forwarded-for": "10.1.1.2" } });
ok("cross-site login blocked", r.status === 403, `${r.status}`);
r = await json("/api/admin/login", { username: process.env.ADMIN_USERNAME, password: process.env.ADMIN_PASSWORD }, { headers: { "x-forwarded-for": "10.1.1.3" } });
const setCookie = r.headers.get("set-cookie") || "";
const viaProxy = await json("/api/admin/login", { username: process.env.ADMIN_USERNAME, password: process.env.ADMIN_PASSWORD }, { headers: { Origin: "https://bk-construction.example", "sec-fetch-site": "same-origin", "x-forwarded-for": "10.1.1.4" } });
ok("login works when a proxy rewrites Host (Sec-Fetch-Site)", viaProxy.status === 200, `${viaProxy.status}`);
const crossSite = await json("/api/admin/login", { username: process.env.ADMIN_USERNAME, password: process.env.ADMIN_PASSWORD }, { headers: { "sec-fetch-site": "cross-site", "x-forwarded-for": "10.1.1.5" } });
ok("cross-site login blocked (Sec-Fetch-Site)", crossSite.status === 403, `${crossSite.status}`);
const cookie = setCookie.split(";")[0];
ok("admin login works", r.status === 200 && cookie.startsWith("bk_admin=") && /httponly/i.test(setCookie) && /samesite=strict/i.test(setCookie), `${r.status}`);

r = await get("/admin", { headers: { cookie } });
const dash = await r.text();
ok("dashboard lists the enquiry", r.status === 200 && dash.includes(created.id) && dash.includes("Total enquiries"), `${r.status}`);
r = await get(`/admin/enquiries/${created.id}`, { headers: { cookie } });
ok("enquiry detail page", r.status === 200 && (await r.text()).includes("Two storey house"), `${r.status}`);

r = await fetch(`${BASE}/api/admin/enquiries/${created.id}`, { method: "PATCH", headers: { cookie, Origin: BASE, "Content-Type": "application/json" }, body: JSON.stringify({ status: "contacted", remark: "Called customer" }) });
const upd = await r.json().catch(() => ({}));
ok("status + remark update", r.status === 200 && upd.enquiry?.status === "contacted" && upd.enquiry?.remarks?.length === 1, `${r.status}`);
r = await fetch(`${BASE}/api/admin/enquiries/${created.id}`, { method: "PATCH", headers: { Origin: BASE, "Content-Type": "application/json" }, body: JSON.stringify({ status: "closed" }) });
ok("update without session rejected", r.status === 401, `${r.status}`);

// --- website images (admin media library) ---
const png = Buffer.from("iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNkYPhfDwAChwGA60e6kgAAAABJRU5ErkJggg==", "base64");
const mediaForm = (slot) => { const fd = new FormData(); fd.append("slot", slot); fd.append("files", new Blob([png], { type: "image/png" }), "hero.png"); return fd; };
r = await fetch(`${BASE}/api/admin/media`, { method: "POST", body: mediaForm("home.hero"), headers: { Origin: BASE } });
ok("image upload needs login", r.status === 401, `${r.status}`);
r = await fetch(`${BASE}/api/admin/media`, { method: "POST", body: mediaForm("home.hero"), headers: { cookie, Origin: BASE } });
const up = await r.json().catch(() => ({}));
ok("admin uploads hero image", r.status === 200 && up.items?.[0]?.file?.endsWith(".webp"), `${r.status} ${up.items?.[0]?.file}`);
const heroFile = up.items?.[0]?.file;
r = await get(`/media/${heroFile}`);
ok("uploaded image is served", r.status === 200 && r.headers.get("content-type") === "image/webp", `${r.status} ${r.headers.get("content-type")}`);
let homeHtml = "";
for (let i = 0; i < 5 && !homeHtml.includes(heroFile); i++) { homeHtml = await (await get("/en")).text(); if (!homeHtml.includes(heroFile)) await new Promise((res) => setTimeout(res, 800)); }
ok("home page shows the uploaded hero", homeHtml.includes(heroFile), "");
r = await fetch(`${BASE}/api/admin/media`, { method: "POST", body: mediaForm("project.sample-villa-for-client"), headers: { cookie, Origin: BASE } });
const gal = await r.json().catch(() => ({}));
ok("admin adds a project gallery photo", r.status === 200 && gal.items?.length === 1, `${r.status}`);
for (const path of ["/en/projects/sample-villa-for-client", "/ta/projects/sample-bk-apartments", "/en/real-estate/sample-bk-villa", "/en/about"]) {
  const pr = await get(path);
  const html = await pr.text();
  ok(`${path} still works after uploads`, pr.status === 200 && (!path.includes("villa-for-client") || html.includes(gal.items?.[0]?.file ?? "@@")), `${pr.status}`);
}
ok("unknown project still 404 after uploads", (await get("/en/projects/no-such-project")).status === 404, "");
r = await fetch(`${BASE}/api/admin/media`, { method: "POST", body: mediaForm("not.a.place"), headers: { cookie, Origin: BASE } });
ok("unknown image place rejected", r.status === 400, `${r.status}`);
r = await fetch(`${BASE}/api/admin/media`, { method: "DELETE", headers: { cookie, Origin: BASE, "Content-Type": "application/json" }, body: JSON.stringify({ slot: "home.hero", id: up.items?.[0]?.id }) });
ok("admin removes image", r.status === 200 && (await r.json()).items?.length === 0, `${r.status}`);
ok("removed image no longer served", (await get(`/media/${heroFile}`)).status === 404, "");
ok("media path traversal blocked", (await get("/media/..%2F..%2Fenquiries.json")).status === 404, "");
r = await get("/admin/media", { headers: { cookie } });
ok("admin images page", r.status === 200 && (await r.text()).includes("Website images"), `${r.status}`);

r = await get("/api/admin/export", { headers: { cookie } });
const csv = await r.text();
ok("CSV export", r.status === 200 && csv.includes(created.id) && csv.includes("Contacted") && /attachment/.test(r.headers.get("content-disposition") || ""), `${r.status}, ${csv.split("\n").length} lines`);
ok("CSV export needs login", (await get("/api/admin/export")).status === 401, "");

r = await fetch(`${BASE}/api/admin/logout`, { method: "POST", headers: { cookie, Origin: BASE } });
ok("logout clears cookie", r.status === 200 && /bk_admin=;|Max-Age=0/i.test(r.headers.get("set-cookie") || ""), `${r.status}`);

const failed = results.filter((x) => !x.pass);
console.log(`\n${results.length - failed.length}/${results.length} checks passed`);
console.log(`::notice title=SMOKE SUMMARY::${results.length - failed.length}/${results.length} checks passed`);
process.exit(failed.length ? 1 : 0);
