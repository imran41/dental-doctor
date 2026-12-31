// ============================================================
// Validators  —  Indian context
// ============================================================

/** Indian mobile number: 10 digits, starts with 6-9 */
export function isValidIndianMobile(number) {
  return /^[6-9]\d{9}$/.test(number.replace(/\s|-/g, ''));
}

export function isValidEmail(email) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

export function isNonEmpty(value) {
  return typeof value === 'string' && value.trim().length > 0;
}

export function isValidDate(dateStr) {
  const d = new Date(dateStr);
  return !isNaN(d.getTime());
}

export function sanitize(str) {
  if (typeof str !== 'string') return '';
  return str.trim().replace(/<[^>]*>/g, '');
}
