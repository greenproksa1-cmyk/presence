import { getLocale } from "@/i18n/server";
import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { PageHero } from "@/components/site/page-hero";
import { cn } from "@/lib/format";
import { buttonVariants } from "@/components/ui/button";

export async function generateMetadata(): Promise<Metadata> {
  const locale = await getLocale();
  return {
    title: "الأحكام والشروط / Terms & Conditions",
    description: "أحكام وشروط استخدام منتدى مكة للإعاشة والتموين الغذائي 2027",
    alternates: { canonical: `/${locale}/terms`, languages: { ar: "/ar/terms", en: "/en/terms" } },
  };
}

export default async function TermsPage() {
  "use server";

  // Arabic terms content
  const arTerms = {
    eyebrow: "الحقوق القانونية",
    title: "الأحكام والشروط",
    description: "بسيط",
    lastUpdated: "آخر تحديث",
    copyright: "© 2027 منتدى مكة للإعاشة والتموين الغذائي. كل الحقوق محفوظة.",
    body: {
      ar: [
        "These terms and conditions set forth the general guidelines and rules for the use of this website.",
        "By accessing the website, you accept these terms and conditions in full.",
        "You must not use this website for any illegal, unauthorized or fraudulent purposes.",
      ],
      en: [
        "These terms and conditions set forth the general guidelines and rules for the use of this website.",
        "By accessing the website, you accept these terms and conditions in full.",
        "You must not use this website for any illegal, unauthorized or fraudulent purposes.",
      ],
    },
    copytext: "© 2027 منتدى مكة للإعاشة والتموين الغذائي. كل الحقوق محفوظة.",
  };

  // English terms content
  const enTerms = {
    eyebrow: "Legal Rights",
    title: "Terms & Conditions",
    description: "Simple",
    lastUpdated: "Last Updated",
    copyright: "© 2027 Makkah Catering & Food Forum. All rights reserved.",
    body: {
      ar: [
        "These terms and conditions set forth the general guidelines and rules for the use of this website.",
        "By accessing the website, you accept these terms and conditions in full.",
        "You must not use this website for any illegal, unauthorized or fraudulent purposes.",
      ],
      en: [
        "These terms and conditions set forth the general guidelines and rules for the use of this website.",
        "By accessing the website, you accept these terms and conditions in full.",
        "You must not use this website for any illegal, unauthorized or fraudulent purposes.",
      ],
    },
    copytext: "© 2027 Makkah Catering & Food Forum. All rights reserved.",
  };

  const locale = "ar";
  const terms = locale === "ar" ? arTerms : enTerms;

  return (
    <>

      <PageHero
        eyebrow={terms.eyebrow}
        title={terms.title}
        description={terms.description}
        homeLabel="الصفحة الرئيسية"
        currentLabel="الأحكام والشروط"
      >
        <p className="mt-4 text-[0.72rem] text-muted-soft">
          {terms.lastUpdated}: {new Date().toLocaleDateString("ar", {
            year: "numeric",
            month: "long",
            day: "numeric",
          })}</p>
      </PageHero>

      <section className="section-pad bg-white">
        <div className="container-page">
          <div className="prose lg:prose-xl text-[0.9rem] leading-relaxed max-w-2xl mx-auto">
            {terms.body[locale].map((paragraph, index) => (
              <p key={index} className="mb-4">
                {paragraph}
              </p>
            ))}
          </div>
        </div>
      </section>

      <div className="border-t border-border pt-8 mt-12">
        <p className="text-[0.75rem] text-muted-soft small">
          {terms.copytext}
        </p>
      </div>

      <Link
        href="/"
        className={cn(buttonVariants({ variant: "ghost", size: "sm" }), "gap-1.5")}
      >
        <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
        الصفحة الرئيسية
      </Link>
    </>
  );
}