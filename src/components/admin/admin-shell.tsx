import Image from "next/image";
import Link from "next/link";
import { LogOut } from "lucide-react";
import type { AuthUser } from "@/lib/session";
import type { Dictionary } from "@/i18n/dictionary";
import type { Locale } from "@/lib/types";
import { Badge } from "@/components/ui/card";
import { LanguageSwitch } from "@/components/site/language-switch";
import { AdminNav } from "@/components/admin/admin-nav";
import { signOutAction } from "@/app/admin/actions";

export interface AdminNavItem {
  href: string;
  label: string;
}

export function AdminShell({
  user,
  locale,
  dict,
  items,
  children,
}: {
  user: AuthUser;
  locale: Locale;
  dict: Dictionary;
  items: AdminNavItem[];
  children: React.ReactNode;
}) {
  return (
    <div className="flex min-h-screen flex-col">
      <header className="marafid-header sm:sticky sm:top-0 sm:z-40">
        <div className="container-page flex flex-wrap items-center justify-between gap-x-6 gap-y-3 py-4">
          <div className="flex min-w-0 flex-1 basis-full items-center gap-3 sm:basis-auto sm:gap-4">
            <Image
              src="/brand/marafid/logo-light.svg"
              alt={locale === "ar" ? "مرافد" : "Marafid"}
              width={654}
              height={159}
              unoptimized
              className="h-auto w-[8.5rem] shrink-0 sm:w-48"
            />
            <div className="flex min-w-0 flex-1 flex-wrap items-center gap-x-2 gap-y-1 sm:border-s sm:border-white/25 sm:ps-4">
              <div className="min-w-0">
                <p className="text-[0.88rem] font-bold text-white">{dict.admin.consoleLabel}</p>
                <p className="break-words text-[0.72rem]">{dict.admin.signedInAs}: {user.name}</p>
              </div>
              <Badge tone={user.role === "ADMIN" ? "gold" : "navy"}>
                {user.role === "ADMIN" ? dict.admin.staff.roleAdmin : dict.admin.staff.roleStaff}
              </Badge>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <LanguageSwitch locale={locale} label={dict.switchLabel} compact />
            <Link
              href="/"
              className="marafid-header-link"
            >
              {dict.auth.backToSite}
            </Link>
            {user.role === "ADMIN" ? (
              <Link href="/admin/account/password" className="marafid-header-link">
                {locale === "ar" ? "تغيير كلمة المرور" : "Change password"}
              </Link>
            ) : null}
            <form action={signOutAction}>
              <button
                type="submit"
                className="inline-flex items-center gap-1.5 rounded-lg border border-border-strong bg-white px-2.5 py-2 text-[0.78rem] font-semibold text-navy-800 transition-colors hover:border-red-200 hover:bg-red-50 hover:text-red-700"
              >
                <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
                {dict.nav.signOut}
              </button>
            </form>
          </div>
        </div>

        <div className="container-page">
          <AdminNav items={items} label={dict.admin.consoleLabel} />
        </div>
      </header>

      <main id="main" tabIndex={-1} className="flex-1">
        {children}
      </main>

      <footer className="border-t border-border py-4">
        <div className="container-page flex flex-wrap items-center justify-between gap-2 text-[0.7rem] text-muted-soft">
          <span>{dict.footer.builtNote}</span>
          <span>{dict.footer.accessNote}</span>
        </div>
      </footer>
    </div>
  );
}
