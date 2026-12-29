import Image from "next/image";
import Link from "next/link";
import { ArrowLeft, CalendarDays, Ticket, MapPin, QrCode, ShieldCheck } from "lucide-react";
import type { Dictionary } from "@/i18n/dictionary";
import type { Locale } from "@/lib/types";
import type { EventSettingsView } from "@/lib/types";
import { localized } from "@/i18n";
import { EVENT_DURATION_DAYS } from "@/config/event";
import { chefCopy } from "@/lib/chef-copy";
import { formatEventDate } from "@/lib/site-content";
import { buttonVariants } from "@/components/ui/button";
import { Countdown } from "@/components/site/countdown";
import { cn } from "@/lib/format";

const COUNTDOWN_LABELS = {
  ar: { days: "يوم", hours: "ساعة", minutes: "دقيقة", seconds: "ثانية", started: "انطلقت الفعالية" },
  en: { days: "Days", hours: "Hours", minutes: "Minutes", seconds: "Seconds", started: "The forum has started" },
} as const;

export function Hero({
  settings,
  locale,
  dict,
}: {
  settings: EventSettingsView;
  locale: Locale;
  dict: Dictionary;
}) {
  const content = settings.content;
  const hero = content.hero;
  const event = content.event;

  return (
    <section className="marafid-hero relative isolate overflow-hidden">
      <Image
        src="/brand/marafid/makkah-pilgrims.webp"
        alt=""
        fill
        priority
        sizes="100vw"
        className="marafid-hero-photo -z-20 object-cover"
      />
      <div className="marafid-hero-shade pointer-events-none absolute inset-0 -z-10" />
      <div className="pointer-events-none absolute inset-0 -z-10 pattern-dark opacity-35" />

      <div className="container-page grid gap-8 py-10 sm:py-14 lg:grid-cols-[minmax(0,1fr)_minmax(18rem,0.62fr)] lg:items-end lg:gap-18 lg:py-24">
        <div className="rise-in min-w-0">
          <p className="inline-flex items-center gap-2 rounded-full border border-gold-300/30 bg-gold-300/10 px-3.5 py-1.5 text-[0.72rem] font-semibold text-gold-200">
            <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
            {dict.home.officialPlatform}
          </p>

          <h1 className="mt-5 text-[clamp(2.05rem,4.8vw,4rem)] leading-[1.15] text-white">
            <span className="block">{locale === "ar" ? "منتدى مكة" : "Makkah"}</span>
            <span className="marafid-hero-title-accent block pb-1">
              {locale === "ar" ? "للإعاشة والتموين الغذائي" : "Catering & Food Supply Forum"}
            </span>
          </h1>

          <p className="mt-5 max-w-xl text-[0.98rem] leading-8 text-white/75 sm:text-[1.04rem]">
            {localized(hero.description, locale)}
          </p>

          <div className="mt-7 flex flex-wrap gap-3">
            <Link
              href={`/${locale}/register`}
              className={cn(
                buttonVariants({ variant: "gold", size: "lg" }),
                "min-h-12 gap-2 rounded-full px-6 text-[0.94rem] shadow-lg",
              )}
            >
              <Ticket className="h-4.5 w-4.5" aria-hidden="true" />
              {localized(hero.primaryCta, locale)}
              <ArrowLeft className="h-4 w-4 flip-icon" aria-hidden="true" />
            </Link>
            <a
              href="#event"
              className="inline-flex h-12 items-center justify-center rounded-full border border-white/35 bg-white/5 px-6 text-[0.92rem] font-semibold text-white backdrop-blur-sm transition-colors hover:bg-white/15"
            >
              {localized(hero.secondaryCta, locale)}
            </a>
            <Link
              href={`/${locale}/chefs/register`}
              className="inline-flex h-12 items-center justify-center gap-2 rounded-full border border-gold-300/55 bg-gold-300/10 px-6 text-[0.92rem] font-semibold text-gold-100 backdrop-blur-sm transition-colors hover:bg-gold-300/20"
            >
              <Ticket className="h-4.5 w-4.5" aria-hidden="true" />
              {chefCopy[locale].nav}
            </Link>
          </div>

          <div className="mt-7 flex flex-wrap items-center gap-x-5 gap-y-2 text-[0.76rem] font-medium text-white/70">
            <span className="inline-flex items-center gap-1.5">
              <QrCode className="h-3.5 w-3.5 text-gold-300" aria-hidden="true" />
              {dict.home.instantTicket}
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" aria-hidden="true" />
              {dict.home.freeAttendance}
            </span>
          </div>

        </div>

        <div className="rise-in rise-in-delay-1 w-full max-w-[27rem] lg:justify-self-end">
          <div className="rounded-[1.5rem] border border-white/25 bg-navy-950/75 p-4 shadow-card backdrop-blur-sm sm:p-5">
            <p className="text-sm font-bold text-gold-200">{dict.nav.event}</p>
            <div className="mt-3 sm:mt-4">
              <Countdown
                targetIso={new Date(settings.eventDate).toISOString()}
                labels={COUNTDOWN_LABELS[locale]}
              />
            </div>

            <dl className="mt-3 grid gap-2.5 sm:mt-4">
              <div className="flex items-center gap-3 rounded-xl border border-white/10 bg-white/[0.06] p-3">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-gold-400/15 text-gold-300">
                  <CalendarDays className="h-4.5 w-4.5" aria-hidden="true" />
                </span>
                <div className="min-w-0">
                  <dt className="text-[0.68rem] text-white/55">{dict.home.eventDateLabel}</dt>
                  <dd className="text-[0.92rem] font-bold text-white">
                    {formatEventDate(locale, settings.eventDate)}
                  </dd>
                  <dd className="text-[0.72rem] text-white/80">
                    {EVENT_DURATION_DAYS} {locale === "ar" ? "أيام" : "days"}
                  </dd>
                </div>
              </div>
              <div className="flex items-center gap-3 rounded-xl border border-white/10 bg-white/[0.06] p-3">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-gold-400/15 text-gold-300">
                  <MapPin className="h-4.5 w-4.5" aria-hidden="true" />
                </span>
                <div className="min-w-0">
                  <dt className="text-[0.68rem] text-white/55">{dict.home.venueLabel}</dt>
                  <dd className="text-[0.92rem] font-bold text-white">
                    {localized(event.venueName, locale)}
                  </dd>
                  <dd className="text-[0.75rem] leading-5 text-white/80">
                    {localized(event.venueAddress, locale)}
                  </dd>
                </div>
              </div>
            </dl>
          </div>
        </div>
      </div>
      <div className="h-1 w-full bg-gradient-to-r from-gold-500 via-gold-300 to-gold-500" aria-hidden="true" />
    </section>
  );
}
