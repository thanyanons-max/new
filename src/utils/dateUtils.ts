export const THAI_DAYS = [
  'อาทิตย์',
  'จันทร์',
  'อังคาร',
  'พุธ',
  'พฤหัสบดี',
  'ศุกร์',
  'เสาร์',
];

export const THAI_MONTHS_FULL = [
  'มกราคม',
  'กุมภาพันธ์',
  'มีนาคม',
  'เมษายน',
  'พฤษภาคม',
  'มิถุนายน',
  'กรกฎาคม',
  'สิงหาคม',
  'กันยายน',
  'ตุลาคม',
  'พฤศจิกายน',
  'ธันวาคม',
];

export const THAI_MONTHS_SHORT = [
  'ม.ค.',
  'ก.พ.',
  'มี.ค.',
  'เม.ย.',
  'พ.ค.',
  'มิ.ย.',
  'ก.ค.',
  'ส.ค.',
  'ก.ย.',
  'ต.ค.',
  'พ.ย.',
  'ธ.ค.',
];

/**
 * Parses a date string or object into a local Date instance without timezone shift issues.
 */
export function parseToLocalDate(dateInput: string | Date | null | undefined): Date | null {
  if (!dateInput) return null;
  if (dateInput instanceof Date) return isNaN(dateInput.getTime()) ? null : dateInput;

  const str = String(dateInput).trim();
  if (!str) return null;

  // Check if string starts with YYYY-MM-DD
  const match = str.match(/^(\d{4})-(\d{1,2})-(\d{1,2})/);
  if (match) {
    const year = parseInt(match[1], 10);
    const month = parseInt(match[2], 10) - 1;
    const day = parseInt(match[3], 10);
    const d = new Date(year, month, day);
    return isNaN(d.getTime()) ? null : d;
  }

  const d = new Date(str);
  return isNaN(d.getTime()) ? null : d;
}

/**
 * Formats a date into full Thai date format:
 * Example: "วันพุธ ที่ 12 เดือน สิงหาคม พ.ศ. 2569"
 */
export function formatThaiFullDate(dateInput: string | Date | null | undefined): string {
  const d = parseToLocalDate(dateInput);
  if (!d) return dateInput ? String(dateInput) : '-';

  const dayOfWeek = THAI_DAYS[d.getDay()];
  const dateNum = d.getDate();
  const monthName = THAI_MONTHS_FULL[d.getMonth()];
  const buddhistYear = d.getFullYear() + 543;

  return `วัน${dayOfWeek} ที่ ${dateNum} เดือน ${monthName} พ.ศ. ${buddhistYear}`;
}

/**
 * Formats a date range into Thai date format:
 * If start and end date are the same: "วันพุธ ที่ 12 เดือน สิงหาคม พ.ศ. 2569"
 * If different: "วันพุธ ที่ 12 เดือน สิงหาคม พ.ศ. 2569 ถึง วันศุกร์ ที่ 14 เดือน สิงหาคม พ.ศ. 2569"
 */
export function formatThaiDateRange(startDateStr?: string, endDateStr?: string): string {
  if (!startDateStr && !endDateStr) return '-';
  if (!endDateStr || startDateStr === endDateStr) {
    return formatThaiFullDate(startDateStr);
  }
  return `${formatThaiFullDate(startDateStr)} ถึง ${formatThaiFullDate(endDateStr)}`;
}

/**
 * Short Thai date format if space is constrained (e.g., 12 ส.ค. 2569)
 */
export function formatThaiShortDate(dateInput: string | Date | null | undefined): string {
  const d = parseToLocalDate(dateInput);
  if (!d) return dateInput ? String(dateInput) : '-';

  const dateNum = d.getDate();
  const monthName = THAI_MONTHS_SHORT[d.getMonth()];
  const buddhistYear = d.getFullYear() + 543;

  return `${dateNum} ${monthName} ${buddhistYear}`;
}
