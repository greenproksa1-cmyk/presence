import { NextResponse } from "next/server";
import * as XLSX from "xlsx";
import { getAuth } from "@/lib/session";
import { prisma } from "@/lib/db";
import { chefSpecialtyLabels } from "@/lib/chef-copy";

export const dynamic = "force-dynamic";

/** Escape a cell so a value can never be evaluated as a formula. */
function safeCell(value: string): string {
  return /^[=+\-@]/.test(value) ? `'${value}` : value;
}

/**
 * Chef registrations export — separate endpoint from the visitor export so the
 * two datasets can never be mixed in one file.
 */
export async function GET(request: Request): Promise<NextResponse> {
  const auth = await getAuth();
  if (!auth.user || auth.user.role !== "ADMIN") {
    return new NextResponse("Unauthorized", { status: 401 });
  }

  const params = new URL(request.url).searchParams;
  const format = params.get("format") === "xlsx" ? "xlsx" : "csv";

  try {
    const rows = await prisma.chefRegistration.findMany({ orderBy: { createdAt: "desc" } });
    const fmt = (date: Date | null) =>
      date
        ? new Intl.DateTimeFormat("en-GB", {
            timeZone: "Asia/Riyadh",
            dateStyle: "short",
            timeStyle: "short",
            hour12: false,
          }).format(date)
        : "";

    const header = [
      "رقم الطاهي",
      "الاسم الكامل",
      "التخصص",
      "جهة العمل",
      "قادم من",
      "رقم الجوال",
      "البريد الإلكتروني",
      "لغة التسجيل",
      "الحالة",
      "تاريخ التسجيل (توقيت الرياض)",
    ];

    const body = rows.map((row) => [
      row.chefNumber,
      row.fullName,
      chefSpecialtyLabels.ar[row.specialty] ?? row.specialty,
      row.company,
      row.origin,
      row.phone,
      row.email,
      row.locale,
      row.status,
      fmt(row.createdAt),
    ]);

    const day = new Date().toISOString().slice(0, 10);

    if (format === "xlsx") {
      const sheet = XLSX.utils.aoa_to_sheet([header, ...body]);
      sheet["!cols"] = [18, 24, 22, 26, 18, 16, 30, 10, 12, 22].map((wch) => ({ wch }));
      sheet["!views"] = [{ rightToLeft: true }] as never;
      const book = XLSX.utils.book_new();
      book.Workbook = { Views: [{ RTL: true }] };
      XLSX.utils.book_append_sheet(book, sheet, "Chefs");
      const buf = XLSX.write(book, { bookType: "xlsx", type: "buffer" }) as Buffer;
      return new NextResponse(new Uint8Array(buf), {
        status: 200,
        headers: {
          "Content-Type": "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
          "Content-Disposition": `attachment; filename="chefs-${day}.xlsx"`,
          "Cache-Control": "no-store",
        },
      });
    }

    const csv = [
      header.map(safeCell).join(","),
      ...body.map((cells) => cells.map((cell) => safeCell(String(cell ?? ""))).join(",")),
    ].join("\n");

    return new NextResponse(`\uFEFF${csv}`, {
      status: 200,
      headers: {
        "Content-Type": "text/csv; charset=utf-8",
        "Content-Disposition": `attachment; filename="chefs-${day}.csv"`,
        "Cache-Control": "no-store",
      },
    });
  } catch (error) {
    console.error("[admin/chefs-export] failed", error);
    return new NextResponse("Export failed", { status: 500 });
  }
}
