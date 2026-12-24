"use client";

import { useActionState } from "react";
import { LockKeyhole } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Field, Input } from "@/components/ui/field";
import { changeAdminPassword } from "./actions";

const copy = {
  ar: {
    title: "تغيير كلمة المرور",
    description: "غيّر كلمة مرور حسابك في لوحة مرافد.",
    current: "كلمة المرور الحالية",
    next: "كلمة المرور الجديدة",
    confirm: "تأكيد كلمة المرور الجديدة",
    warning: "بعد الحفظ، سيُسجّل خروج حسابك من كل الأجهزة، بما فيها هذا الجهاز. احفظ كلمة المرور الجديدة قبل المتابعة.",
    hint: "استخدم ١٥ حرفًا على الأقل. يمكنك استعمال عبارة طويلة أو كلمة مرور من مدير كلمات المرور.",
    submit: "حفظ كلمة المرور وتسجيل الخروج",
    pending: "جارٍ الحفظ…",
    errors: {
      current: "كلمة المرور الحالية غير صحيحة.",
      length: "اختر كلمة مرور من ١٥ حرفًا على الأقل وبحجم لا يتجاوز ٧٢ بايت. إذا استخدمت حروفًا عربية أو رموزًا، قد تحتاج إلى تقصيرها.",
      different: "اختر كلمة مرور تختلف عن الحالية.",
      match: "كلمتا المرور الجديدتان غير متطابقتين.",
      limited: "محاولات كثيرة. انتظر حتى ١٥ دقيقة ثم حاول مرة أخرى.",
      session: "انتهت الجلسة أو تغيّرت كلمة المرور. افتح صفحة الدخول من جديد وحاول مرة أخرى.",
      system: "لم نتمكّن من تأكيد الحفظ. تحقق من كلمة المرور في صفحة الدخول قبل المحاولة من جديد.",
    },
  },
  en: {
    title: "Change password",
    description: "Change the password for your Marafid dashboard account.",
    current: "Current password",
    next: "New password",
    confirm: "Confirm new password",
    warning: "Saving signs your account out on all devices, including this one. Save your new password before continuing.",
    hint: "Use at least 15 characters. Try a passphrase or a password from your password manager.",
    submit: "Save password and sign out",
    pending: "Saving…",
    errors: {
      current: "The current password is incorrect.",
      length: "Use at least 15 characters and no more than 72 bytes. If you use non-ASCII letters or symbols, you may need a shorter password.",
      different: "Choose a password that differs from the current one.",
      match: "The new passwords do not match.",
      limited: "Too many attempts. Wait up to 15 minutes, then try again.",
      session: "Your session expired or the password changed. Open the sign-in page and try again.",
      system: "We could not confirm the change. Check your password on the sign-in page before trying again.",
    },
  },
};

export function PasswordForm({ locale }: { locale: keyof typeof copy }) {
  const labels = copy[locale];
  const [state, action, pending] = useActionState(changeAdminPassword, {});
  return (
    <div className="container-page py-6 sm:py-10">
      <div className="mx-auto max-w-lg space-y-5 rounded-2xl border border-border bg-white p-5 shadow-card sm:p-8">
        <header>
          <span className="mb-3 inline-flex h-10 w-10 items-center justify-center rounded-xl bg-navy-900 text-gold-300">
            <LockKeyhole className="h-5 w-5" aria-hidden="true" />
          </span>
          <h1 className="text-2xl font-bold text-navy-950">{labels.title}</h1>
          <p className="mt-1 text-sm leading-6 text-muted">{labels.description}</p>
        </header>
        <p id="password-signout" className="rounded-lg border border-gold-300 bg-cream-100 p-3 text-sm leading-6 text-navy-950">
          {labels.warning}
        </p>
        {state.error ? (
          <p role="alert" className="rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700">
            {labels.errors[state.error]}
          </p>
        ) : null}
        <form action={action} className="space-y-4" aria-describedby="password-signout">
          <Field label={labels.current} htmlFor="currentPassword" required>
            <Input id="currentPassword" name="currentPassword" type="password" dir="ltr" autoComplete="current-password" maxLength={128} required />
          </Field>
          <Field label={labels.next} htmlFor="newPassword" required>
            <Input id="newPassword" name="newPassword" type="password" dir="ltr" autoComplete="new-password" minLength={15} maxLength={72} aria-describedby="password-hint" required />
          </Field>
          <p id="password-hint" className="text-xs leading-5 text-muted">{labels.hint}</p>
          <Field label={labels.confirm} htmlFor="confirmPassword" required>
            <Input id="confirmPassword" name="confirmPassword" type="password" dir="ltr" autoComplete="new-password" minLength={15} maxLength={72} required />
          </Field>
          <Button type="submit" disabled={pending} className="w-full whitespace-normal px-3">
            {pending ? labels.pending : labels.submit}
          </Button>
        </form>
      </div>
    </div>
  );
}
