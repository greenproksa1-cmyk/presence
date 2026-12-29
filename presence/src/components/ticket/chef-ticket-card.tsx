import Image from "next/image";
import { CalendarDays, Ticket, Clock, MapPin, QrCode, ShieldCheck } from "lucide-react";
import type { EventSettingsView, Locale } from "@/lib/types";
import type { ChefCardView } from "@/lib/chef";
import { chefCopy, chefSpecialtyLabels } from "@/lib/chef-copy";
import { localized } from "@/i18n";
import { formatEventDate } from "@/lib/site-content";
import { event } from "@/config/event";
import { formatDateTime } from "@/lib/format";
import { Badge } from "@/components/ui/card";
import { cn } from "@/lib/format";

/**
 * Chef card for the Saudi Menu Workshop.
 *
 * Same visual language as the visitor ticket (`ticket-card.tsx`) but its own
 * component: different fields (specialty, employer, origin), its own number
 * and its own QR target. The visitor card is left untouched on purpose.
 */
export function ChefTicketCard({
  view,
  settings,
  locale,
  qrDataUrl,
  id,
  className,
  children,
}: {
  view: ChefCardView;
  settings: EventSettingsView;
  locale: Locale;
  qrDataUrl: string;
  id?: string;
  className?: string;
  children?: React.ReactNode;
}) {
  const copy = chefCopy[locale];
  const content = settings.content;
  const cancelled = view.status === "CANCELLED";
  const specialty = chefSpecialtyLabels[locale][view.specialty] ?? view.specialty;

  return (
    <article
      id={id}
      className={cn(
        "print-area relative overflow-hidden rounded-[1.4rem] border border-border bg-white shadow-card",
        className,
      )}
      aria-label={`${copy.cardTitle} — ${view.chefNumber}`}
    >
      <div className="relative overflow-hidden bg-navy-900 px-6 py-5 text-white sm:px-8">
        <div className="pointer-events-none absolute inset-0 pattern-dark opacity-60" />
        <div className="relative flex flex-wrap items-start justify-between gap-4">
          <div className="flex min-w-0 flex-col items-start gap-3">
            <span className="inline-flex w-36 max-w-full items-center">
              <Image
                src="/brand/marafid/logo-light.svg"
                alt=""
                width={654}
                height={159}
                unoptimized
                className="h-auto w-full"
              />
            </span>
            <div>
              <p className="text-[0.6rem] font-semibold uppercase tracking-[0.16em] text-gold-300">
                {copy.cardSubtitle}
              </p>
              <h2 className="mt-1 text-[0.98rem] font-bold leading-5 text-white">
                {content.brand.name[locale]}
              </h2>
            </div>
          </div>
          <Badge
            tone={cancelled ? "danger" : "gold"}
            className="border-transparent bg-white/10 text-white backdrop-blur"
          >
            <Ticket className="h-3 w-3" aria-hidden="true" />
            {cancelled ? copy.cancelled : copy.cardBadge}
          </Badge>
        </div>
      </div>

      <div className="h-1 bg-gradient-to-r from-gold-500 via-gold-300 to-gold-500" aria-hidden="true" />

      <div className="relative grid gap-6 p-6 sm:grid-cols-[minmax(0,1fr)_11rem] sm:p-8">
        <div className="min-w-0">
          <div>
            <p className="text-[0.65rem] font-medium tracking-wide text-muted-soft">
              {copy.cardTitle}
            </p>
            <p className="mt-1 break-words text-[1.35rem] font-bold leading-snug text-navy-950">
              {view.fullName}
            </p>
            <p className="mt-1 text-[0.8rem] text-muted">
              {specialty}
              {view.company ? ` · ${view.company}` : ""}
            </p>
            {view.origin ? (
              <p className="mt-1 text-[0.72rem] text-muted-soft">
                {copy.originLabel}: {view.origin}
              </p>
            ) : null}
          </div>

          <dl className="mt-6 grid gap-4 sm:grid-cols-2">
            <div>
              <dt className="text-[0.63rem] font-medium tracking-wide text-muted-soft">
                {copy.chefNumber}
              </dt>
              <dd
                dir="ltr"
                className="mt-1 inline-block rounded-md bg-cream-200 px-2 py-1 font-mono text-[0.82rem] font-bold tracking-wide text-navy-900"
              >
                {view.chefNumber}
              </dd>
            </div>
            <div>
              <dt className="text-[0.63rem] font-medium tracking-wide text-muted-soft">
                {copy.status}
              </dt>
              <dd className="mt-1.5">
                <Badge tone={cancelled ? "danger" : "success"}>
                  {cancelled ? copy.cancelled : copy.confirmed}
                </Badge>
              </dd>
            </div>
            <div>
              <dt className="text-[0.63rem] font-medium tracking-wide text-muted-soft">
                {copy.phoneLabel}
              </dt>
              <dd dir="ltr" className="mt-1 text-start text-[0.85rem] font-semibold text-navy-900 rtl:text-right">
                {view.phone}
              </dd>
            </div>
            <div>
              <dt className="text-[0.63rem] font-medium tracking-wide text-muted-soft">
                {copy.emailLabel}
              </dt>
              <dd dir="ltr" className="mt-1 break-all text-[0.78rem] font-medium text-navy-900 rtl:text-right">
                {view.email}
              </dd>
            </div>
            <div className="sm:col-span-2">
              <dt className="flex items-center gap-1.5 text-[0.63rem] font-medium tracking-wide text-muted-soft">
                <CalendarDays className="h-3 w-3" aria-hidden="true" />
                {copy.date}
              </dt>
              <dd className="mt-1 text-[0.82rem] font-semibold leading-6 text-navy-900">
                {formatEventDate(locale, settings.eventDate)}
              </dd>
            </div>
            <div className="sm:col-span-2">
              <dt className="flex items-center gap-1.5 text-[0.63rem] font-medium tracking-wide text-muted-soft">
                <Clock className="h-3 w-3" aria-hidden="true" />
                {copy.hours}
              </dt>
              <dd className="mt-1 text-[0.82rem] font-semibold leading-6 text-navy-900">
                {locale === "ar" ? event.visitHoursAr : event.visitHoursEn}
              </dd>
            </div>
            <div className="sm:col-span-2">
              <dt className="flex items-center gap-1.5 text-[0.63rem] font-medium tracking-wide text-muted-soft">
                <MapPin className="h-3 w-3" aria-hidden="true" />
                {copy.venue}
              </dt>
              <dd className="mt-1 text-[0.82rem] font-semibold leading-6 text-navy-900">
                {localized(content.event.venueName, locale)}
                <span className="mt-0.5 block text-[0.72rem] font-normal text-muted">
                  {localized(content.event.venueAddress, locale)}
                </span>
              </dd>
            </div>
          </dl>
        </div>

        <div className="flex flex-col items-center justify-center">
          <div
            className={cn(
              "relative rounded-2xl border border-border bg-white p-3 shadow-sm",
              cancelled && "opacity-40 grayscale",
            )}
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={qrDataUrl}
              alt={`QR ${view.chefNumber}`}
              width={168}
              height={168}
              className="h-[10.5rem] w-[10.5rem]"
            />
            {cancelled ? (
              <span className="absolute inset-0 flex items-center justify-center rounded-2xl bg-white/70 text-[0.8rem] font-bold text-red-700">
                {copy.cancelled}
              </span>
            ) : null}
          </div>
          <p className="mt-2.5 inline-flex items-center gap-1 text-center text-[0.63rem] leading-5 text-muted-soft">
            <QrCode className="h-3 w-3" aria-hidden="true" />
            {copy.scanHint}
          </p>
        </div>
      </div>

      <div className="relative border-t border-dashed border-border-strong px-6 py-4 sm:px-8">
        <span className="absolute -start-2.5 -top-2.5 h-5 w-5 rounded-full border border-border bg-cream-100" aria-hidden="true" />
        <span className="absolute -end-2.5 -top-2.5 h-5 w-5 rounded-full border border-border bg-cream-100" aria-hidden="true" />
        <div className="flex flex-wrap items-center justify-between gap-2 text-[0.66rem] text-muted-soft">
          <p className="inline-flex items-center gap-1.5">
            <ShieldCheck className="h-3.5 w-3.5 text-gold-600" aria-hidden="true" />
            {copy.cardNote}
          </p>
          <p>
            {copy.issuedAt}: {formatDateTime(locale, view.issuedAt)}
          </p>
        </div>
      </div>

      {children}
    </article>
  );
}
