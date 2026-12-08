"use server";

import { revalidatePath } from "next/cache";
import { requireAdmin } from "@/lib/session";
import { cancelRegistration } from "@/lib/registration-service";
import { recordAudit } from "@/lib/audit";
import { getRequestMeta } from "@/lib/request";
import { prisma } from "@/lib/db";
import { generateCsv, generateExcel } from "@/lib/excel-export";
import { getLocale } from "@/i18n/server";

export async function cancelRegistrationAction(formData: FormData): Promise<void> {
  "use server";
  const user = await requireAdmin();
  const id = String(formData.get("id") ?? "").trim();
  if (!id) return;

  const ok = await cancelRegistration(id);
  if (ok) {
    const meta = await getRequestMeta();
    await recordAudit({
      actor: user,
      action: "registration.cancelled",
      entityType: "registration",
      entityId: id,
      ip: meta.ip,
      userAgent: meta.userAgent,
    });
  }

  revalidatePath("/admin/registrations");
  revalidatePath(`/admin/registrations/${id}`);
  revalidatePath("/admin/dashboard");
}

export async function exportRegistrationsAction(formData: FormData): Promise<void> {
  "use server";
  const locale = await getLocale();

  // Use typed where object instead of any
  const where: { status?: "CONFIRMED" | "CANCELLED"; } = {};

  const status = formData.get("status") as string | null;
  if (status && status !== "all") {
    where.status = status === "confirmed" ? "CONFIRMED" : "CANCELLED";
  }

  const rows = await prisma.registration.findMany({
    where,
    include: {
      ticket: { select: { status: true } },
      checkIn: { select: { checkedInAt: true } },
    },
    orderBy: { createdAt: "desc" },
  });

  // Generate both CSV and Excel in memory
  const [csvResult, excelBlob] = await Promise.all([
    generateCsv(rows, locale),
    generateExcel(rows, locale),
  ]);

  // Trigger CSV download
  const csvBlob = new Blob([csvResult.csv], { type: "text/csv;charset=utf-8" });
  const csvUrl = URL.createObjectURL(csvBlob);
  const csvA = document.createElement("a");
  csvA.href = csvUrl;
  csvA.download = `registrations-${new Date().toISOString().split("T")[0]}.csv`;
  csvA.click();
  URL.revokeObjectURL(csvUrl);

  // Trigger Excel download
  const excelBlobData = excelBlob.blob;
  const excelUrl = URL.createObjectURL(excelBlobData);
  const excelA = document.createElement("a");
  excelA.href = excelUrl;
  excelA.download = `registrations-${new Date().toISOString().split("T")[0]}.xlsx`;
  excelA.click();
  URL.revokeObjectURL(excelUrl);

  revalidatePath("/admin/registrations");
}