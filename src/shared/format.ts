const MONTHS = [
  'Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun',
  'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec',
];

const parse = (iso?: string | null): Date | null => {
  if (!iso) {
    return null;
  }
  const date = new Date(iso);
  return Number.isNaN(date.getTime()) ? null : date;
};

// "4 Dec 2026" in the phone's time zone, or null for a missing or bad date.
export function formatDate(iso?: string | null): string | null {
  const date = parse(iso);
  if (!date) {
    return null;
  }
  return `${date.getDate()} ${MONTHS[date.getMonth()]} ${date.getFullYear()}`;
}

// "4 Dec 2026, 05:07" in the phone's time zone, or null for a bad date.
export function formatDateTime(iso?: string | null): string | null {
  const date = parse(iso);
  if (!date) {
    return null;
  }
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${formatDate(iso)}, ${pad(date.getHours())}:${pad(date.getMinutes())}`;
}
