import { NextResponse, type NextRequest } from "next/server";

const LOCALES = ["en", "ta"];

/** Redirect un-prefixed public URLs to a locale (Tamil if the browser prefers it, otherwise English). */
export function middleware(req: NextRequest) {
  const { pathname } = req.nextUrl;
  const first = pathname.split("/")[1];
  if (LOCALES.includes(first)) return NextResponse.next();

  const accept = req.headers.get("accept-language") || "";
  const locale = /(^|,)\s*ta\b/i.test(accept) ? "ta" : "en";
  const url = req.nextUrl.clone();
  url.pathname = `/${locale}${pathname === "/" ? "" : pathname}`;
  return NextResponse.redirect(url);
}

export const config = {
  // skip admin, API, Next internals and any file with an extension
  matcher: ["/((?!admin|api|_next|.*\\..*).*)"],
};
