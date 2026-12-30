"use server";

import { headers } from "next/headers";
import { after } from "next/server";
import { redirect } from "next/navigation";
import { hashIp, hashToken } from "@/lib/crypto";
import { normalizeLocale } from "@/i18n";
import {
  buildChefSchema,
  createChefRegistration,
  DuplicateChefError,
  ChefSystemError,
  flattenChefErrors,
  normalizeChefPhone,
} from "@/lib/chef";
import { chefCopy } from "@/lib/chef-copy";
import { consumeRateLimit } from "@/lib/rate-limit";
import { getClientIp } from "@/lib/request";
import { turnstileConfigured, verifyTurnstile } from "@/lib/turnstile";
import { setRecentChefCard } from "@/lib/recent-chef";
import { recordAudit } from "@/lib/audit";
import { sendChefCardEmail } from "@/lib/chef-email";
import { event } from "@/config/event";
import type { ChefActionState } from "@/lib/chef-state";

const MIN_FORM_SECONDS = 2;

/**
 * Chef registration action for the Saudi Menu Workshop.
 *
 * Same protections as the visitor form (honeypot, minimum fill time, optional
 * Turnstile, database rate limits) but a completely separate table, number
 * sequence and card token.
 */
export async function registerChefAction(
  _previous: ChefActionState,
  formData: FormData,
): Promise<ChefActionState> {
  const locale = normalizeLocale(formData.get("locale"));
  const messages = chefCopy[locale].errors;

  const headerList = await headers();
  const ip = getClientIp(headerList);

  if (String(formData.get("website") ?? "").trim()) {
    return { ok: false, code: "captcha", formError: messages.captcha };
  }

  const startedAt = Number(formData.get("startedAt") ?? 0);
  if (!Number.isFinite(startedAt) || startedAt <= 0) {
    return { ok: false, code: "invalid", formError: messages.generic };
  }
  if (Date.now() - startedAt < MIN_FORM_SECONDS * 1000) {
    return { ok: false, code: "rate_limited", formError: messages.rateLimited };
  }

  const parsed = buildChefSchema(locale).safeParse({
    fullName: formData.get("fullName"),
    company: formData.get("company"),
    origin: formData.get("origin"),
    phone: formData.get("phone"),
    email: formData.get("email"),
    specialty: formData.get("specialty"),
    consent: formData.get("consent"),
    locale: formData.get("locale"),
  });
  if (!parsed.success) {
    return { ok: false, code: "invalid", fieldErrors: flattenChefErrors(parsed.error) };
  }
  const input = parsed.data;

  if (turnstileConfigured()) {
    const valid = await verifyTurnstile(
      String(formData.get("cf-turnstile-response") ?? ""),
      ip,
    );
    if (!valid) return { ok: false, code: "captcha", formError: messages.captcha };
  }

  const phoneKey = hashToken(normalizeChefPhone(input.phone) ?? input.phone);
  const [ipLimit, phoneLimit] = await Promise.all([
    consumeRateLimit(`chef:ip:${hashIp(ip) ?? "unknown"}`, 12, 15 * 60),
    consumeRateLimit(`chef:phone:${phoneKey}`, 5, 60 * 60),
  ]);
  if (!ipLimit.allowed || !phoneLimit.allowed) {
    return { ok: false, code: "rate_limited", formError: messages.rateLimited };
  }

  let created: Awaited<ReturnType<typeof createChefRegistration>>;
  try {
    created = await createChefRegistration({
      fullName: input.fullName,
      company: input.company,
      origin: input.origin,
      phone: input.phone,
      email: input.email,
      specialty: input.specialty,
      locale: input.locale,
    });
  } catch (error) {
    if (error instanceof DuplicateChefError) {
      return {
        ok: false,
        code: "duplicate",
        fieldErrors: { phone: messages.duplicatePhone },
      };
    }
    if (error instanceof ChefSystemError) {
      return { ok: false, code: "system", formError: messages.system };
    }
    console.error("[chef] unexpected failure", error);
    return { ok: false, code: "system", formError: messages.system };
  }

  await recordAudit({
    actor: null,
    action: "chef_registration.created",
    entityType: "chef_registration",
    entityId: created.chefId,
    details: {
      chefNumber: created.chefNumber,
      specialty: input.specialty,
      locale,
    },
    ip,
    userAgent: headerList.get("user-agent"),
  });

  await setRecentChefCard({
    token: created.token,
    chefId: created.chefId,
    createdAt: Date.now(),
  });

  // Same as the visitor flow: the card is on screen first, the email goes out
  // after the response is flushed. A failure never rolls back the registration
  // and is recorded on the chef row by sendChefCardEmail.
  after(async () => {
    try {
      await sendChefCardEmail({
        chefId: created.chefId,
        chefNumber: created.chefNumber,
        fullName: created.fullName,
        email: input.email,
        company: input.company,
        origin: input.origin,
        specialty: input.specialty,
        token: created.token,
        locale,
      });
    } catch (error) {
      console.error("[chef] card email failed", error);
    }
  });

  redirect(`${event.basePath === "/" ? "" : event.basePath}/${locale}/chefs/success`);
}
