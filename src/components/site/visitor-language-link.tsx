"use client";

import { usePathname } from "next/navigation";
import type { Locale } from "@/lib/types";

export function VisitorLanguageLink({ locale }: { locale: Locale }) {
  const pathname = usePathname();
  const next = locale === "ar" ? "en" : "ar";
  const href = `/${next}${pathname.replace(/^\/(ar|en)(?=\/|$)/, "")}`;
  // Do not carry ticket tokens or success-page state across languages.
  if (/^\/(ar|en)\/(ticket\/|registration-success(?:\/|$))/.test(pathname)) return null;
  // A full navigation updates root-level lang/dir, which persists on client transitions.
  return <a className="marafid-header-link" href={href} lang={next} aria-label={next === "en" ? "English" : "العربية"}>{next === "en" ? "EN" : "ع"}</a>;
}
