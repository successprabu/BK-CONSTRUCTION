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

/** Redirect un-prefixed public URLs to a locale (Tamil if the browser prefers it, otherwise English). */
export function middleware(req: NextRequest) {
  const { pathname } = req.nextUrl;
  const first = pathname.split("/")[1];
  if (LOCALES.includes(first)) return NextResponse.next();

  const accept = req.headers.get("accept-language") || "";
  const locale = /(^|,)\s*ta\b/i.test(accept) ? "ta" : "en";
  const target = new URL(`/${locale}${pathname === "/" ? "" : pathname}${req.nextUrl.search}`, publicOrigin(req));
  const res = NextResponse.redirect(target, 307);
  res.headers.set("Vary", "Accept-Language");
  return res;
}

export const config = {
  // skip admin, API, Next internals and any file with an extension
  matcher: ["/((?!admin|api|_next|.*\\..*).*)"],
};
