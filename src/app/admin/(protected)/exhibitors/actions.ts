"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/db";
import { requireAdmin } from "@/lib/session";
import { recordAudit } from "@/lib/audit";

const LIST_PATH = "/admin/exhibitors";

function clean(value: FormDataEntryValue | null, max: number): string {
  return String(value ?? "")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, max);
}

export async function createExhibitorAction(formData: FormData): Promise<void> {
  const admin = await requireAdmin();

  const name = clean(formData.get("name"), 120);
  const company = clean(formData.get("company"), 160);
  const position = clean(formData.get("position"), 60);

  if (!name || !company || !position) {
    redirect(`${LIST_PATH}?error=invalid`);
  }

  const row = await prisma.exhibitor.create({
    data: { name, company, position },
    select: { id: true },
  });

  await recordAudit({
    actor: admin,
    action: "exhibitor.created",
    entityType: "exhibitor",
    entityId: row.id,
    details: { name, company, position },
  });

  revalidatePath(LIST_PATH);
  redirect(`${LIST_PATH}?saved=1`);
}

export async function updateExhibitorAction(formData: FormData): Promise<void> {
  const admin = await requireAdmin();

  const id = String(formData.get("id") ?? "");
  const name = clean(formData.get("name"), 120);
  const company = clean(formData.get("company"), 160);
  const position = clean(formData.get("position"), 60);

  if (!id || !name || !company || !position) {
    redirect(`${LIST_PATH}?error=invalid${id ? `&edit=${id}` : ""}`);
  }

  const row = await prisma.exhibitor
    .update({
      where: { id },
      data: { name, company, position },
      select: { id: true },
    })
    .catch((error: unknown) => {
      console.error("[admin/exhibitors] update failed", error);
      return null;
    });

  if (!row) redirect(`${LIST_PATH}?error=invalid&edit=${id}`);

  await recordAudit({
    actor: admin,
    action: "exhibitor.updated",
    entityType: "exhibitor",
    entityId: row.id,
    details: { name, company, position },
  });

  revalidatePath(LIST_PATH);
  redirect(`${LIST_PATH}?saved=1`);
}

export async function deleteExhibitorAction(formData: FormData): Promise<void> {
  const admin = await requireAdmin();
  const id = String(formData.get("id") ?? "");
  if (!id) redirect(LIST_PATH);

  const removed = await prisma.exhibitor
    .delete({ where: { id }, select: { id: true, name: true, position: true } })
    .catch((error: unknown) => {
      console.error("[admin/exhibitors] delete failed", error);
      return null;
    });

  if (removed) {
    await recordAudit({
      actor: admin,
      action: "exhibitor.deleted",
      entityType: "exhibitor",
      entityId: removed.id,
      details: { name: removed.name, position: removed.position },
    });
  }

  revalidatePath(LIST_PATH);
  redirect(`${LIST_PATH}?deleted=1`);
}
