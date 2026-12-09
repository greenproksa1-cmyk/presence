/**
 * Single source of truth for event information.
 *
 * DATE: One day, Sunday 10 January 2027 (owner-confirmed Dec 9, 2026).
 * NOTE: expomakkah.com still says 10–12 January and must be corrected.
 * Change ONLY startDate/endDate/displayDate*
 * here and every page, ticket, email, calendar file, metadata and JSON-LD
 * updates automatically.
 *
 * BASE_PATH: When this deployment is mounted under a sub-path (e.g. /
 * on expomakkah.com) set `NEXT_PUBLIC_BASE_PATH=/`. When hosted on its own
 * domain leave empty. Every absolute URL (ticket QR, OG image, sitemap,
 * email links, API calls) must use this prefix so the main site can
 * rewrites requests to this project.
 */
export const event = {
  nameAr: "منتدى مكة للإعاشة والتموين الغذائي 2027",
  nameEn: "Makkah Food Catering and Supply Forum 2027",
  shortNameAr: "منتدى مكة للإعاشة والتموين",
  shortNameEn: "Makkah Food Catering and Supply Forum",
  venueAr: "هيلتون مكة للمؤتمرات",
  venueEn: "Hilton Makkah Convention Hall",
  cityAr: "مكة المكرمة",
  cityEn: "Makkah",
  countryAr: "المملكة العربية السعودية",
  countryEn: "Saudi Arabia",
  /** One-day forum: Sunday 10 January 2027. */
  startDate: "2027-01-10T09:00:00+03:00",
  endDate: "2027-01-10T18:00:00+03:00",
  displayDateAr: "الأحد 10 يناير 2027",
  displayDateEn: "Sunday 10 January 2027",
  doorsOpen: "09:00",
  timezone: "Asia/Riyadh",
  mainSiteUrl: "https://expomakkah.com/ar",
  /** Optional support contact. Hidden everywhere when empty. */
  supportEmail: process.env.SUPPORT_EMAIL?.trim() || "",
  supportPhone: process.env.SUPPORT_PHONE?.trim() || "",
  /** Optional map link. Falls back to venue search when not provided. */
  mapUrl:
    process.env.NEXT_PUBLIC_MAP_URL?.trim() ||
    "https://www.google.com/maps/search/?api=1&query=Hilton+Makkah+Convention+Hall",
  /** Base path for this deployment (empty when on own domain, "/"
   * when mounted under expomakkah.com). Used for links, QR codes,
   * assets, and emails so the vercel.app host never leaks. */
  basePath: process.env.NEXT_PUBLIC_BASE_PATH?.trim() || "",
} as const;

export const EVENT_TIMEZONE = event.timezone;
export const EVENT_START = new Date(event.startDate);
export const EVENT_END = new Date(event.endDate);
