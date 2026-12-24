import Link from "next/link";
import { ClipboardList, QrCode, ScanLine } from "lucide-react";
import type { Locale } from "@/lib/types";

const COPY = {
  ar: {
    eyebrow: "كيف تسجّل؟",
    title: "ثلاث خطوات وتصلك تذكرتك",
    steps: [
      { t: "سجّل بياناتك", d: "عبّئ نموذجًا قصيرًا بالاسم والجوال والبريد وجهة العمل. يستغرق أقل من دقيقة." },
      { t: "استلم تذكرتك", d: "تظهر تذكرتك فورًا برمز QR، وتحفظها كملف PDF أو كصورة على جوالك." },
      { t: "أبرزها عند البوابة", d: "يمسح فريق الاستقبال الرمز وتدخل مباشرة دون انتظار." },
    ],
    cta: "ابدأ التسجيل المجاني",
  },
  en: {
    eyebrow: "How it works",
    title: "Three steps to your ticket",
    steps: [
      { t: "Register", d: "Fill a short form with your name, mobile, email and company. It takes under a minute." },
      { t: "Get your ticket", d: "Your e-ticket with a QR code appears instantly. Save it as a PDF or an image." },
      { t: "Show it at the gate", d: "Our reception team scans the code and you walk straight in." },
    ],
    cta: "Start free registration",
  },
} as const;

const ICONS = [ClipboardList, QrCode, ScanLine];

export function StepsSection({ locale }: { locale: Locale }) {
  const c = COPY[locale];
  return (
    <section className="relative border-b border-border bg-white py-14 sm:py-20">
      <div className="container-page">
        <div className="mx-auto max-w-2xl text-center">
          <p className="eyebrow justify-center">
            <span className="h-px w-6 bg-gold-400" aria-hidden="true" />
            {c.eyebrow}
            <span className="h-px w-6 bg-gold-400" aria-hidden="true" />
          </p>
          <h2 className="mt-3 text-[1.7rem] text-navy-950 sm:text-[2.2rem]">{c.title}</h2>
        </div>
        <ol className="mt-10 grid gap-4 md:grid-cols-3 md:gap-6">
          {c.steps.map((s, i) => {
            const Icon = ICONS[i];
            return (
              <li
                key={s.t}
                className="lift relative overflow-hidden rounded-2xl border border-border bg-cream-50 p-6"
              >
                <span
                  className="pointer-events-none absolute -top-3 end-4 select-none font-sans text-[5.5rem] font-black leading-none text-navy-900/[0.05]"
                  aria-hidden="true"
                >
                  {i + 1}
                </span>
                <span className="flex h-12 w-12 items-center justify-center rounded-xl bg-navy-900 text-gold-300 shadow-soft">
                  <Icon className="h-5 w-5" aria-hidden="true" />
                </span>
                <h3 className="mt-4 text-[1.1rem] text-navy-950">{s.t}</h3>
                <p className="mt-2 text-[0.88rem] leading-7 text-muted">{s.d}</p>
              </li>
            );
          })}
        </ol>
        <div className="mt-9 flex justify-center">
          <Link
            href={`/${locale}/register`}
            className="inline-flex h-12 items-center justify-center gap-2 rounded-full bg-gold-400 px-7 text-[0.94rem] font-bold text-navy-950 shadow-soft transition-colors hover:bg-gold-300"
          >
            {c.cta}
          </Link>
        </div>
      </div>
    </section>
  );
}
