import { z } from "zod";
import { Prisma } from "@prisma/client";
import { prisma } from "@/lib/db";
import {
  encryptTicketToken,
  generateTicketToken,
  getSiteUrl,
  hashToken,
} from "@/lib/crypto";
import { isValidEmail, normalizeEmail } from "@/lib/email";
import { normalizePhone } from "@/lib/phone";
import { CHEF_SPECIALTY_KEYS, chefCopy, type ChefSpecialtyKey } from "@/lib/chef-copy";
import type { Locale } from "@/lib/types";

/**
 * Saudi Menu Workshop — chef registration.
 *
 * Deliberately separate from `registration-service.ts`: a chef is a workshop
 * participant, not a forum visitor. Chefs live in their own table, get their
 * own card and their own QR token, and never appear in the visitor lists,
 * exports or check-in flow.
 */

export const CHEF_NUMBER_PREFIX = "MFF-CHEF-2027";
const CHEF_COUNTRY_CODE = "SA";

export class DuplicateChefError extends Error {
  constructor() {
    super("duplicate_phone");
    this.name = "DuplicateChefError";
  }
}

export class ChefSystemError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "ChefSystemError";
  }
}

export interface ChefInput {
  fullName: string;
  company: string;
  origin: string;
  phone: string;
  email: string;
  specialty: ChefSpecialtyKey;
  locale: Locale;
}

/** Saudi mobile in E.164 (+9665XXXXXXXX), or an international number. */
export function normalizeChefPhone(raw: string): string | null {
  return normalizePhone(raw, CHEF_COUNTRY_CODE);
}

export function buildChefSchema(locale: Locale) {
  const messages = chefCopy[locale].errors;

  return z
    .object({
      fullName: z
        .string({ error: messages.nameRequired })
        .trim()
        .min(1, { error: messages.nameRequired })
        .min(3, { error: messages.nameLength })
        .max(120, { error: messages.nameLength }),
      company: z
        .string({ error: messages.companyRequired })
        .trim()
        .min(1, { error: messages.companyRequired })
        .min(2, { error: messages.companyRequired })
        .max(140, { error: messages.companyRequired }),
      origin: z
        .string({ error: messages.originRequired })
        .trim()
        .min(1, { error: messages.originRequired })
        .min(2, { error: messages.originRequired })
        .max(120, { error: messages.originRequired }),
      phone: z
        .string({ error: messages.phoneRequired })
        .trim()
        .min(1, { error: messages.phoneRequired })
        .max(40, { error: messages.phoneInvalid })
        .refine((value) => normalizeChefPhone(value) !== null, {
          error: messages.phoneInvalid,
        }),
      email: z
        .string({ error: messages.emailRequired })
        .trim()
        .min(1, { error: messages.emailRequired })
        .max(254, { error: messages.emailInvalid })
        .refine(isValidEmail, { error: messages.emailInvalid })
        .transform(normalizeEmail),
      specialty: z
        .string({ error: messages.specialtyInvalid })
        .refine(
          (value) => (CHEF_SPECIALTY_KEYS as readonly string[]).includes(value),
          { error: messages.specialtyInvalid },
        )
        .transform((value) => value as ChefSpecialtyKey),
      consent: z.preprocess(
        (value) => value === true || value === "true" || value === "on" || value === "1",
        z.literal(true, { error: messages.consentRequired }),
      ),
      locale: z.enum(["ar", "en"]).default(locale),
    })
    .superRefine((data, ctx) => {
      if (!normalizeChefPhone(data.phone)) {
        ctx.addIssue({ code: "custom", path: ["phone"], message: messages.phoneInvalid });
      }
    });
}

export function flattenChefErrors(error: z.ZodError): Record<string, string> {
  const result: Record<string, string> = {};
  for (const issue of error.issues) {
    const key = issue.path.join(".") || "form";
    if (!result[key]) result[key] = issue.message;
  }
  return result;
}

async function nextChefNumber(
  client: Prisma.TransactionClient | typeof prisma = prisma,
): Promise<string> {
  const rows = await client.$queryRaw<Array<{ nextval: bigint }>>`
    SELECT nextval('chef_number_seq') AS nextval
  `;
  const next = Number(rows[0]?.nextval ?? 0);
  if (!next) throw new ChefSystemError("Could not allocate a chef number.");
  return `${CHEF_NUMBER_PREFIX}-${String(next).padStart(5, "0")}`;
}

export interface CreatedChef {
  chefId: string;
  chefNumber: string;
  fullName: string;
  locale: Locale;
  token: string;
  createdAt: Date;
}

/**
 * Inserts the chef row and its card token in one transaction. A duplicate
 * mobile number is the only expected conflict and never overwrites a row.
 */
export async function createChefRegistration(input: ChefInput): Promise<CreatedChef> {
  const phoneNormalized = normalizeChefPhone(input.phone);
  if (!phoneNormalized) throw new ChefSystemError("Invalid phone number.");

  const token = generateTicketToken();
  const tokenHash = hashToken(token);
  const tokenCipher = encryptTicketToken(token);

  try {
    const created = await prisma.$transaction(async (tx) => {
      const chefNumber = await nextChefNumber(tx);
      return tx.chefRegistration.create({
        data: {
          chefNumber,
          fullName: input.fullName,
          email: input.email.trim(),
          emailNormalized: normalizeEmail(input.email),
          phone: input.phone.trim(),
          phoneNormalized,
          countryCode: CHEF_COUNTRY_CODE,
          company: input.company,
          origin: input.origin,
          specialty: input.specialty,
          locale: input.locale,
          consentAt: new Date(),
          status: "CONFIRMED",
          tokenHash,
          tokenCipher,
        },
      });
    });

    return {
      chefId: created.id,
      chefNumber: created.chefNumber,
      fullName: created.fullName,
      locale: created.locale === "en" ? "en" : "ar",
      token,
      createdAt: created.createdAt,
    };
  } catch (error) {
    if (
      error instanceof Prisma.PrismaClientKnownRequestError &&
      error.code === "P2002"
    ) {
      throw new DuplicateChefError();
    }
    console.error("[chef] registration failed", error);
    throw new ChefSystemError("Chef registration could not be completed.");
  }
}

export interface ChefCardView {
  id: string;
  chefNumber: string;
  fullName: string;
  email: string;
  phone: string;
  company: string;
  origin: string;
  specialty: ChefSpecialtyKey;
  locale: Locale;
  status: "CONFIRMED" | "CANCELLED";
  issuedAt: Date;
  createdAt: Date;
}

export async function getChefByRawToken(token: string): Promise<ChefCardView | null> {
  if (!token) return null;
  const row = await prisma.chefRegistration.findUnique({
    where: { tokenHash: hashToken(token) },
    select: {
      id: true,
      chefNumber: true,
      fullName: true,
      email: true,
      phone: true,
      company: true,
      origin: true,
      specialty: true,
      locale: true,
      status: true,
      issuedAt: true,
      createdAt: true,
    },
  });
  if (!row) return null;

  return {
    ...row,
    specialty: row.specialty as ChefSpecialtyKey,
    locale: row.locale === "en" ? "en" : "ar",
    status: row.status === "CANCELLED" ? "CANCELLED" : "CONFIRMED",
  };
}

/** Absolute link to the chef card, used for the QR code and sharing. */
export function chefCardUrl(token: string, locale: Locale = "ar"): string {
  return `${getSiteUrl()}/${locale}/chefs/ticket/${token}`;
}
