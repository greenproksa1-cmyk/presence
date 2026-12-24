"use server";

import { compare, hash } from "bcryptjs";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/db";
import { consumeRateLimit, clearRateLimit } from "@/lib/rate-limit";
import { expireSessionCookie, getAuth, SESSION_IDLE_MINUTES } from "@/lib/session";

export interface PasswordState {
  error?: "current" | "length" | "different" | "match" | "limited" | "session" | "system";
}

export async function changeAdminPassword(
  _previous: PasswordState,
  formData: FormData,
): Promise<PasswordState> {
  const auth = await getAuth();
  if (auth.unavailable) return { error: "system" };
  if (!auth.user || auth.user.role !== "ADMIN" || !auth.sessionId) {
    return { error: "session" };
  }
  const { user, sessionId } = auth;
  const current = formData.get("currentPassword");
  const next = formData.get("newPassword");
  const confirmation = formData.get("confirmPassword");
  if (typeof current !== "string" || current.length < 1 || current.length > 128) {
    return { error: "current" };
  }
  if (typeof next !== "string" || Array.from(next).length < 15 || Buffer.byteLength(next, "utf8") > 72) {
    return { error: "length" };
  }
  if (next !== confirmation) return { error: "match" };

  const rateLimitKey = `admin-password:${user.id}`;
  try {
    const limit = await consumeRateLimit(rateLimitKey, 6, 15 * 60, { strict: true });
    if (!limit.allowed) return { error: "limited" };
    const admin = await prisma.adminUser.findUnique({
      where: { id: user.id },
      select: { passwordHash: true, isActive: true },
    });
    if (!admin?.isActive) return { error: "session" };
    if (!(await compare(current, admin.passwordHash))) return { error: "current" };
    if (await compare(next, admin.passwordHash)) return { error: "different" };
    const newHash = await hash(next, 12);

    const applied = await prisma.$transaction(async (tx) => {
      // Recheck the hash (and lock the account row) before modifying anything.
      const rows = await tx.$queryRaw<Array<{ id: string }>>`
        SELECT "id" FROM "admin_users"
        WHERE "id" = ${user.id}::uuid AND "is_active"
          AND "password_hash" = ${admin.passwordHash}
        FOR UPDATE
      `;
      if (rows.length !== 1) return false;
      const activeSession = await tx.$queryRaw<Array<{ id: string }>>`
        SELECT "id" FROM "auth_sessions"
        WHERE "id" = ${sessionId}::uuid AND "admin_user_id" = ${user.id}::uuid
          AND "expires_at" > timezone('UTC', now())
          AND "last_seen_at" >= timezone('UTC', now()) - make_interval(mins => ${SESSION_IDLE_MINUTES}::int)
        FOR UPDATE
      `;
      if (activeSession.length !== 1) return false;
      await tx.adminUser.update({ where: { id: user.id }, data: { passwordHash: newHash } });
      await tx.authSession.deleteMany({ where: { adminUserId: user.id } });
      // Record a system event for this self-service change. The account ID is
      // the affected entity; legacy actor_id references both user tables.
      await tx.auditLog.create({
        data: {
          actorType: "SYSTEM",
          actorName: "Account security",
          action: "auth.password_changed",
          entityType: "admin_user",
          entityId: user.id,
          details: { mechanism: "self_service", initiatorRole: "ADMIN" },
        },
      });
      return true;
    });
    if (!applied) return { error: "session" };
  } catch {
    return { error: "system" };
  }

  await expireSessionCookie();
  await clearRateLimit(rateLimitKey);
  redirect("/admin/login?passwordChanged=1");
}
