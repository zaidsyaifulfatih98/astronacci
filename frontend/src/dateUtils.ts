const DISPLAY_DATE_PATTERN = /^(\d{2})-(\d{2})-(\d{4})$/;

export function isValidDisplayDate(value: string): boolean {
  const match = DISPLAY_DATE_PATTERN.exec(value);
  if (!match) return false;

  const day = Number(match[1]);
  const month = Number(match[2]);
  const year = Number(match[3]);
  const date = new Date(Date.UTC(year, month - 1, day));

  return (
    date.getUTCFullYear() === year &&
    date.getUTCMonth() === month - 1 &&
    date.getUTCDate() === day
  );
}

export function toIsoDate(displayDate: string): string {
  const match = DISPLAY_DATE_PATTERN.exec(displayDate);
  if (!match) {
    throw new Error(`Invalid date format: ${displayDate}`);
  }
  const [, day, month, year] = match;
  return `${year}-${month}-${day}`;
}
