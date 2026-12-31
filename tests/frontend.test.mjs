import test from 'node:test';
import assert from 'node:assert/strict';

import {
  isValidIndianMobile,
  isValidEmail,
  isNonEmpty,
  isValidDate,
  sanitize,
} from '../src/utils/validators.js';

import {
  formatINR,
  capitalize,
  truncate,
  statusClass,
  whatsappUrl,
  mapsUrl,
  normalizeImageUrl,
} from '../src/utils/formatters.js';

import {
  formatDateISO,
  formatDateDisplay,
  formatTime12,
  addMinutes,
  isBefore,
  getDayName,
  getNext30Days,
} from '../src/utils/dates.js';

// ── Validators ───────────────────────────────────────────────────────────────

test('validators: isValidIndianMobile positive, negative, and edge cases', () => {
  assert.equal(isValidIndianMobile('9431403206'), true);
  assert.equal(isValidIndianMobile('6000000000'), true);
  assert.equal(isValidIndianMobile('94314 03206'), true);
  assert.equal(isValidIndianMobile('943-140-3206'), true);

  assert.equal(isValidIndianMobile('5431403206'), false); // starts with 5
  assert.equal(isValidIndianMobile('943140320'), false);  // 9 digits
  assert.equal(isValidIndianMobile('94314032061'), false); // 11 digits
  assert.equal(isValidIndianMobile('abcdefghij'), false);
  assert.equal(isValidIndianMobile(''), false);
});

test('validators: isValidEmail positive and negative cases', () => {
  assert.equal(isValidEmail('doctor@clinic.com'), true);
  assert.equal(isValidEmail('dr.bhawesh+1@darbhanga.in'), true);
  assert.equal(isValidEmail('invalid-email'), false);
  assert.equal(isValidEmail('user@'), false);
  assert.equal(isValidEmail('@domain.com'), false);
  assert.equal(isValidEmail(''), false);
});

test('validators: isNonEmpty and sanitize edge cases', () => {
  assert.equal(isNonEmpty('hello'), true);
  assert.equal(isNonEmpty('   '), false);
  assert.equal(isNonEmpty(''), false);
  assert.equal(isNonEmpty(null), false);

  assert.equal(sanitize('  <b>Dr. Bharti</b>  '), 'Dr. Bharti');
  assert.equal(sanitize('<script>alert(1)</script>Ramesh'), 'alert(1)Ramesh');
  assert.equal(sanitize(12345), '');
});

test('validators: isValidDate positive and negative cases', () => {
  assert.equal(isValidDate('2026-12-31'), true);
  assert.equal(isValidDate('not-a-date'), false);
});

// ── Formatters ───────────────────────────────────────────────────────────────

test('formatters: formatINR handles numbers, zero, and empty values', () => {
  assert.match(formatINR(500), /500/);
  assert.match(formatINR(0), /0/);
  assert.equal(formatINR(''), '—');
  assert.equal(formatINR(null), '—');
});

test('formatters: capitalize, truncate, and statusClass', () => {
  assert.equal(capitalize('pending'), 'Pending');
  assert.equal(capitalize(''), '');

  assert.equal(truncate('Short text', 20), 'Short text');
  assert.equal(truncate('A very long dental description', 10), 'A very lon…');
  assert.equal(truncate('', 10), '');

  assert.match(statusClass('CONFIRMED'), /green/);
  assert.match(statusClass('PENDING'), /yellow/);
  assert.match(statusClass('CANCELLED'), /red/);
  assert.match(statusClass('COMPLETED'), /blue/);
  assert.match(statusClass('UNKNOWN'), /gray/);
});

test('formatters: whatsappUrl and mapsUrl encoding', () => {
  assert.equal(
    whatsappUrl('+91 94314-03206', 'Hello Doctor'),
    'https://wa.me/919431403206?text=Hello%20Doctor'
  );
  assert.equal(whatsappUrl('919431403206'), 'https://wa.me/919431403206');
  assert.equal(
    mapsUrl('Benta, Darbhanga'),
    'https://maps.google.com/?q=Benta%2C%20Darbhanga'
  );
});

test('formatters: normalizeImageUrl handles Google Drive, direct URLs, and edge cases', () => {
  assert.equal(
    normalizeImageUrl('https://drive.google.com/file/d/1ABCdef_123/view?usp=sharing'),
    'https://drive.google.com/thumbnail?id=1ABCdef_123&sz=w1200'
  );
  assert.equal(
    normalizeImageUrl('https://drive.google.com/open?id=1XYZ_999'),
    'https://drive.google.com/thumbnail?id=1XYZ_999&sz=w1200'
  );
  assert.equal(
    normalizeImageUrl('https://drive.google.com/uc?export=view&id=1UVW_777'),
    'https://drive.google.com/thumbnail?id=1UVW_777&sz=w1200'
  );
  assert.equal(
    normalizeImageUrl('  https://lh3.googleusercontent.com/gps-cs-s/abc=w1200  '),
    'https://lh3.googleusercontent.com/gps-cs-s/abc=w1200'
  );
  assert.equal(normalizeImageUrl(''), '');
  assert.equal(normalizeImageUrl(null), '');
});

// ── Dates ────────────────────────────────────────────────────────────────────

test('dates: formatTime12, addMinutes, getDayName, and getNext30Days', () => {
  assert.equal(formatTime12('09:00'), '9:00 AM');
  assert.equal(formatTime12('12:30'), '12:30 PM');
  assert.equal(formatTime12('16:15'), '4:15 PM');
  assert.equal(formatTime12('00:05'), '12:05 AM');
  assert.equal(formatTime12(''), '');

  assert.equal(addMinutes('09:45', 15), '10:00');
  assert.equal(addMinutes('23:50', 20), '00:10');

  assert.equal(getDayName('2026-12-28'), 'Monday');
  assert.equal(getDayName('2026-12-27'), 'Sunday');

  assert.equal(isBefore('2026-12-01', '2026-12-02'), true);
  assert.equal(isBefore('2026-12-02', '2026-12-01'), false);

  const days = getNext30Days();
  assert.equal(days.length, 30);
  assert.match(days[0], /^\d{4}-\d{2}-\d{2}$/);
  assert.match(formatDateDisplay('2026-12-28'), /28/);
  assert.equal(formatDateDisplay(''), '—');
  assert.equal(formatDateDisplay('invalid'), 'invalid');
  assert.equal(formatDateISO(new Date('invalid')), '');
  assert.match(formatDateISO(new Date('2026-12-31T10:00:00Z')), /^\d{4}-\d{2}-\d{2}$/);
});

// ── Auth storage ─────────────────────────────────────────────────────────────

test('auth storage: set, get, clear, and malformed JSON edge case', async () => {
  const store = new Map();
  globalThis.localStorage = {
    getItem: (k) => (store.has(k) ? store.get(k) : null),
    setItem: (k, v) => store.set(k, String(v)),
    removeItem: (k) => store.delete(k),
  };

  const { getStoredToken, getStoredUser, setAuthSession, clearAuthSession } =
    await import('../src/services/auth.js');

  assert.equal(getStoredToken(), '');
  assert.equal(getStoredUser(), null);

  setAuthSession('demo-session-token', { email: 'admin@clinic.com' });
  assert.equal(getStoredToken(), 'demo-session-token');
  assert.deepEqual(getStoredUser(), { email: 'admin@clinic.com' });

  // Corrupted JSON edge case
  store.set('doctor_admin_user', '{bad-json');
  assert.equal(getStoredUser(), null);

  clearAuthSession();
  assert.equal(getStoredToken(), '');
  assert.equal(getStoredUser(), null);
});
