import QRCode from "qrcode";
import { prisma } from "@/lib/db";
import { getSiteUrl } from "@/lib/crypto";
import { getEventSettings, formatEventDate } from "@/lib/site-content";
import { event } from "@/config/event";
import { chefCardUrl } from "@/lib/chef";
import { chefCopy, chefSpecialtyLabels, type ChefSpecialtyKey } from "@/lib/chef-copy";
import { localized } from "@/i18n";
import type { Locale } from "@/lib/types";

/**
 * Chef card email for the Saudi Menu Workshop.
 *
 * Mirrors the visitor ticket email (Resend + QR attachment) but writes its
 * delivery state onto the chef row itself, so chef email never creates rows in
 * the visitor `email_logs` table. Delivery is best effort: a failure never
 * rolls back a confirmed chef registration.
 */
export interface SendChefCardPayload {
  chefId: string;
  chefNumber: string;
  fullName: string;
  email: string;
  company: string;
  origin: string;
  specialty: ChefSpecialtyKey;
  token: string;
  locale: Locale;
}

export interface SendChefCardResult {
  status: "SENT" | "FAILED" | "SKIPPED";
  error?: string;
}

function escapeHtml(value: string): string {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

export async function sendChefCardEmail(payload: SendChefCardPayload): Promise<SendChefCardResult> {
  const settings = await getEventSettings();
  const content = settings.content;
  const locale = payload.locale;
  const ar = locale === "ar";
  const copy = chefCopy[locale];

  const finish = async (
    status: SendChefCardResult["status"],
    error?: string,
  ): Promise<SendChefCardResult> => {
    try {
      await prisma.chefRegistration.update({
        where: { id: payload.chefId },
        data: {
          emailStatus: status,
          emailError: error ? error.slice(0, 800) : null,
          emailSentAt: status === "SENT" ? new Date() : null,
        },
      });
    } catch (logError) {
      console.error("[chef-email] could not record delivery state", logError);
    }
    return { status, error };
  };

  if (!settings.emailEnabled) {
    return finish("SKIPPED", "Email delivery is disabled in settings.");
  }

  const apiKey = process.env.RESEND_API_KEY;
  const from = process.env.EMAIL_FROM;
  if (!apiKey || !from) {
    return finish("SKIPPED", "EMAIL_NOT_CONFIGURED");
  }

  const link = chefCardUrl(payload.token, locale);
  let qrBuffer: Buffer;
  try {
    qrBuffer = await QRCode.toBuffer(link, {
      type: "png",
      width: 640,
      margin: 2,
      errorCorrectionLevel: "M",
      color: { dark: "#16224a", light: "#ffffff" },
    });
  } catch (error) {
    return finish("FAILED", `QR generation failed: ${(error as Error).message}`);
  }

  const brandName = localized(content.brand.name, locale);
  const venueName = localized(content.event.venueName, locale);
  const venueAddress = localized(content.event.venueAddress, locale);
  const eventDate = formatEventDate(locale, settings.eventDate);
  const hours = ar ? event.visitHoursAr : event.visitHoursEn;
  const specialty = chefSpecialtyLabels[locale][payload.specialty] ?? payload.specialty;

  const labels = ar
    ? {
        eyebrow: "بطاقة الطاهي — ورشة المنيو السعودي",
        greeting: "مرحبًا",
        intro: `تم تسجيلك في ${copy.workshopName}. هذه بطاقتك كطاهي، وتقدر تفتحها وتحمّلها من الرابط أدناه.`,
        chefNumber: "رقم الطاهي",
        specialty: "التخصص",
        employer: "جهة العمل",
        origin: "قادم من",
        date: "تاريخ المنتدى",
        hours: "أوقات الزيارة العامة",
        venue: "المكان",
        button: "عرض بطاقة الطاهي",
        note: copy.cardNote,
        footer: "هذه رسالة آلية من منصة تسجيل منتدى مكة. يرجى عدم الرد عليها.",
        subject: `بطاقة الطاهي ${payload.chefNumber} — ورشة المنيو السعودي`,
      }
    : {
        eyebrow: "Chef card — Saudi Menu Workshop",
        greeting: "Hello",
        intro: `You are registered for the ${copy.workshopName}. This is your chef card; open or download it from the link below.`,
        chefNumber: "Chef number",
        specialty: "Specialty",
        employer: "Employer",
        origin: "Coming from",
        date: "Forum date",
        hours: "Public visit hours",
        venue: "Venue",
        button: "View the chef card",
        note: copy.cardNote,
        footer: "This is an automated message from the Makkah forum registration platform.",
        subject: `Your chef card ${payload.chefNumber} — Saudi Menu Workshop`,
      };

  const row = (label: string, value: string) => `
              <tr>
                <td style="padding:0 18px 14px;font-size:13px;color:#674e51;vertical-align:top;">${escapeHtml(label)}</td>
                <td style="padding:0 18px 14px;font-size:14px;line-height:1.7;font-weight:600;" align="${ar ? "left" : "right"}">${escapeHtml(value)}</td>
              </tr>`;

  const html = `<!doctype html>
<html lang="${locale}" dir="${ar ? "rtl" : "ltr"}">
<head><meta charset="utf-8" /><meta name="viewport" content="width=device-width, initial-scale=1" /><title>${escapeHtml(labels.subject)}</title></head>
<body style="margin:0;padding:0;background:#fbf0eb;font-family:'IBM Plex Sans Arabic','Segoe UI',Tahoma,Arial,sans-serif;color:#4f363a;">
  <table role="presentation" dir="${ar ? "rtl" : "ltr"}" width="100%" cellpadding="0" cellspacing="0" style="background:#fbf0eb;">
    <tr><td align="center" style="padding:24px 12px;">
      <table role="presentation" width="600" cellpadding="0" cellspacing="0" style="max-width:600px;width:100%;background:#ffffff;border:1px solid #e9d8d5;border-radius:18px;overflow:hidden;">
        <tr>
          <td bgcolor="#631429" style="background:#631429;padding:24px;" align="${ar ? "right" : "left"}">
            <img src="${escapeHtml(`${getSiteUrl()}/brand/marafid/logo-email-light.png`)}" width="220" height="54" alt="Marafid" style="display:block;width:220px;max-width:100%;height:auto;margin-bottom:16px;color:#ffffff;font-size:16px;" />
            <div style="color:#eeb49d;font-size:13px;font-weight:700;margin-bottom:5px;">${escapeHtml(labels.eyebrow)}</div>
            <div style="color:#ffffff;font-size:20px;font-weight:700;line-height:1.6;">${escapeHtml(brandName)}</div>
          </td>
        </tr>
        <tr><td style="height:4px;background:#eeb49d;font-size:0;line-height:0;">&nbsp;</td></tr>
        <tr>
          <td style="padding:24px;" align="${ar ? "right" : "left"}">
            <p style="margin:0 0 8px;font-size:15px;color:#674e51;">${escapeHtml(labels.greeting)}</p>
            <p style="margin:0 0 18px;font-size:19px;font-weight:700;">${escapeHtml(payload.fullName)}</p>
            <p style="margin:0 0 22px;font-size:15px;line-height:1.9;">${escapeHtml(labels.intro)}</p>
            <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#fbf0eb;border:1px solid #e9d8d5;border-radius:12px;padding:6px 0;margin-bottom:22px;">
              <tr><td colspan="2" style="padding:14px 18px 10px;font-size:14px;font-weight:700;color:#631429;">${escapeHtml(payload.chefNumber)}</td></tr>
              ${row(labels.specialty, specialty)}
              ${row(labels.employer, payload.company)}
              ${row(labels.origin, payload.origin)}
              ${row(labels.date, eventDate)}
              ${row(labels.hours, hours)}
              ${row(labels.venue, `${venueName} — ${venueAddress}`)}
            </table>
            <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="margin-bottom:18px;">
              <tr><td align="center">
                <a href="${escapeHtml(link)}" style="display:inline-block;background:#16224a;color:#ffffff;text-decoration:none;font-size:15px;font-weight:700;padding:14px 26px;border-radius:12px;">${escapeHtml(labels.button)}</a>
              </td></tr>
            </table>
            <p style="margin:0 0 14px;font-size:13px;line-height:1.8;color:#674e51;">${escapeHtml(labels.note)}</p>
            <p style="margin:0;font-size:12px;line-height:1.8;color:#8a7377;">${escapeHtml(labels.footer)}</p>
          </td>
        </tr>
      </table>
    </td></tr>
  </table>
</body>
</html>`;

  const text = ar
    ? `مرحبًا ${payload.fullName}\nتم تسجيلك في ${copy.workshopName}.\nرقم الطاهي: ${payload.chefNumber}\nالتخصص: ${specialty}\nجهة العمل: ${payload.company}\nقادم من: ${payload.origin}\nتاريخ المنتدى: ${eventDate}\nأوقات الزيارة العامة: ${hours}\nالمكان: ${venueName}\nعرض البطاقة: ${link}`
    : `Hello ${payload.fullName}\nYou are registered for the ${copy.workshopName}.\nChef number: ${payload.chefNumber}\nSpecialty: ${specialty}\nEmployer: ${payload.company}\nComing from: ${payload.origin}\nForum date: ${eventDate}\nPublic visit hours: ${hours}\nVenue: ${venueName}\nView the card: ${link}`;

  try {
    const response = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        from,
        to: [payload.email],
        reply_to: process.env.EMAIL_REPLY_TO || undefined,
        subject: labels.subject,
        html,
        text,
        attachments: [
          {
            filename: "chef-card-qr.png",
            content: qrBuffer.toString("base64"),
            content_type: "image/png",
            content_id: "chef-qr",
          },
        ],
      }),
      signal: AbortSignal.timeout(15_000),
    });

    const data = (await response.json().catch(() => ({}))) as {
      id?: string;
      message?: string;
      name?: string;
    };

    if (!response.ok || !data.id) {
      return finish("FAILED", `Resend ${response.status}: ${data.message ?? data.name ?? "unknown error"}`);
    }
    return finish("SENT");
  } catch (error) {
    return finish("FAILED", error instanceof Error ? error.message : "Unknown email error");
  }
}
