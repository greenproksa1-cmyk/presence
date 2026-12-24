import { getLocale } from "@/i18n/server";
import { requireAdmin } from "@/lib/session";
import { PasswordForm } from "./password-form";

export default async function PasswordPage() {
  await requireAdmin();
  return <PasswordForm locale={await getLocale()} />;
}
