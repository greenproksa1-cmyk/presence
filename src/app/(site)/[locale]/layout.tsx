import { notFound } from "next/navigation";
import type { Metadata, Viewport } from "next";
import Image from "next/image";
import Link from "next/link";
import { getLocale } from "@/i18n/server";
import { isLocale } from "@/i18n/core";
import { VisitorLanguageLink } from "@/components/site/visitor-language-link";
import "./marafid.css";

export const dynamic = "force-dynamic";
export const viewport: Viewport = { themeColor: "#631429" };

export async function generateMetadata(): Promise<Metadata> {
  const locale = await getLocale();
  if (!isLocale(locale)) notFound();
  const ar = locale === "ar";
  return {
    title: ar ? "منتدى مكة للإعاشة والتموين الغذائي 2027" : "Makkah Catering & Food Supply Forum 2027",
    description: ar ? "موقع تسجيل زوار منتدى مكة للإعاشة والتموين الغذائي" : "Visitor registration for the Makkah Catering & Food Supply Forum",
    icons: { icon: "/brand/marafid/icon.svg", apple: "/brand/marafid/apple-icon.png" },
  };
}

export default async function LocaleLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  const locale = await getLocale();
  if (!isLocale(locale)) notFound();
  const ar = locale === "ar";
  const forum = `https://expomakkah.com/${locale}#top`;
  const name = ar ? "منتدى مكة للإعاشة والتموين الغذائي | مرافد" : "Makkah Catering & Food Supply Forum | Marafid";

  return (
    <div className="marafid-site">
      <header className="marafid-header">
        <div className="container-page flex min-h-[4.6rem] items-center justify-between gap-3 py-2">
          <Link href={`/${locale}`} className="min-w-0 shrink" aria-label={name}>
            <Image src="/brand/marafid/logo-light.svg" alt="" width={654} height={159} priority unoptimized className="h-auto w-[11.5rem] max-w-full sm:w-[13.75rem]" />
          </Link>
          <div className="flex shrink-0 items-center gap-2 sm:gap-3">
            <VisitorLanguageLink locale={locale} />
            <a href={forum} className="marafid-header-link">{ar ? "موقع المنتدى" : "Forum site"}</a>
          </div>
        </div>
      </header>
      <main id="main" tabIndex={-1}>{children}</main>
      <footer className="marafid-footer">
        <div className="container-page flex flex-wrap items-center justify-between gap-6 py-8 sm:py-10">
          <Image src="/brand/marafid/logo-light.svg" alt={name} width={654} height={159} unoptimized className="h-auto w-52 max-w-full" />
          <nav className="flex flex-wrap gap-x-5 gap-y-2 text-sm" aria-label={ar ? "روابط التسجيل" : "Registration links"}>
            <a href={forum}>{ar ? "موقع المنتدى" : "Forum site"}</a>
            <Link href={`/${locale}/privacy`}>{ar ? "سياسة الخصوصية" : "Privacy policy"}</Link>
            <Link href={`/${locale}/terms`}>{ar ? "شروط الاستخدام" : "Terms of use"}</Link>
          </nav>
        </div>
      </footer>
    </div>
  );
}
