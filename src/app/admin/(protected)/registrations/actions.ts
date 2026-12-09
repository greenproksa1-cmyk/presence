"use server";

import { revalidatePath } from "next/cache";
import { requireAdmin } from "@/lib/session";
import { cancelRegistration } from "@/lib/registration-service";
import { recordAudit } from "@/lib/audit";
import { getRequestMeta } from "@/lib/request";
import { prisma } from "@/lib/db";
import { decryptTicketToken } from "@/lib/crypto";
import { sendTicketEmail } from "@/lib/email";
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

export async function resendTicketEmailAction(formData: FormData): Promise<void> {
  "use server";
  const user = await requireAdmin();
  const id = String(formData.get("id") ?? "").trim();
  if (!id) return;

  const registration = await prisma.registration.findUnique({
    where: { id },
    include: {
      ticket: true,
      emailLogs: { orderBy: { createdAt: "desc" }, take: 1 },
    },
  });
  if (!registration || !registration.ticket) return;
  if (registration.status === "CANCELLED") return;

  const token = decryptTicketToken(registration.ticket.tokenCipher);
  if (!token) return;

  const locale = await getLocale();
  await sendTicketEmail({
    registrationId: registration.id,
    registrationNumber: registration.registrationNumber,
    fullName: registration.fullName,
    email: registration.email,
    token,
    locale,
    attempt: (registration.emailLogs[0]?.attempt ?? 0) + 1,
    sentById: user.id,
  });

  revalidatePath(`/admin/registrations/${id}`);
}
