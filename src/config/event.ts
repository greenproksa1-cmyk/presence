/**
 * Single source of truth for event information.
 *
 * DATE: Sunday 10 through Tuesday 12 January 2027, inclusive.
 * Public dates describe the event window; the daily visitor hours are
 * published separately as `visitHoursAr` / `visitHoursEn` and are the same
 * on every one of the three days.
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
  /** Published opening date; the start instant also drives the countdown. */
  startDate: "2027-01-10T09:00:00+03:00",
  /** Last published calendar day; no closing hour is implied. */
  endDate: "2027-01-12T00:00:00+03:00",
  displayDateAr: "من 10 إلى 12 يناير 2027",
  displayDateEn: "10–12 January 2027",
  doorsOpen: "09:00",
  /** Published visitor hours — identical on all three forum days. */
  visitHoursAr: "١٠ صباحاً – ٥ مساءً",
  visitHoursEn: "10:00 AM – 5:00 PM",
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

export const EVENT_START_DAY = event.startDate.slice(0, 10);
export const EVENT_END_DAY = event.endDate.slice(0, 10);

export const EVENT_DURATION_DAYS = Math.round((Date.parse(EVENT_END_DAY) - Date.parse(EVENT_START_DAY)) / 86_400_000) + 1;

export const EVENT_TIMEZONE = event.timezone;
export const EVENT_START = new Date(event.startDate);
export const EVENT_END = new Date(event.endDate);
