"use client";

import { startTransition, useActionState, useEffect, useRef, useState, type FormEvent } from "react";
import Link from "next/link";
import { AlertCircle, Ticket, LockKeyhole } from "lucide-react";
import { registerChefAction } from "@/app/(site)/[locale]/chefs/register/actions";
import { initialChefState, type ChefActionState } from "@/lib/chef-state";
import { CHEF_SPECIALTY_KEYS, chefSpecialtyLabels, type ChefCopy } from "@/lib/chef-copy";
import type { Locale } from "@/lib/types";
import { Field, Input, Select } from "@/components/ui/field";
import { Button } from "@/components/ui/button";
import { TurnstileWidget } from "@/components/site/turnstile-widget";
import { cn } from "@/lib/format";

export function ChefRegistrationForm({
  locale,
  copy,
  turnstileSiteKey,
}: {
  locale: Locale;
  copy: ChefCopy;
  turnstileSiteKey: string | null;
}) {
  const [state, action, pending] = useActionState<ChefActionState, FormData>(
    registerChefAction,
    initialChefState,
  );
  const [turnstileNonce, setTurnstileNonce] = useState(0);
  const formRef = useRef<HTMLFormElement>(null);
  const errorRef = useRef<HTMLDivElement>(null);
  const startedAt = useRef(0);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    startedAt.current = Date.now();
    const timer = window.setTimeout(() => setReady(true), 2100);
    return () => window.clearTimeout(timer);
  }, []);

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!ready || pending) return;
    const data = new FormData(event.currentTarget);
    data.set("startedAt", String(startedAt.current));
    startTransition(() => action(data));
  }

  useEffect(() => {
    if (!state.formError && !state.fieldErrors) return;
    const firstInvalid = formRef.current?.querySelector<HTMLElement>("[aria-invalid='true']");
    if (firstInvalid) {
      firstInvalid.focus({ preventScroll: true });
      firstInvalid.scrollIntoView({ behavior: "smooth", block: "center" });
    } else {
      errorRef.current?.focus({ preventScroll: true });
      errorRef.current?.scrollIntoView({ behavior: "smooth", block: "center" });
    }

    if (!turnstileSiteKey) return;
    const timer = window.setTimeout(() => {
      setTurnstileNonce((value) => value + 1);
    }, 0);
    return () => window.clearTimeout(timer);
  }, [state, turnstileSiteKey]);

  const errors = state.fieldErrors ?? {};
  const hasErrors = Object.keys(errors).length > 0;
  const summary =
    state.formError ||
    (hasErrors
      ? locale === "ar"
        ? "راجع الحقول المعلّمة أدناه وحاول مرة أخرى."
        : "Check the marked fields below and try again."
      : undefined);
  const retained =
    locale === "ar"
      ? "بياناتك المدخلة ما زالت في النموذج. لا تحتاج إلى تحديث الصفحة."
      : "Your entries are still here. You do not need to refresh the page.";
  const specialtyLabels = chefSpecialtyLabels[locale];

  return (
    <form
      ref={formRef}
      method="post"
      onSubmit={submit}
      noValidate
      className="relative"
      aria-describedby={summary ? "chef-registration-error" : undefined}
      aria-busy={pending}
    >
      <input type="hidden" name="locale" value={locale} />
      <div className="sr-only absolute -left-[9999px] top-auto h-px w-px overflow-hidden" aria-hidden="true">
        <label htmlFor="chef-website">Website</label>
        <input id="chef-website" name="website" type="text" tabIndex={-1} autoComplete="off" />
      </div>

      <noscript>
        <p className="mb-4 text-sm text-muted">
          {locale === "ar" ? "فعّل JavaScript لإرسال النموذج." : "Enable JavaScript to submit this form."}
        </p>
      </noscript>

      {summary ? (
        <div
          ref={errorRef}
          id="chef-registration-error"
          role="alert"
          tabIndex={-1}
          className="mb-6 flex items-start gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-[0.85rem] leading-6 text-red-800"
        >
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
          <div>
            <p className="font-semibold">{summary}</p>
            <p className="mt-1">{retained}</p>
            {state.code === "duplicate" ? (
              <p className="mt-1 text-red-700">{copy.errors.duplicatePhone}</p>
            ) : null}
          </div>
        </div>
      ) : null}

      <div className="space-y-8">
        <section aria-labelledby="chef-personal-heading">
          <div className="mb-4 flex items-center gap-2.5">
            <span className="flex h-7 w-7 items-center justify-center rounded-full bg-navy-900 text-[0.72rem] font-bold text-white">
              1
            </span>
            <h2 id="chef-personal-heading" className="text-[1.02rem] font-bold text-navy-900">
              {copy.personalSection}
            </h2>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <Field
              label={copy.fullName}
              htmlFor="chef-fullName"
              required
              error={errors.fullName}
              className="sm:col-span-2"
            >
              <Input
                id="chef-fullName"
                name="fullName"
                autoComplete="name"
                placeholder={copy.fullNamePlaceholder}
                maxLength={120}
                invalid={Boolean(errors.fullName)}
                aria-describedby={errors.fullName ? "chef-fullName-error" : undefined}
                required
              />
            </Field>

            <Field label={copy.phone} htmlFor="chef-phone" required error={errors.phone} hint={copy.phoneHint}>
              <Input
                id="chef-phone"
                name="phone"
                type="tel"
                inputMode="tel"
                autoComplete="tel"
                dir="ltr"
                placeholder={copy.phonePlaceholder}
                maxLength={40}
                invalid={Boolean(errors.phone)}
                aria-describedby={errors.phone ? "chef-phone-error" : "chef-phone-hint"}
                required
              />
            </Field>

            <Field label={copy.email} htmlFor="chef-email" required error={errors.email}>
              <Input
                id="chef-email"
                name="email"
                type="email"
                inputMode="email"
                autoComplete="email"
                dir="ltr"
                placeholder={copy.emailPlaceholder}
                maxLength={254}
                invalid={Boolean(errors.email)}
                aria-describedby={errors.email ? "chef-email-error" : undefined}
                required
              />
            </Field>
          </div>
        </section>

        <div className="hairline" />

        <section aria-labelledby="chef-work-heading">
          <div className="mb-4 flex items-center gap-2.5">
            <span className="flex h-7 w-7 items-center justify-center rounded-full bg-navy-900 text-[0.72rem] font-bold text-white">
              2
            </span>
            <h2 id="chef-work-heading" className="text-[1.02rem] font-bold text-navy-900">
              {copy.workSection}
            </h2>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <Field
              label={copy.company}
              htmlFor="chef-company"
              required
              error={errors.company}
              className="sm:col-span-2"
            >
              <Input
                id="chef-company"
                name="company"
                autoComplete="organization"
                placeholder={copy.companyPlaceholder}
                maxLength={140}
                invalid={Boolean(errors.company)}
                aria-describedby={errors.company ? "chef-company-error" : undefined}
                required
              />
            </Field>

            <Field label={copy.origin} htmlFor="chef-origin" required error={errors.origin} hint={copy.originHint}>
              <Input
                id="chef-origin"
                name="origin"
                placeholder={copy.originPlaceholder}
                maxLength={120}
                invalid={Boolean(errors.origin)}
                aria-describedby={errors.origin ? "chef-origin-error" : "chef-origin-hint"}
                required
              />
            </Field>

            <Field label={copy.specialty} htmlFor="chef-specialty" required error={errors.specialty}>
              <Select
                id="chef-specialty"
                name="specialty"
                defaultValue=""
                invalid={Boolean(errors.specialty)}
                aria-describedby={errors.specialty ? "chef-specialty-error" : undefined}
                required
              >
                <option value="">{copy.specialtyPlaceholder}</option>
                {CHEF_SPECIALTY_KEYS.map((key) => (
                  <option key={key} value={key}>
                    {specialtyLabels[key]}
                  </option>
                ))}
              </Select>
            </Field>
          </div>
        </section>
      </div>

      <div className="mt-8 rounded-xl border border-border bg-cream-50 p-4">
        <label htmlFor="chef-consent" className="flex cursor-pointer items-start gap-3">
          <input
            id="chef-consent"
            name="consent"
            type="checkbox"
            value="true"
            className="mt-0.5 h-4 w-4 shrink-0 rounded border-border-strong accent-gold-500"
            aria-invalid={Boolean(errors.consent) || undefined}
            aria-describedby={errors.consent ? "chef-consent-error" : undefined}
            required
          />
          <span className="text-[0.8rem] leading-6 text-muted">
            {copy.consent}{" "}
            <Link
              href={`/${locale}/privacy`}
              className="font-semibold text-navy-800 underline underline-offset-4 hover:text-gold-700"
              target="_blank"
            >
              {copy.privacyLink}
            </Link>
          </span>
        </label>
        {errors.consent ? (
          <p id="chef-consent-error" className="mt-2 ps-7 text-xs font-medium text-red-600" role="alert">
            {errors.consent}
          </p>
        ) : null}
      </div>

      {turnstileSiteKey ? (
        <div className="mt-5">
          <TurnstileWidget key={turnstileNonce} siteKey={turnstileSiteKey} language={locale} />
        </div>
      ) : null}

      <div className="mt-6">
        <Button
          type="submit"
          variant="gold"
          size="lg"
          disabled={!ready || pending}
          className={cn("h-12 w-full gap-2 text-[0.95rem]", pending && "cursor-wait")}
        >
          <Ticket className="h-4.5 w-4.5" aria-hidden="true" />
          {pending ? copy.submitting : copy.submit}
        </Button>
        <p className="mt-3 flex items-center justify-center gap-1.5 text-center text-[0.7rem] text-muted-soft">
          <LockKeyhole className="h-3.5 w-3.5 text-gold-600" aria-hidden="true" />
          {copy.secureNote}
        </p>
      </div>
    </form>
  );
}
