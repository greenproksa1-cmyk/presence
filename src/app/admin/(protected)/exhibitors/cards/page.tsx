import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { getLocale } from "@/i18n/server";
import { requireAdmin } from "@/lib/session";
import { prisma } from "@/lib/db";
import { exhibitorCopy } from "@/lib/exhibitor-copy";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { ExhibitorBadge } from "@/components/exhibitor/exhibitor-badge";
import { ExhibitorCardActions } from "@/components/exhibitor/exhibitor-card-actions";

export const dynamic = "force-dynamic";

/**
 * Print sheet for exhibitor badges.
 *
 * `?id=<uuid>` prints one badge; without it every exhibitor gets one page.
 * The page size is set to the badge itself (90 × 130 mm), so "print" produces
 * badges at their real size with no scaling by the operator.
 */
const PRINT_CSS = `
@media print {
  @page { size: 90mm 130mm; margin: 0; }
  html, body { background: #fff !important; }
  body * { visibility: hidden !important; }
  .exhibitor-print-area, .exhibitor-print-area * { visibility: visible !important; }
  .exhibitor-print-area {
    position: absolute;
    inset: 0;
    margin: 0 !important;
    padding: 0 !important;
    display: block !important;
    gap: 0 !important;
  }
  .exhibitor-print-sheet {
    margin: 0 !important;
    padding: 0 !important;
    break-after: page;
    page-break-after: always;
    break-inside: avoid;
  }
  .exhibitor-print-sheet:last-child {
    break-after: auto;
    page-break-after: auto;
  }
  .exhibitor-print-sheet > article {
    border: none !important;
    border-radius: 0 !important;
    box-shadow: none !important;
  }
  * {
    -webkit-print-color-adjust: exact;
    print-color-adjust: exact;
  }
}
`;

export default async function ExhibitorCardsPage({
  searchParams,
}: {
  searchParams: Promise<{ id?: string }>;
}) {
  await requireAdmin();
  const locale = await getLocale();
  const copy = exhibitorCopy[locale];
  const params = await searchParams;
  const singleId = (params.id ?? "").trim();

  let rows: Awaited<ReturnType<typeof prisma.exhibitor.findMany>> = [];
  let loadFailed = false;
  try {
    rows = await prisma.exhibitor.findMany({
      where: singleId ? { id: singleId } : {},
      orderBy: [{ position: "asc" }, { createdAt: "asc" }],
      take: 300,
    });
  } catch (error) {
    loadFailed = true;
    console.error("[admin/exhibitors/cards] query failed", error);
  }

  const cardIds = rows.map((row) => `exhibitor-badge-${row.id}`);
  const fileName = singleId
    ? `${copy.singleFileName}-${rows[0]?.position ?? "card"}`
    : copy.allFileName;

  return (
    <div className="container-page space-y-5 py-6 sm:py-8">
      <style dangerouslySetInnerHTML={{ __html: PRINT_CSS }} />
      {/* The identity sets its Arabic in Noto Naskh Arabic; loaded for the
          badges only, so the printed cards match the forum identity. */}
      <link rel="preconnect" href="https://fonts.googleapis.com" />
      <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
      <link
        rel="stylesheet"
        href="https://fonts.googleapis.com/css2?family=Noto+Naskh+Arabic:wght@400;700&display=swap"
      />

      <header className="no-print flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-navy-950">{copy.printAll}</h1>
          <p className="mt-1 max-w-2xl text-sm leading-6 text-muted">{copy.sizeHint}</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button asChild variant="outline" size="sm">
            <Link href="/admin/exhibitors">
              <ArrowLeft className="h-4 w-4 rtl:rotate-180" aria-hidden="true" />
              {copy.backToList}
            </Link>
          </Button>
        </div>
      </header>

      {loadFailed ? (
        <Card className="border-red-200 bg-red-50 p-4">
          <p className="text-sm font-semibold text-red-800">{copy.loadFailed}</p>
          <Button asChild variant="outline" size="sm" className="mt-3">
            <a href="/admin/exhibitors/cards">{copy.retry}</a>
          </Button>
        </Card>
      ) : null}

      {!loadFailed && rows.length === 0 ? (
        <Card className="p-6">
          <p className="text-sm text-muted">{singleId ? copy.notFound : copy.empty}</p>
          <Button asChild variant="outline" size="sm" className="mt-3">
            <Link href="/admin/exhibitors">{copy.backToList}</Link>
          </Button>
        </Card>
      ) : null}

      {rows.length > 0 ? (
        <>
          <div className="no-print">
            <ExhibitorCardActions
              cardIds={cardIds}
              fileName={fileName}
              labels={{
                download: singleId ? copy.downloadPdf : copy.downloadAll,
                print: copy.print,
                generating: copy.generating,
                pdfError: copy.pdfError,
              }}
            />
          </div>

          <div className="exhibitor-print-area flex flex-wrap gap-5">
            {rows.map((row) => (
              <div key={row.id} className="exhibitor-print-sheet">
                <ExhibitorBadge
                  id={`exhibitor-badge-${row.id}`}
                  exhibitor={{
                    id: row.id,
                    name: row.name,
                    company: row.company,
                    position: row.position,
                  }}
                  locale={locale}
                  className="shadow-card"
                />
              </div>
            ))}
          </div>
        </>
      ) : null}
    </div>
  );
}
