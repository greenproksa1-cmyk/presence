import type { Metadata } from "next";
import Link from "next/link";
import QRCode from "qrcode";
import { ArrowLeft, Ticket } from "lucide-react";
import { getLocale } from "@/i18n/server";
import { getEventSettings } from "@/lib/site-content";
import { chefCardUrl, getChefByRawToken } from "@/lib/chef";
import { chefCopy } from "@/lib/chef-copy";
import { isWellFormedTicketToken } from "@/lib/crypto";
import { ChefTicketCard } from "@/components/ticket/chef-ticket-card";
import { TicketActions } from "@/components/ticket/ticket-actions";
import { Button } from "@/components/ui/button";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "بطاقة الطاهي | Chef card",
  robots: { index: false, follow: false, nocache: true },
};

export default async function ChefTicketPage({
  params,
}: {
  params: Promise<{ token: string }>;
}) {
  const { token } = await params;
  const locale = await getLocale();
  const copy = chefCopy[locale];
  const settings = await getEventSettings();

  let chef: Awaited<ReturnType<typeof getChefByRawToken>> = null;
  if (isWellFormedTicketToken(token)) {
    chef = await getChefByRawToken(token).catch((error: unknown) => {
      console.error("[chef-card] lookup failed", error);
      return null;
    });
  }

  if (!chef) {
    return (
      <section className="container-page flex min-h-[70vh] items-center justify-center py-12">
        <div className="w-full max-w-md rounded-2xl border border-border bg-white p-8 text-center shadow-card">
          <span className="mx-auto mb-4 inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-cream-200 text-navy-800">
            <Ticket className="h-6 w-6" aria-hidden="true" />
          </span>
          <h1 className="text-xl font-bold text-navy-950">{copy.notFoundTitle}</h1>
          <p className="mt-2 text-sm leading-7 text-muted">{copy.notFoundBody}</p>
          <Button asChild variant="outline" className="mt-5">
            <Link href={`/${locale}`}>
              <ArrowLeft className="h-4 w-4 rtl:rotate-180" aria-hidden="true" />
              {copy.backToForum}
            </Link>
          </Button>
        </div>
      </section>
    );
  }

  const shareUrl = chefCardUrl(token, locale);
  const qrDataUrl = await QRCode.toDataURL(shareUrl, {
    margin: 1,
    width: 336,
    errorCorrectionLevel: "M",
    color: { dark: "#16224a", light: "#ffffff" },
  });

  const cancelled = chef.status === "CANCELLED";

  return (
    <section className="container-page space-y-5 py-8 sm:py-12">
      <header className="mx-auto max-w-2xl text-center">
        <p className="text-[0.7rem] font-semibold uppercase tracking-[0.18em] text-gold-700">
          {copy.eyebrow}
        </p>
        <h1 className="mt-2 text-2xl font-bold text-navy-950 sm:text-3xl">
          {cancelled ? copy.cancelled : copy.cardTitle}
        </h1>
        <p className="mt-2 text-sm leading-7 text-muted">{copy.cardNote}</p>
      </header>

      <div className="mx-auto max-w-2xl space-y-4">
        <ChefTicketCard
          view={chef}
          settings={settings}
          locale={locale}
          qrDataUrl={qrDataUrl}
          id="chef-card"
        />

        {!cancelled ? (
          <TicketActions
            cardId="chef-card"
            registrationNumber={chef.chefNumber}
            shareUrl={shareUrl}
            shareMessage={`${copy.shareMessage} — ${chef.chefNumber}`}
            labels={{
              copyNumber: copy.copyNumber,
              copied: copy.copied,
              print: copy.print,
              downloadPdf: copy.downloadPdf,
              generatingPdf: copy.generatingPdf,
              pdfError: copy.pdfError,
              shareWhatsApp: copy.shareWhatsApp,
              pdfFileName: copy.pdfFileName,
              downloadImage: copy.downloadImage,
              imageFileName: copy.imageFileName,
            }}
          />
        ) : null}

        <p className="text-center text-[0.72rem] text-muted-soft">{copy.saveHint}</p>

        <div className="text-center">
          <Button asChild variant="ghost" size="sm">
            <Link href={`/${locale}`}>
              <ArrowLeft className="h-4 w-4 rtl:rotate-180" aria-hidden="true" />
              {copy.backToForum}
            </Link>
          </Button>
        </div>
      </div>
    </section>
  );
}
