/**
 * Admin authentication.
 * - One administrator, credentials from env: ADMIN_USERNAME + ADMIN_PASSWORD_HASH (scrypt, see scripts/hash-password.mjs)
 * - Session = HMAC-SHA256 signed, expiring token in an httpOnly, SameSite=Strict cookie (SESSION_SECRET)
 */
import crypto from "node:crypto";
import { cookies, headers } from "next/headers";
import { redirect } from "next/navigation";

export const SESSION_COOKIE = "bk_admin";
const SESSION_TTL_S = 60 * 60 * 8; // 8 hours

function secret(): Buffer {
  const s = process.env.SESSION_SECRET;
  if (!s || s.length < 32) throw new Error("SESSION_SECRET must be set (32+ characters)");
  return Buffer.from(s);
}

export function isAuthConfigured() {
  return Boolean(process.env.ADMIN_USERNAME && process.env.ADMIN_PASSWORD_HASH && (process.env.SESSION_SECRET?.length ?? 0) >= 32);
}

/** Format: scrypt:N:r:p:<salt base64url>:<hash base64url>  (":" so .env expansion does not mangle it) */
export function hashPassword(password: string, N = 16384, r = 8, p = 1): string {
  const salt = crypto.randomBytes(16);
  const hash = crypto.scryptSync(password, salt, 64, { N, r, p, maxmem: 64 * 1024 * 1024 });
  return ["scrypt", N, r, p, salt.toString("base64url"), hash.toString("base64url")].join(":");
}

export function verifyPassword(password: string, stored: string): boolean {
  const parts = stored.split(":");
  if (parts.length !== 6 || parts[0] !== "scrypt") return false;
  const [, n, r, p, saltB64, hashB64] = parts;
  const expected = Buffer.from(hashB64, "base64url");
  let actual: Buffer;
  try {
    actual = crypto.scryptSync(password, Buffer.from(saltB64, "base64url"), expected.length, {
      N: Number(n),
      r: Number(r),
      p: Number(p),
      maxmem: 64 * 1024 * 1024,
    });
  } catch {
    return false;
  }
  return actual.length === expected.length && crypto.timingSafeEqual(actual, expected);
}

function safeEqual(a: string, b: string) {
  const ha = crypto.createHash("sha256").update(a).digest();
  const hb = crypto.createHash("sha256").update(b).digest();
  return crypto.timingSafeEqual(ha, hb);
}

export function checkCredentials(username: string, password: string): boolean {
  const u = process.env.ADMIN_USERNAME || "";
  const h = process.env.ADMIN_PASSWORD_HASH || "";
  const userOk = safeEqual(username, u);
  // always run the password check so timing does not reveal whether the username was right
  const passOk = verifyPassword(password, h || hashPlaceholder);
  return Boolean(u && h) && userOk && passOk;
}
const hashPlaceholder = "scrypt:16384:8:1:AAAAAAAAAAAAAAAAAAAAAA:" + "A".repeat(86);

function sign(payload: string) {
  return crypto.createHmac("sha256", secret()).update(payload).digest("base64url");
}

export function createSessionToken(username: string): string {
  const body = Buffer.from(
    JSON.stringify({ u: username, exp: Math.floor(Date.now() / 1000) + SESSION_TTL_S, n: crypto.randomBytes(8).toString("hex") }),
  ).toString("base64url");
  return `${body}.${sign(body)}`;
}

export function verifySessionToken(token: string | undefined): { u: string } | null {
  if (!token || !isAuthConfigured()) return null;
  const [body, sig] = token.split(".");
  if (!body || !sig) return null;
  const expected = sign(body);
  if (sig.length !== expected.length || !crypto.timingSafeEqual(Buffer.from(sig), Buffer.from(expected))) return null;
  try {
    const data = JSON.parse(Buffer.from(body, "base64url").toString()) as { u: string; exp: number };
    if (data.exp < Date.now() / 1000) return null;
    if (data.u !== process.env.ADMIN_USERNAME) return null;
    return { u: data.u };
  } catch {
    return null;
  }
}

export const sessionCookieOptions = {
  httpOnly: true,
  secure: process.env.NODE_ENV === "production",
  sameSite: "strict" as const,
  path: "/",
  maxAge: SESSION_TTL_S,
};

export async function getSession() {
  const jar = await cookies();
  return verifySessionToken(jar.get(SESSION_COOKIE)?.value);
}

/** Use at the top of every admin page. */
export async function requireAdmin() {
  const session = await getSession();
  if (!session) redirect("/admin/login");
  return session;
}

/**
 * CSRF guard for admin route handlers: the request must come from this site.
 * Browsers send Sec-Fetch-Site, which is reliable behind proxies that rewrite Host (e.g. Hostinger, Azure).
 * Without it, the Origin must match the Host, X-Forwarded-Host or NEXT_PUBLIC_SITE_URL.
 */
export async function isSameOrigin(req: Request): Promise<boolean> {
  const site = req.headers.get("sec-fetch-site");
  if (site) return site === "same-origin";
  const origin = req.headers.get("origin");
  if (!origin) return false;
  let originHost: string;
  try {
    originHost = new URL(origin).host;
  } catch {
    return false;
  }
  const h = await headers();
  const allowed = [h.get("x-forwarded-host"), h.get("host")];
  try {
    if (process.env.NEXT_PUBLIC_SITE_URL) allowed.push(new URL(process.env.NEXT_PUBLIC_SITE_URL).host);
  } catch {
    /* ignore malformed */
  }
  return allowed.some((a) => a && a.split(",")[0].trim() === originHost);
}
