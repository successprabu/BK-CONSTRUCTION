import { NextResponse, type NextRequest } from "next/server";

const LOCALES = ["en", "ta"];

/** Redirect un-prefixed public URLs to a locale (Tamil if the browser prefers it, otherwise English). */
export function middleware(req: NextRequest) {
  const { pathname } = req.nextUrl;
  const first = pathname.split("/")[1];
  if (LOCALES.includes(first)) return NextResponse.next();

  const accept = req.headers.get("accept-language") || "";
  const locale = /(^|,)\s*ta\b/i.test(accept) ? "ta" : "en";
  // Relative Location: behind a reverse proxy an absolute URL could point at the internal host.
  const target = `/${locale}${pathname === "/" ? "" : pathname}${req.nextUrl.search}`;
  return new NextResponse(null, { status: 307, headers: { Location: target, Vary: "Accept-Language" } });
}

export const config = {
  // skip admin, API, Next internals and any file with an extension
  matcher: ["/((?!admin|api|_next|.*\\..*).*)"],
};
