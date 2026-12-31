// ============================================================
// Date & Time Utilities  —  IST (Asia/Kolkata)
// ============================================================

export const IST_TIMEZONE = 'Asia/Kolkata';

/** Format a Date to YYYY-MM-DD in IST */
export function formatDateISO(date) {
  if (!(date instanceof Date) || isNaN(date.getTime())) return '';
  return new Intl.DateTimeFormat('en-CA', {
    timeZone: IST_TIMEZONE,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(date);
}

/** Display-friendly date:  "26 Nov 2026" */
export function formatDateDisplay(dateStr) {
  if (!dateStr) return '—';
  const d = new Date(dateStr + 'T00:00:00');
  if (isNaN(d.getTime())) return String(dateStr);
  return new Intl.DateTimeFormat('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    timeZone: IST_TIMEZONE,
  }).format(d);
}

/** Display-friendly date+time */
export function formatDateTimeDisplay(isoStr) {
  if (!isoStr) return '—';
  const d = new Date(isoStr);
  if (isNaN(d.getTime())) return String(isoStr);
  return new Intl.DateTimeFormat('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    timeZone: IST_TIMEZONE,
    hour12: true,
  }).format(d);
}

/** Today's date string in IST */
export function todayISO() {
  return formatDateISO(new Date());
}

/** Convert "HH:MM" to 12-hour display */
export function formatTime12(time24) {
  if (!time24) return '';
  const [hStr, mStr] = time24.split(':');
  const h = parseInt(hStr, 10);
  const m = mStr;
  const ampm = h >= 12 ? 'PM' : 'AM';
  const h12 = h % 12 || 12;
  return `${h12}:${m} ${ampm}`;
}

/** Add minutes to "HH:MM" string */
export function addMinutes(time24, minutes) {
  const [h, m] = time24.split(':').map(Number);
  const total = h * 60 + m + minutes;
  const nh = Math.floor(total / 60) % 24;
  const nm = total % 60;
  return `${String(nh).padStart(2, '0')}:${String(nm).padStart(2, '0')}`;
}

/** Is date1 string before date2 string? */
export function isBefore(d1, d2) {
  return new Date(d1) < new Date(d2);
}

/** Day-of-week name for a YYYY-MM-DD string */
export function getDayName(dateStr) {
  const d = new Date(dateStr + 'T00:00:00');
  return d.toLocaleDateString('en-IN', { weekday: 'long', timeZone: IST_TIMEZONE });
}

/** Generate all YYYY-MM-DD dates from today + 30 days */
export function getNext30Days() {
  const days = [];
  const today = new Date();
  for (let i = 0; i < 30; i++) {
    const d = new Date(today);
    d.setDate(today.getDate() + i);
    days.push(formatDateISO(d));
  }
  return days;
}
