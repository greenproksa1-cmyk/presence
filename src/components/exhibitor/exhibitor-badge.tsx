import Image from "next/image";
import type { Locale } from "@/lib/types";
import { exhibitorCopy } from "@/lib/exhibitor-copy";
import { cn } from "@/lib/format";
import { FitBlock } from "@/components/exhibitor/fit-block";

/**
 * Print geometry of one exhibitor badge, in millimetres.
 *
 * 90 × 130 mm is the standard hanging-badge size, and it is also the 9:13
 * portrait the forum identity uses for its own cards (exhibitor, visitor, VIP),
 * so a printed badge lines up with the rest of the identity.
 */
export const EXHIBITOR_CARD_MM = { width: 90, height: 130 } as const;

/** Forum identity palette, from the Marafid identity guide. */
const IDENTITY = {
  green: "#1F997D",
  greenDeep: "#017C64",
  maroon: "#631429",
  maroonLight: "#B23D5B",
  mint: "#8FD1C0",
} as const;

/** The identity's 8-point star, with its square cut-out. */
const STAR_PATH =
  "M0,-43.8 L12.8,-31 L31,-31 L31,-12.8 L43.8,0 L31,12.8 L31,31 L12.8,31 L0,43.8 " +
  "L-12.8,31 L-31,31 L-31,12.8 L-43.8,0 L-31,-12.8 L-31,-31 L-12.8,-31 Z " +
  "M-13,-13 h26 v26 h-26 Z";

/** The identity's chevron. */
const CHEVRON_PATH = "M4,52 L50,12 L96,52";

export interface ExhibitorBadgeView {
  id: string;
  name: string;
  company: string;
  position: string;
}

/**
 * Name size, in mm, stepped down as the name gets longer so a badge always
 * keeps the same shape: the name is read from a few metres away, so it starts
 * as large as the card allows.
 */
function nameSizeMm(name: string) {
  const length = name.trim().length;
  if (length > 40) return "8.4mm";
  if (length > 34) return "9.2mm";
  if (length > 26) return "10mm";
  return "11mm";
}

/**
 * The exhibitor badge, drawn at its real print size.
 *
 * It follows the forum identity: green header with the official lockup, a
 * maroon field carrying the identity's star-and-chevron edge pattern, an
 * eyebrow over a large white name, the company in mint under a hairline, the
 * position in an outlined box, and a green footer with the role. The layout
 * stays RTL for both locales, the way the identity's own cards are set; only
 * the labels switch.
 */
export function ExhibitorBadge({
  exhibitor,
  locale,
  id,
  className,
}: {
  exhibitor: ExhibitorBadgeView;
  locale: Locale;
  id?: string;
  className?: string;
}) {
  const copy = exhibitorCopy[locale];
  const uid = (id ?? "badge").replace(/[^a-zA-Z0-9_-]/g, "");
  const starId = `exh-star-${uid}`;
  const chevronId = `exh-chev-${uid}`;
  const year = locale === "ar" ? "٢٠٢٧" : "2027";

  return (
    <article
      id={id}
      dir="rtl"
      className={cn("relative flex flex-col overflow-hidden", className)}
      style={{
        width: `${EXHIBITOR_CARD_MM.width}mm`,
        height: `${EXHIBITOR_CARD_MM.height}mm`,
        borderRadius: "4.5mm",
        backgroundColor: IDENTITY.maroon,
        color: "#ffffff",
        fontFamily: '"Noto Naskh Arabic", var(--font-arabic), serif',
      }}
      aria-label={`${copy.badgeTitle} — ${exhibitor.name}`}
    >
      {/* header band */}
      <div
        className="relative"
        style={{
          flex: "0 0 23mm",
          height: "23mm",
          backgroundColor: IDENTITY.greenDeep,
        }}
      >
        <span
          className="absolute left-1/2 rounded-full bg-white"
          style={{
            top: "4mm",
            transform: "translateX(-50%)",
            width: "14mm",
            height: "2.4mm",
          }}
          aria-hidden="true"
        />
        <Image
          src="/brand/marafid/logo-light.svg"
          alt=""
          width={654}
          height={159}
          unoptimized
          className="absolute left-1/2"
          style={{
            bottom: "3.2mm",
            transform: "translateX(-50%)",
            width: "63mm",
            height: "auto",
          }}
        />
        <span
          className="absolute inset-x-0 bottom-0"
          style={{ height: "0.8mm", backgroundColor: IDENTITY.mint }}
          aria-hidden="true"
        />
      </div>

      {/* body */}
      <div className="relative" style={{ flex: "1 1 auto", overflow: "hidden" }}>
        <svg
          className="absolute inset-y-0 left-0"
          width="13mm"
          height="100%"
          viewBox="0 0 100 660"
          preserveAspectRatio="none"
          aria-hidden="true"
        >
          <defs>
            <path
              id={starId}
              fillRule="evenodd"
              transform="translate(50,50) scale(0.9)"
              d={STAR_PATH}
            />
            <path
              id={chevronId}
              d={CHEVRON_PATH}
              fill="none"
              stroke={IDENTITY.mint}
              strokeWidth="12"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </defs>
          <g fill={IDENTITY.maroonLight}>
            <use href={`#${starId}`} transform="translate(0,6)" />
            <use href={`#${chevronId}`} transform="translate(0,110)" />
            <use href={`#${starId}`} transform="translate(0,186)" />
            <use href={`#${chevronId}`} transform="translate(0,290)" />
            <use href={`#${starId}`} transform="translate(0,366)" />
            <use href={`#${chevronId}`} transform="translate(0,470)" />
            <use href={`#${starId}`} transform="translate(0,546)" />
          </g>
        </svg>
        <span
          className="absolute inset-y-0 w-px"
          style={{ left: "13mm", backgroundColor: "rgba(143,209,192,.35)" }}
          aria-hidden="true"
        />

        <FitBlock
          className="absolute text-right"
          style={{ top: "7mm", right: "6mm", left: "18mm", bottom: 0 }}
        >
          <div className="flex h-full flex-col">
            <div className="flex items-center" style={{ gap: "2.6mm" }}>
              <span
                style={{
                  width: "8mm",
                  height: "1mm",
                  borderRadius: "0.5mm",
                  backgroundColor: IDENTITY.green,
                }}
                aria-hidden="true"
              />
              <span
                className="font-bold"
                style={{
                  fontSize: "2.8mm",
                  lineHeight: 1,
                  letterSpacing: "0.5mm",
                  color: IDENTITY.mint,
                }}
              >
                {copy.badgeTitle}
              </span>
            </div>

            <p
              className="break-words font-bold"
              style={{
                marginTop: "3.6mm",
                fontSize: nameSizeMm(exhibitor.name),
                lineHeight: 1.08,
                textWrap: "balance",
              }}
            >
              {exhibitor.name}
            </p>
            <p
              className="break-words"
              style={{
                marginTop: "3.2mm",
                fontSize: "5.2mm",
                lineHeight: 1.3,
                color: IDENTITY.mint,
                textWrap: "balance",
              }}
            >
              {exhibitor.company}
            </p>
            <span
              style={{
                marginTop: "5mm",
                height: "0.3mm",
                backgroundColor: "rgba(255,255,255,.22)",
              }}
              aria-hidden="true"
            />

            <span className="flex-1" aria-hidden="true" />

            <div
              className="flex flex-col self-start"
              style={{
                gap: "1.4mm",
                marginBottom: "8mm",
                border: "0.35mm solid rgba(143,209,192,.75)",
                borderRadius: "2.6mm",
                padding: "3mm 4.6mm 2.6mm",
              }}
            >
              <span
                className="font-bold"
                style={{
                  fontSize: "2.9mm",
                  lineHeight: 1,
                  letterSpacing: "0.35mm",
                  color: IDENTITY.mint,
                }}
              >
                {copy.positionLabel}
              </span>
              <span
                className="break-words font-bold"
                style={{ fontSize: "6mm", lineHeight: 1.12 }}
              >
                {exhibitor.position}
              </span>
            </div>
          </div>
        </FitBlock>
      </div>

      {/* footer band */}
      <div
        className="flex items-center justify-between"
        style={{
          flex: "0 0 11mm",
          height: "11mm",
          backgroundColor: IDENTITY.greenDeep,
          padding: "0 6mm",
        }}
      >
        <div className="flex items-baseline" style={{ gap: "3mm" }}>
          <span className="font-bold" style={{ fontSize: "6.2mm", lineHeight: 1 }}>
            {copy.roleLabel}
          </span>
          {copy.roleLabelEn ? (
            <span
              className="uppercase"
              style={{ fontSize: "2.8mm", letterSpacing: "0.6mm", color: "rgba(255,255,255,.8)" }}
            >
              {copy.roleLabelEn}
            </span>
          ) : null}
        </div>
        <span style={{ fontSize: "3.2mm", letterSpacing: "0.4mm", color: IDENTITY.mint }}>
          {year}
        </span>
      </div>
    </article>
  );
}
