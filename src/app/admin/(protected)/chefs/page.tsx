import Link from "next/link";
import type { Prisma } from "@prisma/client";
import { ChevronLeft, ChevronRight, Download, ExternalLink, Search } from "lucide-react";
import { getLocale } from "@/i18n/server";
import { requireAdmin } from "@/lib/session";
import { prisma } from "@/lib/db";
import { formatDateTime } from "@/lib/format";
import { CHEF_SPECIALTY_KEYS, chefCopy, chefSpecialtyLabels } from "@/lib/chef-copy";
import { chefCardUrl } from "@/lib/chef";
import { decryptTicketToken } from "@/lib/crypto";
import { Badge, Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input, Select } from "@/components/ui/field";
import { resendChefCardEmailAction, sendPendingChefCardsAction } from "./actions";

export const dynamic = "force-dynamic";

const PAGE_SIZE = 20;

interface SearchParams {
  q?: string;
  specialty?: string;
  page?: string;
}

export default async function AdminChefsPage({
  searchParams,
}: {
  searchParams: Promise<SearchParams>;
}) {
  await requireAdmin();
  const locale = await getLocale();
  const copy = chefCopy[locale];
  const labels = chefSpecialtyLabels[locale];
  const params = await searchParams;

  const q = (params.q ?? "").trim().slice(0, 120);
  const specialty = params.specialty ?? "all";
  const requestedPage = Number.parseInt(params.page ?? "1", 10);
  const page = Number.isFinite(requestedPage) && requestedPage > 0 ? requestedPage : 1;

  const where: Prisma.ChefRegistrationWhereInput = {};
  if ((CHEF_SPECIALTY_KEYS as readonly string[]).includes(specialty)) {
    where.specialty = specialty as Prisma.ChefRegistrationWhereInput["specialty"];
  }
  if (q) {
    where.OR = [
      { chefNumber: { contains: q.toUpperCase(), mode: "insensitive" } },
      { fullName: { contains: q, mode: "insensitive" } },
      { email: { contains: q, mode: "insensitive" } },
      { phone: { contains: q } },
      { company: { contains: q, mode: "insensitive" } },
      { origin: { contains: q, mode: "insensitive" } },
    ];
  }

  let rows: Awaited<ReturnType<typeof prisma.chefRegistration.findMany>> = [];
  let count = 0;
  let loadFailed = false;
  try {
    rows = await prisma.chefRegistration.findMany({
      where,
      orderBy: { createdAt: "desc" },
      skip: (page - 1) * PAGE_SIZE,
      take: PAGE_SIZE,
    });
    // Same shortcut as the visitor list: a short first page is the whole table.
    count =
      page === 1 && rows.length < PAGE_SIZE
        ? rows.length
        : await prisma.chefRegistration.count({ where });
  } catch (error) {
    loadFailed = true;
    console.error("[admin/chefs] query failed", error);
  }

  // Derived from the page already loaded: no extra query just to show a button.
  const hasPendingCards = rows.some((row) => row.emailStatus !== "SENT");

  const totalPages = Math.max(1, Math.ceil(count / PAGE_SIZE));
  const buildHref = (nextPage: number) => {
    const search = new URLSearchParams();
    if (q) search.set("q", q);
    if (specialty !== "all") search.set("specialty", specialty);
    if (nextPage > 1) search.set("page", String(nextPage));
    const qs = search.toString();
    return `/admin/chefs${qs ? `?${qs}` : ""}`;
  };

  return (
    <div className="container-page space-y-5 py-6 sm:py-8">
      <header className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-navy-950">{copy.admin.title}</h1>
          <p className="mt-1 text-sm text-muted">{copy.admin.subtitle}</p>
        </div>
        <div className="flex flex-wrap gap-2">
          {hasPendingCards ? (
            <form action={sendPendingChefCardsAction}>
              <Button type="submit" variant="primary" size="sm">
                {locale === "ar"
                  ? "إرسال البطاقات غير المرسلة"
                  : "Send unsent cards"}
              </Button>
            </form>
          ) : null}
          <Button asChild variant="gold" size="sm">
            <a href="/api/admin/chefs-export?format=xlsx" download>
              <Download className="h-4 w-4" aria-hidden="true" />
              {copy.admin.exportExcel}
            </a>
          </Button>
          <Button asChild variant="outline" size="sm">
            <a href="/api/admin/chefs-export?format=csv" download>
              <Download className="h-4 w-4" aria-hidden="true" />
              {copy.admin.exportCsv}
            </a>
          </Button>
        </div>
      </header>

      {loadFailed ? (
        <Card className="border-red-200 bg-red-50 p-4">
          <p className="text-sm font-semibold text-red-800">
            {locale === "ar"
              ? "تعذّر تحميل تسجيلات الطهاة الآن بسبب مشكلة اتصال مؤقتة. البيانات موجودة ولم تُفقد."
              : "Chef registrations could not be loaded right now because of a temporary connection problem. The data is safe."}
          </p>
          <Button asChild variant="outline" size="sm" className="mt-3">
            <a href="/admin/chefs">{locale === "ar" ? "إعادة المحاولة" : "Retry"}</a>
          </Button>
        </Card>
      ) : null}

      <Card className="p-3 sm:p-4">
        <form method="get" action="/admin/chefs" className="grid gap-2 sm:grid-cols-[minmax(0,1fr)_14rem_auto]">
          <div className="relative">
            <Search
              className="pointer-events-none absolute inset-y-0 start-3 my-auto h-4 w-4 text-muted-soft"
              aria-hidden="true"
            />
            <Input
              name="q"
              defaultValue={q}
              placeholder={copy.admin.searchPlaceholder}
              className="ps-9"
              aria-label={copy.admin.searchPlaceholder}
            />
          </div>
          <Select name="specialty" defaultValue={specialty} aria-label={copy.admin.filterLabel}>
            <option value="all">{copy.admin.filterAll}</option>
            {CHEF_SPECIALTY_KEYS.map((key) => (
              <option key={key} value={key}>
                {labels[key]}
              </option>
            ))}
          </Select>
          <Button type="submit" variant="primary">
            {locale === "ar" ? "تطبيق" : "Apply"}
          </Button>
        </form>
      </Card>

      <Card className="overflow-hidden">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border px-4 py-3">
          <p className="text-[0.78rem] font-semibold text-navy-900">
            {copy.admin.total}: <span className="tabular-nums">{count}</span>
          </p>
        </div>
        {rows.length === 0 ? (
          <p className="p-6 text-sm text-muted">{copy.admin.empty}</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[64rem] text-sm">
              <thead className="bg-cream-50 text-[0.68rem] uppercase tracking-wide text-muted">
                <tr>
                  <th className="px-3 py-2.5 text-start font-medium">{copy.admin.name}</th>
                  <th className="px-3 py-2.5 text-start font-medium">{copy.admin.specialty}</th>
                  <th className="px-3 py-2.5 text-start font-medium">{copy.admin.company}</th>
                  <th className="px-3 py-2.5 text-start font-medium">{copy.admin.origin}</th>
                  <th className="px-3 py-2.5 text-start font-medium">{copy.admin.phone}</th>
                  <th className="px-3 py-2.5 text-start font-medium">{copy.admin.email}</th>
                  <th className="px-3 py-2.5 text-start font-medium">{copy.admin.date}</th>
                  <th className="px-3 py-2.5 text-start font-medium">{copy.admin.status}</th>
                  <th className="px-3 py-2.5 text-start font-medium">{copy.admin.email}</th>
                  <th className="px-3 py-2.5 text-start font-medium">{copy.admin.card}</th>
                </tr>
              </thead>
              <tbody>
                {rows.map((row) => {
                  const rawToken = decryptTicketToken(row.tokenCipher);
                  return (
                    <tr key={row.id} className="border-t border-border/60 align-top">
                      <td className="px-3 py-3">
                        <span className="font-medium text-navy-900">{row.fullName}</span>
                        <span className="mt-0.5 block font-mono text-[0.68rem] text-muted-soft" dir="ltr">
                          {row.chefNumber}
                        </span>
                      </td>
                      <td className="px-3 py-3 text-[0.78rem] text-muted">
                        {labels[row.specialty as keyof typeof labels] ?? row.specialty}
                      </td>
                      <td className="px-3 py-3 text-muted">{row.company}</td>
                      <td className="px-3 py-3 text-muted">{row.origin}</td>
                      <td className="whitespace-nowrap px-3 py-3 text-muted" dir="ltr">
                        {row.phone}
                      </td>
                      <td className="px-3 py-3 text-muted" dir="ltr">
                        {row.email}
                      </td>
                      <td className="whitespace-nowrap px-3 py-3 text-[0.72rem] text-muted">
                        {formatDateTime(locale, row.createdAt)}
                      </td>
                      <td className="px-3 py-3">
                        <Badge tone={row.status === "CONFIRMED" ? "success" : "danger"}>
                          {row.status === "CONFIRMED" ? copy.confirmed : copy.cancelled}
                        </Badge>
                      </td>
                      <td className="px-3 py-3">
                        <span title={row.emailError ?? undefined}>
                          <Badge
                            tone={
                              row.emailStatus === "SENT"
                                ? "success"
                                : row.emailStatus === "FAILED"
                                  ? "danger"
                                  : row.emailStatus === "SKIPPED"
                                    ? "warning"
                                    : "neutral"
                            }
                          >
                            {
                              {
                                SENT: locale === "ar" ? "أُرسل" : "Sent",
                                FAILED: locale === "ar" ? "فشل" : "Failed",
                                SKIPPED: locale === "ar" ? "لم يُرسل" : "Not sent",
                                PENDING: locale === "ar" ? "قيد الإرسال" : "Pending",
                              }[row.emailStatus]
                            }
                          </Badge>
                        </span>
                      </td>
                      <td className="px-3 py-3">
                        <form action={resendChefCardEmailAction} className="mb-1.5">
                          <input type="hidden" name="id" value={row.id} />
                          <Button type="submit" variant="outline" size="sm">
                            {locale === "ar" ? "إرسال البريد" : "Send email"}
                          </Button>
                        </form>
                        {rawToken ? (
                          <Link
                            href={chefCardUrl(rawToken, row.locale === "en" ? "en" : "ar")}
                            className="inline-flex items-center gap-1 text-[0.75rem] font-medium text-navy-800 underline underline-offset-4 hover:text-gold-700"
                            target="_blank"
                          >
                            <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                            {copy.admin.card}
                          </Link>
                        ) : (
                          <span className="text-[0.72rem] text-muted-soft">—</span>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}

        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-border px-3 py-2.5 text-[0.72rem] text-muted">
          <span>
            {copy.admin.showing} {rows.length} / {count}
          </span>
          <div className="flex items-center gap-2">
            <Button asChild variant="outline" size="sm">
              <Link href={buildHref(Math.max(1, page - 1))} aria-disabled={page <= 1}>
                <ChevronLeft className="h-3.5 w-3.5 rtl:hidden" aria-hidden="true" />
                <ChevronRight className="hidden h-3.5 w-3.5 rtl:inline" aria-hidden="true" />
                {copy.admin.previous}
              </Link>
            </Button>
            <span className="tabular-nums">
              {page} / {totalPages}
            </span>
            <Button asChild variant="outline" size="sm">
              <Link href={buildHref(Math.min(totalPages, page + 1))} aria-disabled={page >= totalPages}>
                {copy.admin.next}
                <ChevronRight className="h-3.5 w-3.5 rtl:hidden" aria-hidden="true" />
                <ChevronLeft className="hidden h-3.5 w-3.5 rtl:inline" aria-hidden="true" />
              </Link>
            </Button>
          </div>
        </div>
      </Card>
    </div>
  );
}
