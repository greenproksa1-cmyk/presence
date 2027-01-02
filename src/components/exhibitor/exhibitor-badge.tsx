import Image from "next/image";
import type { EventSettingsView, Locale } from "@/lib/types";
import { exhibitorCopy } from "@/lib/exhibitor-copy";
import { formatEventDate } from "@/lib/site-content";
import { cn } from "@/lib/format";

export interface ExhibitorBadgeView {
  id: string;
  name: string;
  company: string;
  boothNumber: string;
}

/**
 * A single exhibitor badge, drawn at its real print size (90 × 130 mm).
 *
 * The element is rendered by the browser and rasterised for the PDF, so the
 * size here is the size on paper: one badge is one 9×13 cm page.
 */
export function ExhibitorBadge({
  exhibitor,
  settings,
  locale,
  id,
  className,
}: {
  exhibitor: ExhibitorBadgeView;
  settings: EventSettingsView;
  locale: Locale;
  id?: string;
  className?: string;
}) {
  const copy = exhibitorCopy[locale];
  const content = settings.content;
  const eventDate = formatEventDate(locale, settings.eventDate);
  const venue = content.event.venueName[locale];
  const brandName = content.brand.name[locale];

  return (
    <article
      id={id}
      dir={locale === "ar" ? "rtl" : "ltr"}
      className={cn(
        "relative flex flex-col overflow-hidden rounded-[6mm] border border-border bg-white",
        className,
      )}
      style={{ width: "90mm", height: "130mm" }}
      aria-label={`${copy.badgeTitle} — ${exhibitor.name}`}
    >
      <div className="relative bg-navy-900 px-[6mm] pb-[4mm] pt-[5mm] text-white">
        <div className="pointer-events-none absolute inset-0 pattern-dark opacity-60" aria-hidden="true" />
        <div className="relative flex items-start justify-between gap-[3mm]">
          <span className="inline-flex w-[26mm] max-w-full items-center">
            <Image
              src="/brand/marafid/logo-light.svg"
              alt=""
              width={654}
              height={159}
              unoptimized
              className="h-auto w-full"
            />
          </span>
          <span className="mt-[1mm] inline-flex shrink-0 items-center rounded-full border border-gold-300/40 bg-white/10 px-[3mm] py-[1mm] text-[0.5rem] font-semibold uppercase tracking-[0.16em] text-gold-200">
            {copy.badgeTitle}
          </span>
        </div>
        <p className="relative mt-[3mm] text-[0.62rem] font-semibold leading-[1.5] text-white/85">
          {brandName}
        </p>
      </div>

      <div className="h-[1.2mm] bg-gradient-to-r from-gold-500 via-gold-300 to-gold-500" aria-hidden="true" />

      <div className="flex flex-1 flex-col px-[6mm] pt-[5mm]">
        <p className="text-[0.5rem] font-semibold uppercase tracking-[0.18em] text-gold-700">
          {content.brand.shortName[locale]}
        </p>
        <h2 className="mt-[2mm] break-words text-[1.15rem] font-bold leading-[1.35] text-navy-950">
          {exhibitor.name}
        </h2>
        <p className="mt-[1.5mm] break-words text-[0.72rem] font-medium leading-[1.5] text-muted">
          {exhibitor.company}
        </p>

        <div className="mt-auto rounded-[3mm] border border-gold-300 bg-cream-50 px-[4mm] py-[3mm] text-center">
          <p className="text-[0.5rem] font-semibold uppercase tracking-[0.16em] text-muted-soft">
            {copy.boothLabel}
          </p>
          <p
            dir="ltr"
            className="mt-[0.5mm] font-mono text-[1.75rem] font-bold leading-none tracking-wide text-navy-900"
          >
            {exhibitor.boothNumber}
          </p>
        </div>
      </div>

      <div className="mt-[4mm] border-t border-border px-[6mm] py-[3mm]">
        <p className="text-[0.52rem] font-medium leading-[1.6] text-muted-soft">
          {venue} · {eventDate}
        </p>
      </div>
    </article>
  );
}
