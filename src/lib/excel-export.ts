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
function buildRow(row: Record<string, unknown>): Array<string | undefined> {
  const get = (key: string) => {
    const val = row[key];
    if (val === null || val === undefined) return undefined;
    return String(val);
  };
  return Object.keys(EXPORT_COLUMNS).map((k) => get(k));
}

/** Generate a CSV string with UTF‑8 BOM and formula‑injection escaping. */
export function generateCsv(
  rows: Record<string, unknown>[],
  locale: "ar" | "en",
): { csv: string } {
  "use strict";
  const headers = locale === "ar" ? EXPORT_COLUMNS : EXPORT_COLUMNS_EN;
  const headerRow = Object.keys(headers).map((k) => escapeFormula(headers[k])).join(",");

  const dataRows = rows.map((row) => {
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
 * All rows contain the same registration data. */
export function generateExcel(
  rows: Record<string, unknown>[],
  locale: "ar" | "en",
): { blob: Blob; mimeType: string } {
  "use strict";

  // Column widths matching the number of columns in EXPORT_COLUMNS
  const columnWidthsAr = [20, 28, 18, 25, 18, 22, 14, 18];
  const columnWidthsEn = [18, 25, 14, 20, 16, 18, 12, 14];

  // Arabic sheet (RTL)
  const arHeaders = Object.keys(EXPORT_COLUMNS).map((k) => EXPORT_COLUMNS[k]);
  const arData = rows.map((row) => buildRow(row));
  const arSheet = XLSX.utils.aoa_to_sheet([arHeaders, ...arData]);
  ;(arSheet as Record<string, unknown>)["!cols"] = columnWidthsAr.map((wch) => ({ wch }));
  const sheetsArabic: Record<string, unknown> = { "registrations_ar": arSheet };

  // English sheet (LTR)
  const enHeaders = Object.keys(EXPORT_COLUMNS_EN).map((k) => EXPORT_COLUMNS_EN[k]);
  const enData = rows.map((row) => buildRow(row));
  const enSheet = XLSX.utils.aoa_to_sheet([enHeaders, ...enData]);
  ;(enSheet as Record<string, unknown>)["!cols"] = columnWidthsEn.map((wch) => ({ wch }));
  const sheetsEnglish: Record<string, unknown> = { "registrations_en": enSheet };

  const workbook = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(workbook, sheetsArabic["registrations_ar"] as XLSX.WorkSheet, "registrations_ar");
  XLSX.utils.book_append_sheet(workbook, sheetsEnglish["registrations_en"] as XLSX.WorkSheet, "registrations_en");

  const xlsxBuf = XLSX.write(workbook, { bookType: "xlsx", type: "array" });
  const blob = new Blob([xlsxBuf], {
    type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
  });
  return { blob, mimeType: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet" };
}