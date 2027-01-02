import Link from "next/link";
import type { ReactNode } from "react";
import { ArrowLeft, ArrowUpRight, CalendarCheck, ChefHat, FileText, Users } from "lucide-react";
import { getDictionary } from "@/i18n";
import { getLocale } from "@/i18n/server";
import { requireAdmin } from "@/lib/session";
import { prisma } from "@/lib/db";
import { chefSpecialtyLabels } from "@/lib/chef-copy";
import { Badge, Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";

export const dynamic = "force-dynamic";

const MAROON = "#631429";
const GREEN = "#017C64";
const ORANGE = "#D1693A";
const LINE = "#EFE1DA";

const copy = {
  ar: {
    visitorsKicker: "الزوار",
    visitorsTitle: "المسجّلون من الزوار",
    visitorsUnit: "تسجيل زائر",
    chefsKicker: "الطهاة",
    chefsTitle: "المسجّلون من الطهاة",
    chefsUnit: "تسجيل طاهٍ",
    confirmed: "مؤكد",
    cancelled: "ملغى",
    attended: "حضر",
    cardsSent: "وصلتهم البطاقة",
    attendance: "نسبة الحضور",
    attendanceHint: "الزوار الذين سُجّل حضورهم عند البوابة",
    attendedOf: (a: number, b: number) => `حضر ${a} من أصل ${b}`,
    absent: (n: number) => `لم يحضر بعد ${n}`,
    cardsProgress: (a: number, b: number) => `إرسال البطاقات ${a} من ${b}`,
    viewVisitors: "عرض التسجيلات",
    viewChefs: "عرض الطهاة",
    exhibitorsTitle: "بطاقات العارضين",
    exhibitorsHint: "جاهزة للطباعة بمقاس 9×13 سم",
    exhibitorsTotal: "إجمالي العارضين",
    exhibitorsPrint: "بطاقات قابلة للطباعة",
    quickTitle: "إجراءات سريعة",
    quickHint: "أكثر ما تحتاجه أثناء التشغيل",
    quickCheckIn: "تسجيل الحضور",
    quickReports: "التقارير",
    quickRegistrations: "التسجيلات",
    quickChefs: "الطهاة",
    recentVisitors: "أحدث تسجيلات الزوار",
    recentChefs: "أحدث تسجيلات الطهاة",
    colName: "الاسم",
    colCompany: "جهة العمل",
    colSpecialty: "التخصص",
    colAttendance: "الحضور",
    colCard: "البطاقة",
    attendedYes: "حضر",
    attendedNo: "لم يحضر",
    cardSent: "أُرسلت",
    cardPending: "بالانتظار",
    loadError:
      "تعذّر تحميل الأرقام الآن بسبب مشكلة اتصال مؤقتة. البيانات موجودة ولم تُفقد، حدّث الصفحة بعد قليل.",
    retry: "إعادة المحاولة",
  },
  en: {
    visitorsKicker: "Visitors",
    visitorsTitle: "Visitor registrations",
    visitorsUnit: "visitor registrations",
    chefsKicker: "Chefs",
    chefsTitle: "Chef registrations",
    chefsUnit: "chef registrations",
    confirmed: "Confirmed",
    cancelled: "Cancelled",
    attended: "Checked in",
    cardsSent: "Card delivered",
    attendance: "Attendance rate",
    attendanceHint: "Visitors checked in at the gate",
    attendedOf: (a: number, b: number) => `${a} of ${b} checked in`,
    absent: (n: number) => `${n} not yet`,
    cardsProgress: (a: number, b: number) => `Cards sent ${a} of ${b}`,
    viewVisitors: "View registrations",
    viewChefs: "View chefs",
    exhibitorsTitle: "Exhibitor badges",
    exhibitorsHint: "Ready to print at 9 × 13 cm",
    exhibitorsTotal: "Exhibitors",
    exhibitorsPrint: "Printable badges",
    quickTitle: "Quick actions",
    quickHint: "What the team needs during the event",
    quickCheckIn: "Check-in",
    quickReports: "Reports",
    quickRegistrations: "Registrations",
    quickChefs: "Chefs",
    recentVisitors: "Latest visitor registrations",
    recentChefs: "Latest chef registrations",
    colName: "Name",
    colCompany: "Company",
    colSpecialty: "Specialty",
    colAttendance: "Check-in",
    colCard: "Card",
    attendedYes: "Checked in",
    attendedNo: "Not yet",
    cardSent: "Sent",
    cardPending: "Pending",
    loadError:
      "Figures could not be loaded right now because of a temporary connection problem. The data is safe; refresh in a moment.",
    retry: "Retry",
  },
} as const;

async function loadDashboard() {
  // Everything the page needs, in one parallel round instead of a chain of
  // awaits: on a database that is a network hop away, each extra sequential
  // query is a full round trip on the page's critical path.
  const [visitorStatus, checkedIn, recentVisitors, chefStatus, chefCardsSent, recentChefs, exhibitors] =
    await Promise.all([
      prisma.registration.groupBy({ by: ["status"], _count: { _all: true } }),
      prisma.checkIn.count(),
      prisma.registration.findMany({
        orderBy: { createdAt: "desc" },
        take: 5,
        select: {
          id: true,
          fullName: true,
          company: true,
          registrationNumber: true,
          checkIn: { select: { checkedInAt: true } },
        },
      }),
      prisma.chefRegistration.groupBy({ by: ["status"], _count: { _all: true } }),
      prisma.chefRegistration.count({ where: { emailStatus: "SENT" } }),
      prisma.chefRegistration.findMany({
        orderBy: { createdAt: "desc" },
        take: 5,
        select: {
          id: true,
          fullName: true,
          chefNumber: true,
          specialty: true,
          status: true,
          emailStatus: true,
        },
      }),
      prisma.exhibitor.count(),
    ]);

  const sum = (rows: { _count: { _all: number } }[]) =>
    rows.reduce((total, row) => total + row._count._all, 0);
  const countFor = (rows: { status: string; _count: { _all: number } }[], status: string) =>
    rows.find((row) => row.status === status)?._count._all ?? 0;

  return {
    visitors: {
      total: sum(visitorStatus),
      confirmed: countFor(visitorStatus, "CONFIRMED"),
      cancelled: countFor(visitorStatus, "CANCELLED"),
      checkedIn,
    },
    chefs: {
      total: sum(chefStatus),
      confirmed: countFor(chefStatus, "CONFIRMED"),
      cancelled: countFor(chefStatus, "CANCELLED"),
      cardsSent: chefCardsSent,
    },
    recentVisitors,
    recentChefs,
    exhibitors,
  };
}

export default async function AdminDashboardPage() {
  await requireAdmin();
  const locale = await getLocale();
  const dict = getDictionary(locale);
  const t = copy[locale];

  let data: Awaited<ReturnType<typeof loadDashboard>> | null = null;
  try {
    data = await loadDashboard();
  } catch (error) {
    console.error("[admin/dashboard] query failed", error);
  }
  const loadFailed = data === null;

  const visitors = data?.visitors ?? { total: 0, confirmed: 0, cancelled: 0, checkedIn: 0 };
  const chefs = data?.chefs ?? { total: 0, confirmed: 0, cancelled: 0, cardsSent: 0 };
  const rate = visitors.total > 0 ? Math.round((visitors.checkedIn / visitors.total) * 100) : 0;

  return (
    <div className="container-page space-y-[18px] py-6 sm:py-8">
      <header className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-navy-950">{dict.admin.dashboard.title}</h1>
          <p className="mt-1 text-sm text-muted">{dict.admin.dashboard.subtitle}</p>
        </div>
        <div className="flex gap-2">
          <Button asChild variant="gold" size="sm">
            <Link href="/admin/check-in">{dict.admin.dashboard.openCheckIn}</Link>
          </Button>
          <Button asChild variant="outline" size="sm">
            <Link href="/api/admin/export?type=registrations">{dict.admin.dashboard.exportData}</Link>
          </Button>
        </div>
      </header>

      {loadFailed ? (
        <Card className="border-red-200 bg-red-50 p-4">
          <p className="text-sm font-semibold text-red-800">{t.loadError}</p>
          <Button asChild variant="outline" size="sm" className="mt-3">
            <a href="/admin/dashboard">{t.retry}</a>
          </Button>
        </Card>
      ) : null}

      {/* two counters, one per stream */}
      <section className="grid gap-[18px] lg:grid-cols-2">
        <CounterPanel
          accent={MAROON}
          tint="#F6E7EC"
          icon={<Users className="h-5 w-5" aria-hidden="true" />}
          kicker={t.visitorsKicker}
          title={t.visitorsTitle}
          total={visitors.total}
          unit={t.visitorsUnit}
          stats={[
            { label: t.confirmed, value: visitors.confirmed },
            { label: t.cancelled, value: visitors.cancelled },
            { label: t.attended, value: visitors.checkedIn },
          ]}
          progress={rate}
          progressLabel={t.attendance}
          progressValue={`${rate}%`}
          href="/admin/registrations"
          hrefLabel={t.viewVisitors}
        />

        <CounterPanel
          accent={GREEN}
          tint="#E4F2ED"
          icon={<ChefHat className="h-5 w-5" aria-hidden="true" />}
          kicker={t.chefsKicker}
          title={t.chefsTitle}
          total={chefs.total}
          unit={t.chefsUnit}
          stats={[
            { label: t.confirmed, value: chefs.confirmed },
            { label: t.cancelled, value: chefs.cancelled },
            { label: t.cardsSent, value: chefs.cardsSent },
          ]}
          progress={chefs.total > 0 ? Math.round((chefs.cardsSent / chefs.total) * 100) : 0}
          progressLabel={t.cardsSent}
          progressValue={`${chefs.cardsSent} / ${chefs.total}`}
          href="/admin/chefs"
          hrefLabel={t.viewChefs}
        />
      </section>

      {/* attendance, exhibitors, shortcuts */}
      <section className="grid gap-[18px] lg:grid-cols-[1.4fr_1fr_1fr]">
        <Card className="rounded-[18px] border border-[#EFE1DA] bg-white p-[18px] shadow-none">
          <h2 className="text-[13.5px] font-bold text-navy-950">{t.attendance}</h2>
          <p className="mt-1 text-[11.5px] text-muted">{t.attendanceHint}</p>
          <div className="mt-3 flex items-center gap-4">
            <div
              className="grid h-[74px] w-[74px] shrink-0 place-items-center rounded-full"
              style={{
                background: `conic-gradient(${ORANGE} 0 ${rate}%, #F4E6E0 ${rate}% 100%)`,
              }}
            >
              <span className="grid h-14 w-14 place-items-center rounded-full bg-white text-[15px] font-bold tabular-nums text-navy-950">
                {rate}%
              </span>
            </div>
            <div className="text-[12px] leading-7 text-muted">
              <span className="block font-semibold text-navy-950">{t.attendedOf(visitors.checkedIn, visitors.total)}</span>
              <span className="block">{t.absent(Math.max(0, visitors.total - visitors.checkedIn))}</span>
            </div>
          </div>
        </Card>

        <Card className="rounded-[18px] border border-[#EFE1DA] bg-white p-[18px] shadow-none">
          <h2 className="text-[13.5px] font-bold text-navy-950">{t.exhibitorsTitle}</h2>
          <p className="mt-1 text-[11.5px] text-muted">{t.exhibitorsHint}</p>
          <dl className="mt-3">
            <div className="flex items-baseline justify-between border-t border-[#F7EDE8] py-2 text-[12.5px] text-muted">
              <dt>{t.exhibitorsTotal}</dt>
              <dd className="text-lg font-bold tabular-nums text-navy-950">{data?.exhibitors ?? 0}</dd>
            </div>
            <div className="flex items-baseline justify-between border-t border-[#F7EDE8] py-2 text-[12.5px] text-muted">
              <dt>{t.exhibitorsPrint}</dt>
              <dd className="text-lg font-bold tabular-nums text-navy-950">{data?.exhibitors ?? 0}</dd>
            </div>
          </dl>
        </Card>

        <Card className="rounded-[18px] border border-[#EFE1DA] bg-white p-[18px] shadow-none">
          <h2 className="text-[13.5px] font-bold text-navy-950">{t.quickTitle}</h2>
          <p className="mt-1 text-[11.5px] text-muted">{t.quickHint}</p>
          <div className="mt-3 grid grid-cols-2 gap-2.5">
            {[
              { href: "/admin/check-in", label: t.quickCheckIn, icon: <CalendarCheck className="h-4 w-4" /> },
              { href: "/admin/reports", label: t.quickReports, icon: <FileText className="h-4 w-4" /> },
              { href: "/admin/registrations", label: t.quickRegistrations, icon: <Users className="h-4 w-4" /> },
              { href: "/admin/chefs", label: t.quickChefs, icon: <ChefHat className="h-4 w-4" /> },
            ].map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className="flex items-center gap-2 rounded-xl border border-[#EFE1DA] bg-[#FFFDFC] px-3 py-2.5 text-[12px] font-semibold text-navy-950 transition hover:border-[#E2CFC7]"
              >
                <span className="text-[#631429]">{item.icon}</span>
                {item.label}
              </Link>
            ))}
          </div>
        </Card>
      </section>

      {/* latest activity, one table per stream */}
      <section className="grid gap-[18px] lg:grid-cols-2">
        <Card className="overflow-hidden rounded-[18px] border border-[#EFE1DA] bg-white shadow-none">
          <div className="flex items-center justify-between border-b border-[#EFE1DA] px-5 py-3.5">
            <h2 className="text-[13.5px] font-bold text-navy-950">{t.recentVisitors}</h2>
            <Link href="/admin/registrations" className="inline-flex items-center gap-1 text-[12px] font-bold text-[#631429]">
              {dict.admin.dashboard.viewAll}
              <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
            </Link>
          </div>
          {data && data.recentVisitors.length > 0 ? (
            <table className="w-full">
              <thead>
                <tr className="bg-[#FFFBF9]">
                  <th className="px-5 py-2.5 text-start text-[10.5px] font-semibold text-muted">{t.colName}</th>
                  <th className="px-5 py-2.5 text-start text-[10.5px] font-semibold text-muted">{t.colCompany}</th>
                  <th className="px-5 py-2.5 text-start text-[10.5px] font-semibold text-muted">{t.colAttendance}</th>
                </tr>
              </thead>
              <tbody>
                {data.recentVisitors.map((row) => (
                  <tr key={row.id} className="border-t border-[#F7EDE8]">
                    <td className="px-5 py-2.5">
                      <Link href={`/admin/registrations/${row.id}`} className="text-[12.5px] font-semibold text-navy-950 hover:text-[#631429]">
                        {row.fullName}
                      </Link>
                      <span className="block font-mono text-[10.5px] text-muted" dir="ltr">
                        {row.registrationNumber}
                      </span>
                    </td>
                    <td className="px-5 py-2.5 text-[12.5px] text-muted">{row.company}</td>
                    <td className="px-5 py-2.5">
                      <Badge tone={row.checkIn ? "success" : "neutral"}>
                        {row.checkIn ? t.attendedYes : t.attendedNo}
                      </Badge>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          ) : (
            <p className="p-5 text-sm text-muted">{dict.admin.dashboard.empty}</p>
          )}
        </Card>

        <Card className="overflow-hidden rounded-[18px] border border-[#EFE1DA] bg-white shadow-none">
          <div className="flex items-center justify-between border-b border-[#EFE1DA] px-5 py-3.5">
            <h2 className="text-[13.5px] font-bold text-navy-950">{t.recentChefs}</h2>
            <Link href="/admin/chefs" className="inline-flex items-center gap-1 text-[12px] font-bold text-[#017C64]">
              {dict.admin.dashboard.viewAll}
              <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
            </Link>
          </div>
          {data && data.recentChefs.length > 0 ? (
            <table className="w-full">
              <thead>
                <tr className="bg-[#FFFBF9]">
                  <th className="px-5 py-2.5 text-start text-[10.5px] font-semibold text-muted">{t.colName}</th>
                  <th className="px-5 py-2.5 text-start text-[10.5px] font-semibold text-muted">{t.colSpecialty}</th>
                  <th className="px-5 py-2.5 text-start text-[10.5px] font-semibold text-muted">{t.colCard}</th>
                </tr>
              </thead>
              <tbody>
                {data.recentChefs.map((row) => (
                  <tr key={row.id} className="border-t border-[#F7EDE8]">
                    <td className="px-5 py-2.5">
                      <Link href="/admin/chefs" className="text-[12.5px] font-semibold text-navy-950 hover:text-[#017C64]">
                        {row.fullName}
                      </Link>
                      <span className="block font-mono text-[10.5px] text-muted" dir="ltr">
                        {row.chefNumber}
                      </span>
                    </td>
                    <td className="px-5 py-2.5 text-[12.5px] text-muted">
                      {chefSpecialtyLabels[locale][row.specialty] ?? row.specialty}
                    </td>
                    <td className="px-5 py-2.5">
                      <Badge tone={row.emailStatus === "SENT" ? "success" : "neutral"}>
                        {row.emailStatus === "SENT" ? t.cardSent : t.cardPending}
                      </Badge>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          ) : (
            <p className="p-5 text-sm text-muted">{dict.admin.dashboard.empty}</p>
          )}
        </Card>
      </section>
    </div>
  );
}

function CounterPanel({
  accent,
  tint,
  icon,
  kicker,
  title,
  total,
  unit,
  stats,
  progress,
  progressLabel,
  progressValue,
  href,
  hrefLabel,
}: {
  accent: string;
  tint: string;
  icon: ReactNode;
  kicker: string;
  title: string;
  total: number;
  unit: string;
  stats: { label: string; value: number }[];
  progress: number;
  progressLabel: string;
  progressValue: string;
  href: string;
  hrefLabel: string;
}) {
  const clamped = Math.min(100, Math.max(0, progress));
  return (
    <div className="relative overflow-hidden rounded-[18px] border border-[#EFE1DA] bg-white shadow-[0_1px_2px_rgba(99,20,41,0.04)]">
      <span className="absolute inset-x-0 top-0 h-1" style={{ backgroundColor: accent }} aria-hidden="true" />
      <div className="p-5 pb-4">
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-3">
            <span className="flex h-11 w-11 items-center justify-center rounded-[13px]" style={{ backgroundColor: tint, color: accent }}>
              {icon}
            </span>
            <div>
              <p className="text-[11px] font-bold uppercase tracking-[0.12em]" style={{ color: accent }}>
                {kicker}
              </p>
              <p className="mt-0.5 text-[15px] font-bold text-navy-950">{title}</p>
            </div>
          </div>
        </div>

        <div className="mt-3.5 flex items-baseline gap-2">
          <span className="text-[46px] font-bold leading-none tracking-[-1px] tabular-nums text-navy-950">{total}</span>
          <span className="text-[12.5px] text-muted">{unit}</span>
        </div>

        <div className="mt-4 grid grid-cols-3 border-t border-[#EFE1DA] pt-3.5">
          {stats.map((stat, index) => (
            <div
              key={stat.label}
              className={index === 0 ? "" : "border-s border-[#EFE1DA] ps-3.5"}
            >
              <p className="text-[19px] font-bold tabular-nums text-navy-950">{stat.value}</p>
              <p className="mt-1 text-[11.5px] text-muted">{stat.label}</p>
            </div>
          ))}
        </div>

        <div className="mt-4 h-[7px] overflow-hidden rounded-full bg-[#F4E6E0]">
          <span
            className="block h-full rounded-full"
            style={{ width: `${clamped}%`, background: `linear-gradient(90deg, ${accent}, ${accent}99)` }}
          />
        </div>
        <div className="mt-3 flex items-center justify-between">
          <span className="text-[12px] text-muted">
            {progressLabel} <span className="font-semibold tabular-nums text-navy-950">{progressValue}</span>
          </span>
          <Link href={href} className="inline-flex items-center gap-1 text-[12.5px] font-bold" style={{ color: accent }}>
            {hrefLabel}
            <ArrowLeft className="h-3.5 w-3.5 ltr:rotate-180" aria-hidden="true" />
          </Link>
        </div>
      </div>
    </div>
  );
}
