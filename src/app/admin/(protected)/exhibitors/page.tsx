import Link from "next/link";
import type { Prisma } from "@prisma/client";
import { ArrowLeft, ExternalLink, Plus, Save, Search, Trash2, X } from "lucide-react";
import { getLocale } from "@/i18n/server";
import { requireAdmin } from "@/lib/session";
import { prisma } from "@/lib/db";
import { formatDateTime } from "@/lib/format";
import { exhibitorCopy } from "@/lib/exhibitor-copy";
import { Badge, Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Field, Input } from "@/components/ui/field";
import { createExhibitorAction, deleteExhibitorAction, updateExhibitorAction } from "./actions";

export const dynamic = "force-dynamic";

interface SearchParams {
  q?: string;
  edit?: string;
  saved?: string;
  deleted?: string;
  error?: string;
  delete?: string;
}

export default async function AdminExhibitorsPage({
  searchParams,
}: {
  searchParams: Promise<SearchParams>;
}) {
  await requireAdmin();
  const locale = await getLocale();
  const copy = exhibitorCopy[locale];
  const params = await searchParams;

  const q = (params.q ?? "").trim().slice(0, 120);
  const editId = (params.edit ?? "").trim();

  const where: Prisma.ExhibitorWhereInput = q
    ? {
        OR: [
          { name: { contains: q, mode: "insensitive" } },
          { company: { contains: q, mode: "insensitive" } },
          { position: { contains: q, mode: "insensitive" } },
        ],
      }
    : {};

  let rows: Awaited<ReturnType<typeof prisma.exhibitor.findMany>> = [];
  let count = 0;
  let loadFailed = false;
  try {
    [rows, count] = await Promise.all([
      prisma.exhibitor.findMany({
        where,
        orderBy: [{ position: "asc" }, { createdAt: "asc" }],
        take: 300,
      }),
      prisma.exhibitor.count(),
    ]);
  } catch (error) {
    loadFailed = true;
    console.error("[admin/exhibitors] query failed", error);
  }

  const editing = editId ? rows.find((row) => row.id === editId) ?? null : null;
  const pendingDelete = (params.delete ?? "").trim()
    ? rows.find((row) => row.id === (params.delete ?? "").trim()) ?? null
    : null;

  return (
    <div className="container-page space-y-5 py-6 sm:py-8">
      <header className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-navy-950">{copy.title}</h1>
          <p className="mt-1 max-w-2xl text-sm leading-6 text-muted">{copy.subtitle}</p>
        </div>
        <Button asChild variant="primary" size="sm">
          <Link href="/admin/exhibitors/cards">
            <ExternalLink className="h-4 w-4" aria-hidden="true" />
            {copy.printAll}
          </Link>
        </Button>
      </header>

      {params.saved ? (
        <Card className="border-emerald-200 bg-emerald-50 p-3">
          <p className="text-sm font-semibold text-emerald-800">{copy.saved}</p>
        </Card>
      ) : null}

      {params.deleted ? (
        <Card className="border-emerald-200 bg-emerald-50 p-3">
          <p className="text-sm font-semibold text-emerald-800">{copy.deleted}</p>
        </Card>
      ) : null}

      {params.error ? (
        <Card className="border-red-200 bg-red-50 p-3">
          <p className="text-sm font-semibold text-red-800">{copy.invalid}</p>
        </Card>
      ) : null}

      {loadFailed ? (
        <Card className="border-red-200 bg-red-50 p-4">
          <p className="text-sm font-semibold text-red-800">{copy.loadFailed}</p>
          <Button asChild variant="outline" size="sm" className="mt-3">
            <a href="/admin/exhibitors">{copy.retry}</a>
          </Button>
        </Card>
      ) : null}

      {pendingDelete ? (
        <Card className="border-red-200 bg-red-50 p-4 sm:p-5">
          <h2 className="text-base font-bold text-red-900">{copy.confirmTitle}</h2>
          <p className="mt-1 text-sm leading-6 text-red-800">
            {copy.removeConfirm} — «{pendingDelete.name}» · {copy.positionLabel} {pendingDelete.position}
          </p>
          <div className="mt-3 flex flex-wrap items-center gap-2">
            <form action={deleteExhibitorAction}>
              <input type="hidden" name="id" value={pendingDelete.id} />
              <Button type="submit" variant="danger" className="gap-2">
                <Trash2 className="h-4 w-4" aria-hidden="true" />
                {copy.confirmDelete}
              </Button>
            </form>
            <Button asChild variant="outline">
              <Link href="/admin/exhibitors">{copy.cancel}</Link>
            </Button>
          </div>
        </Card>
      ) : null}

      {(
        <Card className="p-4 sm:p-5">
          <div className="mb-4 flex items-center justify-between gap-3">
            <h2 className="text-base font-bold text-navy-950">
              {editing ? copy.editTitle : copy.addTitle}
            </h2>
            {editing ? (
              <Button asChild variant="ghost" size="sm">
                <Link href="/admin/exhibitors">
                  <X className="h-4 w-4" aria-hidden="true" />
                  {copy.cancelEdit}
                </Link>
              </Button>
            ) : null}
          </div>

          <form
            key={editing?.id ?? "new"}
            action={editing ? updateExhibitorAction : createExhibitorAction}
            className="grid gap-4 sm:grid-cols-3"
          >
            {editing ? <input type="hidden" name="id" value={editing.id} /> : null}

            <Field label={copy.name} htmlFor="exhibitor-name" required>
              <Input
                id="exhibitor-name"
                name="name"
                defaultValue={editing?.name ?? ""}
                placeholder={copy.namePlaceholder}
                maxLength={120}
                required
                autoComplete="off"
              />
            </Field>

            <Field label={copy.company} htmlFor="exhibitor-company" required>
              <Input
                id="exhibitor-company"
                name="company"
                defaultValue={editing?.company ?? ""}
                placeholder={copy.companyPlaceholder}
                maxLength={160}
                required
                autoComplete="off"
              />
            </Field>

            <Field label={copy.position} htmlFor="exhibitor-position" required hint={copy.positionHint}>
              <Input
                id="exhibitor-position"
                name="position"
                defaultValue={editing?.position ?? ""}
                placeholder={copy.positionPlaceholder}
                maxLength={60}
                required
                autoComplete="off"
                dir="auto"
              />
            </Field>

            <div className="sm:col-span-3 flex flex-wrap items-center gap-2">
              <Button type="submit" variant="primary" className="gap-2">
                {editing ? (
                  <Save className="h-4 w-4" aria-hidden="true" />
                ) : (
                  <Plus className="h-4 w-4" aria-hidden="true" />
                )}
                {editing ? copy.saveEdit : copy.save}
              </Button>
              <p className="text-xs text-muted-soft">{copy.addHint}</p>
            </div>
          </form>
        </Card>
      )}

      <Card className="p-3 sm:p-4">
        <form method="get" action="/admin/exhibitors" className="grid gap-2 sm:grid-cols-[minmax(0,1fr)_auto_auto]">
          <div className="relative">
            <Search
              className="pointer-events-none absolute inset-y-0 start-3 my-auto h-4 w-4 text-muted-soft"
              aria-hidden="true"
            />
            <Input
              name="q"
              defaultValue={q}
              placeholder={copy.searchPlaceholder}
              className="ps-9"
              aria-label={copy.searchPlaceholder}
            />
          </div>
          <Button type="submit" variant="primary">
            {copy.apply}
          </Button>
          {q ? (
            <Button asChild variant="outline">
              <Link href="/admin/exhibitors">{copy.clear}</Link>
            </Button>
          ) : null}
        </form>
      </Card>

      <Card className="overflow-hidden">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border px-4 py-3">
          <p className="text-[0.78rem] font-semibold text-navy-900">
            {copy.total}: <span className="tabular-nums">{count}</span>
          </p>
          {q ? (
            <Badge tone="neutral">
              {rows.length} / {count}
            </Badge>
          ) : null}
        </div>

        {rows.length === 0 ? (
          <p className="p-6 text-sm text-muted">{q ? copy.emptyForSearch : copy.empty}</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[52rem] text-sm">
              <thead className="bg-cream-50 text-[0.68rem] uppercase tracking-wide text-muted">
                <tr>
                  <th className="px-3 py-2.5 text-start font-medium">{copy.name}</th>
                  <th className="px-3 py-2.5 text-start font-medium">{copy.company}</th>
                  <th className="px-3 py-2.5 text-start font-medium">{copy.position}</th>
                  <th className="px-3 py-2.5 text-start font-medium">{copy.createdAt}</th>
                  <th className="px-3 py-2.5 text-start font-medium">{copy.card}</th>
                </tr>
              </thead>
              <tbody>
                {rows.map((row) => (
                  <tr key={row.id} className="border-t border-border/60 align-top">
                    <td className="px-3 py-3 font-medium text-navy-900">{row.name}</td>
                    <td className="px-3 py-3 text-muted">{row.company}</td>
                    <td className="px-3 py-3">
                      <span
                        dir="ltr"
                        className="inline-block rounded-md bg-cream-200 px-2 py-1 font-mono text-[0.78rem] font-bold text-navy-900"
                      >
                        {row.position}
                      </span>
                    </td>
                    <td className="whitespace-nowrap px-3 py-3 text-[0.72rem] text-muted">
                      {formatDateTime(locale, row.createdAt)}
                    </td>
                    <td className="px-3 py-3">
                      <div className="flex flex-wrap items-center gap-2">
                        <Button asChild variant="gold" size="sm">
                          <Link href={`/admin/exhibitors/cards?id=${row.id}`}>{copy.card}</Link>
                        </Button>
                        <Button asChild variant="outline" size="sm">
                          <Link href={`/admin/exhibitors?edit=${row.id}`}>{copy.edit}</Link>
                        </Button>
                        <Button asChild variant="outline" size="sm">
                          <Link href={`/admin/exhibitors?delete=${row.id}`}>{copy.remove}</Link>
                        </Button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-border px-3 py-2.5 text-[0.72rem] text-muted">
          <span>
            {rows.length} / {count}
          </span>
          <Button asChild variant="ghost" size="sm">
            <Link href="/admin/dashboard">
              <ArrowLeft className="h-3.5 w-3.5 rtl:rotate-180" aria-hidden="true" />
              {locale === "ar" ? "النظرة العامة" : "Dashboard"}
            </Link>
          </Button>
        </div>
      </Card>
    </div>
  );
}
