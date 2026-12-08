import { notFound } from "next/navigation";
import { Metadata } from "next";
import { getLocale } from "@/i18n/server";
import { isLocale } from "@/i18n/core";
import { Toaster } from "@/components/ui/toaster";

export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  const locale = await getLocale();
  if (!isLocale(locale)) notFound();
  return {
    title: "منتدى مكة للإعاشة والتموين الغذائي 2027",
    description: "موقع منتدى مكة للإعاشة والتموين الغذائي 2027",
  };
}

export default async function LocaleLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  const locale = await getLocale();
  if (!isLocale(locale)) notFound();

  return (
    <html lang={locale} dir={locale === "ar" ? "rtl" : "ltr"}>
      <body className="min-h-screen bg-cream-100 text-ink antialiased">
        <a
          href="#main"
          className="sr-only focus:not-sr-only focus:fixed focus:start-4 focus:top-4 focus:z-50 focus:rounded-lg focus:bg-navy-900 focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:text-white"
        >
          {locale === "ar" ? "تجاوز إلى المحتوى" : "Skip to content"}
        </a>
        {children}
        <Toaster dir={locale === "ar" ? "rtl" : "ltr"} />
      </body>
    </html>
  );
}
