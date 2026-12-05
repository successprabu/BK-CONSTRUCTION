import { NextResponse, type NextRequest } from "next/server";

const LOCALES = ["en", "ta"];

const LOCAL_HOST = /^(localhost|127\.0\.0\.1|\[::1\]|0\.0\.0\.0)(:\d+)?$/;

/**
 * The address visitors use. Behind a reverse proxy (Hostinger, Azure) the request URL can be the internal
 * localhost address, so prefer the forwarded host, then NEXT_PUBLIC_SITE_URL in production.
 */
function publicOrigin(req: NextRequest): string {
  const first = (v: string | null) => v?.split(",")[0].trim() || null;
  const host = first(req.headers.get("x-forwarded-host")) || first(req.headers.get("host"));
  const proto = first(req.headers.get("x-forwarded-proto")) || req.nextUrl.protocol.replace(":", "");
  if (host && (!LOCAL_HOST.test(host) || process.env.NODE_ENV !== "production")) return `${proto}://${host}`;
  if (process.env.NEXT_PUBLIC_SITE_URL) return process.env.NEXT_PUBLIC_SITE_URL.replace(/\/$/, "");
  return req.nextUrl.origin;
}

const COOKIE = "bk_lang";

/**
 * Redirect un-prefixed public URLs to a language. English is the default;
 * a visitor who has picked Tamil (or English) before keeps their choice, remembered in a cookie.
 */
export function middleware(req: NextRequest) {
  const { pathname } = req.nextUrl;
  const first = pathname.split("/")[1];
  if (LOCALES.includes(first)) {
    const res = NextResponse.next();
    if (req.cookies.get(COOKIE)?.value !== first) {
      res.cookies.set(COOKIE, first, { path: "/", maxAge: 60 * 60 * 24 * 365, sameSite: "lax" });
    }
    return res;
  }

  const saved = req.cookies.get(COOKIE)?.value;
  const locale = saved && LOCALES.includes(saved) ? saved : "en";
  const target = new URL(`/${locale}${pathname === "/" ? "" : pathname}${req.nextUrl.search}`, publicOrigin(req));
  const res = NextResponse.redirect(target, 307);
  res.headers.set("Vary", "Cookie");
  return res;
}

export const config = {
  // skip admin, API, Next internals and any file with an extension
  matcher: ["/((?!admin|api|_next|.*\\..*).*)"],
};
