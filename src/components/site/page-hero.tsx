import Image from "next/image";
import Link from "next/link";
import { ChevronLeft } from "lucide-react";
import { cn } from "@/lib/format";

export function PageHero({
  eyebrow,
  title,
  description,
  homeLabel,
  homeHref = "/",
  currentLabel,
  children,
  compact = false,
}: {
  eyebrow?: string;
  title: string;
  description?: string;
  homeLabel: string;
  homeHref?: string;
  currentLabel: string;
  children?: React.ReactNode;
  compact?: boolean;
}) {
  return (
    <section className="marafid-hero relative isolate overflow-hidden">
      <Image src="/brand/marafid/makkah-pilgrims.webp" alt="" fill sizes="100vw" className="marafid-hero-photo -z-20 object-cover" />
      <div className="marafid-hero-shade pointer-events-none absolute inset-0 -z-10" />
      <div className="pointer-events-none absolute inset-0 -z-10 pattern-dark opacity-30" />
      <div
        className={cn(
          "container-page relative",
          compact ? "py-8 sm:py-10" : "py-12 sm:py-16",
        )}
      >
        <nav aria-label="Breadcrumb" className="mb-5 flex items-center gap-1.5 text-[0.74rem] text-white/85">
          <Link href={homeHref} className="transition-colors hover:text-white">
            {homeLabel}
          </Link>
          <ChevronLeft className="h-3 w-3 flip-icon text-white/40" aria-hidden="true" />
          <span className="font-medium text-gold-200">{currentLabel}</span>
        </nav>

        <div className="max-w-3xl">
          {eyebrow ? (
            <p className="eyebrow mb-3 !text-gold-300">
              <span className="h-px w-6 bg-gold-400" aria-hidden="true" />
              {eyebrow}
            </p>
          ) : null}
          <h1 className="text-[1.9rem] leading-[1.35] text-white sm:text-[2.5rem]">
            {title}
          </h1>
          {description ? (
            <p className="mt-4 max-w-2xl text-[0.95rem] leading-8 text-white/90">{description}</p>
          ) : null}
          {children}
        </div>
      </div>
      <div
        className="h-1 w-full bg-gradient-to-r from-gold-500 via-gold-300 to-transparent"
        aria-hidden="true"
      />
    </section>
  );
}
