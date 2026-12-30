const DATE_PATTERN = /^(\d{4})-(\d{2})-(\d{2})$/;

function pad2(num) {
  return String(num).padStart(2, '0');
}

function formatDateParts(year, month, day) {
  return `${year}-${pad2(month)}-${pad2(day)}`;
}

// Returns local calendar date as 'YYYY-MM-DD' without UTC conversion drift.
function getTodayString() {
  const now = new Date();
  return formatDateParts(now.getFullYear(), now.getMonth() + 1, now.getDate());
}

function parseDateParts(dateStr) {
  if (typeof dateStr !== 'string') return null;
  const match = DATE_PATTERN.exec(dateStr.trim());
  if (!match) return null;

  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);

  if (month < 1 || month > 12 || day < 1 || day > 31) return null;

  // Verify the calendar date actually exists (rejects e.g. 2026-02-30).
  const check = new Date(Date.UTC(year, month - 1, day));
  if (
    check.getUTCFullYear() !== year ||
    check.getUTCMonth() !== month - 1 ||
    check.getUTCDate() !== day
  ) {
    return null;
  }

  return { year, month, day };
}

function isValidDateString(dateStr) {
  return parseDateParts(dateStr) !== null;
}

function isFutureDate(dateStr) {
  return dateStr > getTodayString();
}

function getMonthToDateRange(dateStr) {
  const parts = parseDateParts(dateStr);
  return {
    startDate: formatDateParts(parts.year, parts.month, 1),
    endDate: dateStr,
  };
}

function getPreviousMonthRange(dateStr) {
  const parts = parseDateParts(dateStr);
  const prevYear = parts.month === 1 ? parts.year - 1 : parts.year;
  const prevMonth = parts.month === 1 ? 12 : parts.month - 1;
  // Day 0 of the following month yields the last day of prevMonth (handles leap years).
  const lastDay = new Date(Date.UTC(prevYear, prevMonth, 0)).getUTCDate();

  return {
    startDate: formatDateParts(prevYear, prevMonth, 1),
    endDate: formatDateParts(prevYear, prevMonth, lastDay),
  };
}

module.exports = {
  getTodayString,
  isValidDateString,
  isFutureDate,
  getMonthToDateRange,
  getPreviousMonthRange,
};
