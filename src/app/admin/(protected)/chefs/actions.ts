"use server";

import { revalidatePath } from "next/cache";
import { requireAdmin } from "@/lib/session";
import { prisma } from "@/lib/db";
import { decryptTicketToken } from "@/lib/crypto";
import { sendChefCardEmail } from "@/lib/chef-email";
import { recordAudit } from "@/lib/audit";
import type { ChefSpecialtyKey } from "@/lib/chef-copy";

/**
 * Re-sends the chef card email for one chef, or for every chef whose card has
 * not been delivered yet. Used for chefs who registered before card email
 * existed, and to recover from a failed delivery.
 */
async function deliverCard(chefId: string): Promise<boolean> {
  const chef = await prisma.chefRegistration.findUnique({ where: { id: chefId } });
  if (!chef) return false;

  const token = decryptTicketToken(chef.tokenCipher);
  if (!token) {
    console.error("[admin/chefs] stored card token could not be decrypted", chef.chefNumber);
    return false;
  }

  const result = await sendChefCardEmail({
    chefId: chef.id,
    chefNumber: chef.chefNumber,
    fullName: chef.fullName,
    email: chef.email,
    company: chef.company,
    origin: chef.origin,
    specialty: chef.specialty as ChefSpecialtyKey,
    token,
    locale: chef.locale === "en" ? "en" : "ar",
  });

  return result.status === "SENT";
}

export async function resendChefCardEmailAction(formData: FormData): Promise<void> {
  const admin = await requireAdmin();
  const id = String(formData.get("id") ?? "");
  if (!id) return;

  const sent = await deliverCard(id);
  await recordAudit({
    actor: admin,
    action: sent ? "chef_card_email.resent" : "chef_card_email.resend_failed",
    entityType: "chef_registration",
    entityId: id,
  });
  revalidatePath("/admin/chefs");
}

export async function sendPendingChefCardsAction(): Promise<void> {
  const admin = await requireAdmin();
  const pending = await prisma.chefRegistration.findMany({
    where: { emailStatus: { not: "SENT" } },
    orderBy: { createdAt: "asc" },
    select: { id: true },
  });

  let sent = 0;
  for (const row of pending) {
    if (await deliverCard(row.id)) sent += 1;
  }

  await recordAudit({
    actor: admin,
    action: "chef_card_email.bulk_send",
    entityType: "chef_registration",
    details: { attempted: pending.length, sent },
  });
  revalidatePath("/admin/chefs");
}
