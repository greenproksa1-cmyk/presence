import { createHmac } from "node:crypto";
import { cookies } from "next/headers";
import { getSessionSecret } from "@/lib/crypto";

/**
 * Short-lived, HttpOnly hand-off between the chef registration action and the
 * chef success page, mirroring `recent-ticket.ts` so the raw card token never
 * appears in the browser URL, history or analytics.
 */
const COOKIE = "mff_recent_chef_card";
const MAX_AGE_SECONDS = 30 * 60;

export interface RecentChefCard {
  token: string;
  chefId: string;
  createdAt: number;
}

function sign(value: string): string {
  return createHmac("sha256", getSessionSecret()).update(value).digest("base64url");
}

export async function setRecentChefCard(card: RecentChefCard): Promise<void> {
  const payload = Buffer.from(JSON.stringify(card), "utf8").toString("base64url");
  const jar = await cookies();
  jar.set(COOKIE, `${payload}.${sign(payload)}`, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: MAX_AGE_SECONDS,
  });
}

export async function getRecentChefCard(): Promise<RecentChefCard | null> {
  const jar = await cookies();
  const raw = jar.get(COOKIE)?.value;
  if (!raw) return null;
  const index = raw.lastIndexOf(".");
  if (index < 1) return null;
  const payload = raw.slice(0, index);
  const signature = raw.slice(index + 1);
  const expected = sign(payload);
  if (signature.length !== expected.length) return null;
  let mismatch = 0;
  for (let i = 0; i < expected.length; i += 1) {
    mismatch |= expected.charCodeAt(i) ^ signature.charCodeAt(i);
  }
  if (mismatch !== 0) return null;

  try {
    const parsed = JSON.parse(
      Buffer.from(payload, "base64url").toString("utf8"),
    ) as Partial<RecentChefCard>;
    if (
      typeof parsed.token !== "string" ||
      typeof parsed.chefId !== "string" ||
      typeof parsed.createdAt !== "number"
    ) {
      return null;
    }
    if (Date.now() - parsed.createdAt > MAX_AGE_SECONDS * 1000) return null;
    return { token: parsed.token, chefId: parsed.chefId, createdAt: parsed.createdAt };
  } catch {
    return null;
  }
}
