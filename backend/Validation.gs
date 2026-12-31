// ============================================================
// Validation.gs — Input sanitisation and business rules
// ============================================================

function sanitizeString(val) {
  if (typeof val !== 'string') return '';
  // Strip HTML tags and trim
  return val.replace(/<[^>]*>/g, '').trim();
}

function validateIndianMobile(phone) {
  const digits = phone.replace(/\D/g, '');
  return /^[6-9]\d{9}$/.test(digits);
}

function validateDate(dateStr) {
  const d = new Date(dateStr);
  return !isNaN(d.getTime());
}

function validateTime(timeStr) {
  return /^\d{2}:\d{2}$/.test(timeStr);
}

function isDateInPast(dateStr) {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  return new Date(dateStr) < today;
}

function validateAppointmentInput(body) {
  const errors = [];
  if (!sanitizeString(body.patient_name)) errors.push('Patient name is required.');
  if (!validateIndianMobile(body.patient_phone || '')) errors.push('Valid 10-digit mobile number required.');
  if (!validateDate(body.appointment_date)) errors.push('Invalid appointment date.');
  if (isDateInPast(body.appointment_date)) errors.push('Cannot book for a past date.');
  if (!validateTime(body.appointment_time)) errors.push('Invalid appointment time.');
  if (errors.length) throw new Error(errors.join(' '));
}
