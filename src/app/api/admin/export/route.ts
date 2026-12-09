import { NextResponse } from "next/server";
import { getAuth } from "@/lib/session";
import { prisma } from "@/lib/db";
import * as XLSX from "xlsx";
import { registrationsToCsv } from "@/lib/csv";

export const dynamic = "force-dynamic";

export async function GET(request: Request): Promise<NextResponse> {
  const auth = await getAuth();
  if (!auth.user || auth.user.role !== "ADMIN") {
    return new NextResponse("Unauthorized", { status: 401 });
  }

  const params = new URL(request.url).searchParams;
  const type = params.get("type") ?? "registrations";
  const format = params.get("format") === "xlsx" ? "xlsx" : "csv";

  try {
    const rows = await prisma.registration.findMany({
      where: type === "checkins" ? { checkIn: { isNot: null } } : undefined,
      orderBy: { createdAt: "desc" },
      include: {
        ticket: { select: { status: true } },
        checkIn: { select: { checkedInAt: true } },
      },
    });

    if (format === "xlsx") {
      const fmt = (d: Date | null) =>
        d
          ? new Intl.DateTimeFormat("en-GB", {
              timeZone: "Asia/Riyadh",
              dateStyle: "short",
              timeStyle: "short",
              hour12: false,
            }).format(d)
          : "";
      const header = [
        "رقم التسجيل", "الاسم الكامل", "البريد الإلكتروني", "رقم الجوال", "الدولة", "المدينة",
        "الشركة", "المسمى الوظيفي", "نوع الجهة", "الاهتمام", "لغة التسجيل", "حالة التسجيل",
        "حالة التذكرة", "تاريخ التسجيل (توقيت الرياض)", "وقت الدخول (توقيت الرياض)",
      ];
      const aoa: string[][] = [
        header,
        ...rows.map((r) => [
          r.registrationNumber, r.fullName, r.email, r.phone, r.countryCode, r.city,
          r.company, r.jobTitle, r.organizationType, r.interest ?? "", r.locale, r.status,
          r.ticket?.status ?? "", fmt(r.createdAt), fmt(r.checkIn?.checkedInAt ?? null),
        ]),
      ];
      const sheet = XLSX.utils.aoa_to_sheet(aoa);
      sheet["!cols"] = [18, 24, 30, 16, 8, 14, 26, 20, 16, 24, 8, 12, 12, 22, 22].map((wch) => ({ wch }));
      sheet["!views"] = [{ rightToLeft: true }] as never;
      const book = XLSX.utils.book_new();
      book.Workbook = { Views: [{ RTL: true }] };
      XLSX.utils.book_append_sheet(book, sheet, "Registrations");
      const buf = XLSX.write(book, { bookType: "xlsx", type: "buffer" }) as Buffer;
      const day = new Date().toISOString().slice(0, 10);
      return new NextResponse(new Uint8Array(buf), {
        status: 200,
        headers: {
          "Content-Type": "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
          "Content-Disposition": `attachment; filename="${type}-${day}.xlsx"`,
          "Cache-Control": "no-store",
        },
      });
    }

    const csv = registrationsToCsv(
      rows.map((row) => ({
        registrationNumber: row.registrationNumber,
        fullName: row.fullName,
        email: row.email,
        phone: row.phone,
        countryCode: row.countryCode,
        city: row.city,
        company: row.company,
        jobTitle: row.jobTitle,
        organizationType: row.organizationType,
        interest: row.interest,
        locale: row.locale,
        status: row.status,
        ticketStatus: row.ticket?.status ?? null,
        createdAt: row.createdAt,
        checkedInAt: row.checkIn?.checkedInAt ?? null,
      })),
    );

    const date = new Date().toISOString().slice(0, 10);
    return new NextResponse(csv, {
      status: 200,
      headers: {
        "Content-Type": "text/csv; charset=utf-8",
        "Content-Disposition": `attachment; filename="${type}-${date}.csv"`,
        "Cache-Control": "no-store",
      },
    });
  } catch (error) {
    console.error("[admin/export] failed", error);
    return new NextResponse("Export failed", { status: 500 });
  }
}
