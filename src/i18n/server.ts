import { cookies, headers } from "next/headers";
import type { Locale } from "@/lib/types";
import { LOCALE_COOKIE, isLocale, normalizeLocale } from "@/i18n/core";

/**
 * Reads the active locale.
 *
 * The proxy always sets `x-mff-locale` from the URL prefix (`/ar`, `/en`), so
 * server components agree with the address bar. The cookie remains as a
 * fallback for route handlers and local tooling.
 *
 * Server Components / Route Handlers / Server Actions only.
 */
export async function getLocale(): Promise<Locale> {
  const requestHeaders = await headers();
  const fromPath = requestHeaders.get("x-mff-locale");
  if (isLocale(fromPath)) return fromPath;

  const jar = await cookies();
  return normalizeLocale(jar.get(LOCALE_COOKIE)?.value);
}
