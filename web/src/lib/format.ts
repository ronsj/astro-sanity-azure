import { stegaClean } from '@sanity/client/stega';

const monthYear = new Intl.DateTimeFormat('en', {
  month: 'long',
  year: 'numeric',
  timeZone: 'UTC',
});
const fullDate = new Intl.DateTimeFormat('en', {
  day: 'numeric',
  month: 'long',
  year: 'numeric',
  timeZone: 'UTC',
});

/** Sanity dates are "YYYY-MM-DD". In draft mode they may carry stega characters. */
function parseDate(value: string): Date {
  return new Date(`${stegaClean(value)}T00:00:00Z`);
}

/** "June 2026" */
export function formatMonthYear(value: string): string {
  return monthYear.format(parseDate(value));
}

/** "3 June 2026 to 12 June 2026", or one date when the trip was a single day. */
export function formatDateRange(start: string, end: string): string {
  const from = fullDate.format(parseDate(start));
  const to = fullDate.format(parseDate(end));
  return from === to ? from : `${from} to ${to}`;
}
