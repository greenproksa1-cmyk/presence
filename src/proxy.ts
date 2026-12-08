import { NextResponse, type NextRequest } from "next/server";

/**
 * Locale routing.
 *
 * Every public page lives under `/ar` or `/en`. The root path and any legacy
 * unprefixed URL are redirected to the Arabic default, preserving the rest of
 * the path so old links (including shared ticket links) keep working. Admin,
 * API and static files stay unprefixed.
 *
 * The active locale is also forwarded as `x-mff-locale` so the root layout can
 * render the correct `lang`/`dir` attributes server-side.
 *
 * When `NEXT_PUBLIC_BASE_PATH` is set (e.g. "/" when mounted under
 * expomakkah.com), all public paths are prefixed with it so the deployment
 * can run under a sub-path without exposing the vercel.app host.
 */
const LOCALES = ["ar", "en"] as const;

function hasExtension(pathname: string): boolean {
  return /\.[a-zA-Z0-9]+$/.test(pathname);
}

function withLocale(request: NextRequest, locale: string): NextResponse {
  const headers = new Headers(request.headers);
  headers.set("x-mff-locale", locale);
  return NextResponse.next({ request: { headers } });
}

export function proxy(request: NextRequest) {
  const { pathname, search, origin } = request.nextUrl;
  const basePath = process.env.NEXT_PUBLIC_BASE_PATH?.trim() || "";

  // Admin, API, Next internals and static assets are locale-neutral.
  // When basePath is set, also prefix those paths so they match.
  const adminPath = basePath ? basePath + "/admin" : "/admin";
  const apiPath = basePath ? basePath + "/api" : "/api";

  if (
    pathname.startsWith("/_next") ||
    pathname.startsWith(apiPath) ||
    pathname.startsWith(adminPath) ||
    pathname === "/robots.txt" ||
    pathname === "/sitemap.xml" ||
    pathname === "/manifest.webmanifest" ||
    hasExtension(pathname)
  ) {
    return withLocale(request, "ar");
  }

  const first = pathname.split("/")[1];
  if ((LOCALES as readonly string[]).includes(first)) {
    return withLocale(request, first);
  }

  const targetPathname = basePath
    ? pathname.startsWith(basePath)
      ? pathname.slice(basePath.length)
      : pathname
    : pathname;
  const target = targetPathname === "/"
    ? basePath || "/ar"
    : basePath + "/ar" + targetPathname;
  return NextResponse.redirect(new URL(`${target}${search}`, origin || request.url));
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico).*)"],
};
