import * as XLSX from "xlsx";

/** Column definitions for the export (key → human-readable label). */
export const EXPORT_COLUMNS: Record<string, string> = {
  fullName: "الاسم الكامل",
  email: "البريد الإلكتروني",
  phone: "الهاتف",
  company: "الشركة",
  organizationType: "نوع الشركة",
  createdAt: "تاريخ التسجيل",
  status: "الحالة",
  checkIn: "وقت التسجيل",
};

/** Column definitions for the export (key → human-readable label). */
export const EXPORT_COLUMNS_EN: Record<string, string> = {
  fullName: "Full Name",
  email: "Email",
  phone: "Phone",
  company: "Company",
  organizationType: "Organization Type",
  createdAt: "Registered At",
  status: "Status",
  checkIn: "Checked In At",
};

/** Escape a cell value to prevent formula injection (e.g. =SUM(1,2)). */
function escapeFormula(value: string): string {
  if (/^=|\+|^-/.test(value)) {
    return `\`${value}`;
  }
  return value;
}

/** Build a row of cell values in the order of EXPORT_COLUMNS keys. */
function buildRow(row: unknown): Array<string | undefined> {
  // eslint-disable-line @typescript-eslint/no-explicit-any
  const get = (key: string) => {
    const val = (row as any)[key];
    if (val === null || val === undefined) return undefined;
    return String(val);
  };
  // eslint-disable-line @typescript-eslint/no-explicit-any
  return Object.keys(EXPORT_COLUMNS).map((k) => get(k));
}

/** Generate a CSV string with UTF‑8 BOM and formula‑injection escaping. */
export function generateCsv(
  rows: unknown[],
  locale: "ar" | "en",
): { csv: string } {
  "use strict";
  const headers = locale === "ar" ? EXPORT_COLUMNS : EXPORT_COLUMNS_EN;
  // eslint-disable-line @typescript-eslint/no-explicit-any
  const headerRow = Object.keys(headers).map((k) => escapeFormula(headers[k])).join(",");

  const dataRows = rows.map((row: unknown) => {
    const values = buildRow(row);
    return values.map((v: string | undefined) => escapeFormula(v || "")).join(",");
  });

  const bom = "\uFEFF"; // UTF-8 BOM
  return {
    csv: bom + [headerRow, ...dataRows].join("\n"),
  };
}

/** Generate an .xlsx Blob with two sheets:
 *  1. Arabic (RTL) sheet with Arabic column headers
 *  2. English (LTR) sheet with English column headers
 *  All rows contain the same registration data. */
export function generateExcel(
  rows: unknown[],
  locale: "ar" | "en",
): { blob: Blob; mimeType: string } {
  "use strict";

  // Arabic sheet (RTL)
  const arHeaders = Object.keys(EXPORT_COLUMNS).map((k) => EXPORT_COLUMNS[k]);
  const arData = rows.map((row: unknown) => buildRow(row));
  const arSheet = XLSX.utils.aoa_to_sheet([arHeaders, ...arData]);
  // eslint-disable-line @typescript-eslint/no-explicit-any
  ;(arSheet as any)["!cols"] = [
    { wch: 20 }, { wch: 28 }, { wch: 18 }, { wch: 25 }, { wch: 18 }, { wch: 22 }, { wch: 14 }, { wch: 18 },
  ];
  const sheetsArabic: Record<string, any> = { "registrations_ar": arSheet };

  // English sheet (LTR)
  const enHeaders = Object.keys(EXPORT_COLUMNS_EN).map((k) => EXPORT_COLUMNS_EN[k]);
  const enData = rows.map((row: unknown) => buildRow(row));
  const enSheet = XLSX.utils.aoa_to_sheet([enHeaders, ...enData]);
  // eslint-disable-line @typescript-eslint/no-explicit-any
  ;(enSheet as any)["!cols"] = [
    { wch: 18 }, { wch: 25 }, { wch: 14 }, { wch: 20 }, { wch: 16 }, { wch: 18 }, { wch: 12 }, { wch: 14 },
  ];
  const sheetsEnglish: Record<string, any> = { "registrations_en": enSheet };

  const workbook = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(workbook, sheetsArabic["registrations_ar"], "registrations_ar");
  XLSX.utils.book_append_sheet(workbook, sheetsEnglish["registrations_en"], "registrations_en");

  const xlsxBuf = XLSX.write(workbook, { bookType: "xlsx", type: "array" });
  const blob = new Blob([xlsxBuf], {
    type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
  });
  return { blob, mimeType: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet" };
}