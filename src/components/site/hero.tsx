import Image from "next/image";
import Link from "next/link";
import { ArrowLeft, CalendarDays, MapPin, QrCode, ShieldCheck, Ticket } from "lucide-react";
import type { Dictionary } from "@/i18n/dictionary";
import type { Locale } from "@/lib/types";
import type { EventSettingsView } from "@/lib/types";
import { localized } from "@/i18n";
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
    <section className="relative isolate overflow-hidden bg-navy-950 text-white">
      <Image
        src={settings.heroImageUrl}
        alt=""
        fill
        priority
        sizes="100vw"
        className="-z-20 object-cover opacity-40"
      />
      <div className="absolute inset-0 -z-10 bg-gradient-to-b from-navy-950/80 via-navy-950/85 to-navy-950" />
      <div className="absolute inset-0 -z-10 bg-gradient-to-l from-navy-950/20 via-transparent to-navy-950/70 lg:to-navy-950/50" />
      <div className="pointer-events-none absolute inset-0 -z-10 pattern-dark opacity-60" />
      <div className="pointer-events-none absolute -top-40 start-[-12%] -z-10 h-[34rem] w-[34rem] rounded-full bg-gold-500/10 blur-3xl" />

      <div className="container-page grid gap-9 py-10 sm:py-14 lg:grid-cols-[1.1fr_0.9fr] lg:items-center lg:gap-14 lg:py-20">
        <div className="rise-in order-2 lg:order-1">
          <p className="inline-flex items-center gap-2 rounded-full border border-gold-300/30 bg-gold-300/10 px-3.5 py-1.5 text-[0.72rem] font-semibold text-gold-200">
            <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
            {dict.home.officialPlatform}
          </p>

          <h1 className="mt-5 text-[2.15rem] leading-[1.3] text-white sm:text-[2.9rem] lg:text-[3.4rem]">
            <span>{localized(hero.titleBefore, locale)}</span>{" "}
            <span className="bg-gradient-to-l from-gold-200 via-gold-300 to-gold-500 bg-clip-text text-transparent">
              {localized(hero.titleHighlight, locale)}
            </span>{" "}
            <span>{localized(hero.titleAfter, locale)}</span>
          </h1>

          <p className="mt-5 max-w-xl text-[0.98rem] leading-8 text-white/75 sm:text-[1.04rem]">
            {localized(hero.description, locale)}
          </p>

          <div className="mt-7 flex flex-wrap gap-3">
            <Link
              href="/register"
              className={cn(
                buttonVariants({ variant: "gold", size: "lg" }),
                "h-13 min-h-12 gap-2 px-7 text-[0.96rem] shadow-[0_12px_32px_-10px_rgba(229,173,75,0.65)]",
              )}
            >
              <Ticket className="h-4.5 w-4.5" aria-hidden="true" />
              {localized(hero.primaryCta, locale)}
              <ArrowLeft className="h-4 w-4 flip-icon" aria-hidden="true" />
            </Link>
            <a
              href="#event"
              className="inline-flex h-12 items-center justify-center rounded-xl border border-white/25 bg-white/5 px-6 text-[0.92rem] font-semibold text-white backdrop-blur-sm transition-colors hover:bg-white/15"
            >
              {localized(hero.secondaryCta, locale)}
            </a>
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

          <div className="mt-8 lg:hidden">
            <div className="mt-0">
              <Countdown
                targetIso={new Date(settings.eventDate).toISOString()}
                labels={COUNTDOWN_LABELS[locale]}
              />
            </div>

            <dl className="mt-3 grid gap-2.5">
              <div className="flex items-center gap-3 rounded-xl border border-white/10 bg-white/[0.06] p-3">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-gold-400/15 text-gold-300">
                  <CalendarDays className="h-4.5 w-4.5" aria-hidden="true" />
                </span>
                <div className="min-w-0">
                  <dt className="text-[0.68rem] text-white/55">{dict.home.eventDateLabel}</dt>
                  <dd className="text-[0.92rem] font-bold text-white">
                    {formatEventDate(locale, settings.eventDate)}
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
                  <dd className="truncate text-[0.7rem] text-white/55">
                    {localized(event.venueAddress, locale)}
                  </dd>
                </div>
              </div>
            </dl>
          </div>
        </div>

        <div className="rise-in rise-in-delay-1 order-1 mx-auto w-full max-w-[30rem] lg:order-2 lg:max-w-none">
          <div className="relative rounded-[1.75rem] border border-white/15 bg-white/[0.07] p-3 shadow-[0_30px_80px_-30px_rgba(0,0,0,0.7)] backdrop-blur-md sm:p-4">
            <div className="flex items-center justify-center rounded-2xl bg-white px-6 py-4 sm:py-7">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/brand/logo-full.png"
                alt={content.brand.name[locale]}
                width={1400}
                height={882}
                className="h-24 w-auto sm:h-44"
              />
            </div>

            <div className="hidden lg:block">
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
                  <dd className="truncate text-[0.7rem] text-white/55">
                    {localized(event.venueAddress, locale)}
                  </dd>
                </div>
              </div>
            </dl>
            </div>
          </div>
        </div>
      </div>
      <div className="h-1 w-full bg-gradient-to-r from-gold-500 via-gold-300 to-gold-500" aria-hidden="true" />
    </section>
  );
}
