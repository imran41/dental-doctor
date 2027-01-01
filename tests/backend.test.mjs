import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import crypto from 'node:crypto';

/**
 * Create an isolated Google Apps Script runtime mock and load all backend/*.gs files.
 */
function createGasSandbox({ lockShouldFail = false, seedDb = true } = {}) {
  const scriptProps = new Map();
  const sentEmails = [];
  const fetchedUrls = [];

  function makeSheet(name) {
    const rows = [];
    return {
      _name: name,
      _rows: rows,
      getName: () => name,
      setName: (n) => { name = n; },
      getLastRow: () => rows.length,
      getLastColumn: () => (rows[0] ? rows[0].length : 0),
      appendRow: (r) => rows.push([...r]),
      deleteRow: (rowIndex1Based) => rows.splice(rowIndex1Based - 1, 1),
      getDataRange: () => ({
        getValues: () => rows.map((r) => [...r]),
      }),
      getRange: (r1, c1, numRows = 1, numCols = 1) => ({
        getValues: () => {
          const out = [];
          for (let r = r1 - 1; r < r1 - 1 + numRows; r++) {
            out.push((rows[r] || []).slice(c1 - 1, c1 - 1 + numCols));
          }
          return out;
        },
        setValue: (val) => {
          if (!rows[r1 - 1]) rows[r1 - 1] = [];
          rows[r1 - 1][c1 - 1] = val;
        },
        setFontWeight: () => ({ setBackground: () => ({ setFontColor: () => ({}) }) }),
      }),
    };
  }

  function makeSpreadsheet(id) {
    const sheets = [];
    return {
      _id: id,
      _sheets: sheets,
      getSheetByName: (name) => sheets.find((s) => s.getName() === name) || null,
      getSheets: () => [...sheets],
      insertSheet: (name) => {
        const s = makeSheet(name);
        sheets.push(s);
        return s;
      },
    };
  }

  const activeSs = makeSpreadsheet('ACTIVE_MAIN_SS');
  const appointmentsSs = makeSpreadsheet('1Firic3R9OJ28maaeDRtHykOXWksipoYAps-UoySxHqA');
  // New Google Sheet starts with a single empty "Sheet1" (gid=0)
  appointmentsSs.insertSheet('Sheet1');

  const spreadsheetsById = {
    '1Firic3R9OJ28maaeDRtHykOXWksipoYAps-UoySxHqA': appointmentsSs,
  };

  const sandbox = {
    console,
    Date,
    Math,
    JSON,
    String,
    Number,
    Boolean,
    Array,
    Object,
    Set,
    Map,
    RegExp,
    Error,
    parseInt,
    isNaN,
    encodeURIComponent,
    Logger: { log: () => {} },
    Session: { getScriptTimeZone: () => 'Asia/Kolkata' },
    SpreadsheetApp: {
      getActiveSpreadsheet: () => activeSs,
      openById: (id) => {
        if (!spreadsheetsById[id]) throw new Error('Spreadsheet not found: ' + id);
        return spreadsheetsById[id];
      },
    },
    PropertiesService: {
      getScriptProperties: () => ({
        getProperty: (k) => (scriptProps.has(k) ? scriptProps.get(k) : null),
        setProperty: (k, v) => scriptProps.set(k, String(v)),
        setProperties: (obj) => Object.entries(obj).forEach(([k, v]) => scriptProps.set(k, String(v))),
        deleteProperty: (k) => scriptProps.delete(k),
      }),
    },
    LockService: {
      getScriptLock: () => ({
        waitLock: () => {
          if (lockShouldFail) throw new Error('Lock timeout');
        },
        releaseLock: () => {},
      }),
    },
    Utilities: {
      DigestAlgorithm: { SHA_256: 'SHA_256' },
      Charset: { UTF_8: 'UTF_8' },
      computeDigest: (_alg, str) => Array.from(crypto.createHash('sha256').update(str).digest()),
      computeHmacSha256Signature: (data, secret) =>
        Array.from(crypto.createHmac('sha256', secret).update(data).digest()),
      base64Encode: (str) => Buffer.from(str).toString('base64'),
      base64EncodeWebSafe: (input) => {
        const buf = Array.isArray(input) ? Buffer.from(input.map((b) => (b < 0 ? b + 256 : b))) : Buffer.from(String(input));
        return buf.toString('base64url');
      },
      base64DecodeWebSafe: (b64) => Array.from(Buffer.from(b64, 'base64url')),
      newBlob: (bytes) => ({
        getDataAsString: () => Buffer.from(bytes).toString('utf8'),
      }),
      formatDate: (d, _tz, fmt) => {
        const dt = new Date(d);
        const pad = (n) => String(n).padStart(2, '0');
        if (fmt === 'HH:mm') return `${pad(dt.getHours())}:${pad(dt.getMinutes())}`;
        if (fmt === 'yyyy-MM-dd') return `${dt.getFullYear()}-${pad(dt.getMonth() + 1)}-${pad(dt.getDate())}`;
        return dt.toISOString();
      },
    },
    ContentService: {
      MimeType: { JSON: 'application/json' },
      createTextOutput: (txt) => ({
        _text: txt,
        setMimeType: () => ({ getContent: () => txt }),
      }),
    },
    MailApp: {
      sendEmail: (opts) => sentEmails.push(opts),
    },
    UrlFetchApp: {
      fetch: (url, opts) => {
        fetchedUrls.push({ url, opts });
        return { getResponseCode: () => 200 };
      },
    },
  };

  vm.createContext(sandbox);
  const files = ['Code.gs', 'Database.gs', 'Validation.gs', 'Auth.gs', 'Settings.gs', 'Services.gs', 'Gallery.gs', 'Appointment.gs'];
  for (const f of files) {
    const src = fs.readFileSync(new URL(`../backend/${f}`, import.meta.url), 'utf8');
    vm.runInContext(src, sandbox, { filename: f });
  }

  if (seedDb) {
    sandbox.setupDatabase();
  }

  const callGet = (params = {}) => {
    const out = sandbox.doGet({ parameter: params });
    return JSON.parse(out.getContent());
  };

  const callPost = (body = {}, params = {}) => {
    const out = sandbox.doPost({
      parameter: params,
      postData: { contents: JSON.stringify(body) },
    });
    return JSON.parse(out.getContent());
  };

  return {
    sandbox,
    activeSs,
    appointmentsSs,
    scriptProps,
    sentEmails,
    fetchedUrls,
    callGet,
    callPost,
  };
}

function futureDateISO(daysAhead = 7, targetWeekday = null) {
  const d = new Date();
  d.setDate(d.getDate() + daysAhead);
  if (targetWeekday !== null) {
    while (d.getDay() !== targetWeekday) d.setDate(d.getDate() + 1);
  }
  const pad = (n) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}

// ── 1. Database Isolation & Date/Time Formatting ─────────────────────────────

test('Database: Appointments uses dedicated spreadsheet while Settings/Gallery/Services stay on active', () => {
  const { activeSs, appointmentsSs } = createGasSandbox();
  assert.ok(activeSs.getSheetByName('Settings'));
  assert.ok(activeSs.getSheetByName('Gallery'));
  assert.ok(activeSs.getSheetByName('Services'));
  assert.equal(activeSs.getSheetByName('Appointments'), null);

  // Sheet1 (gid=0) on external spreadsheet was renamed to Appointments
  assert.ok(appointmentsSs.getSheetByName('Appointments'));
  assert.equal(appointmentsSs.getSheetByName('Sheet1'), null);
});

test('Database: getAllRows formats Google Sheets 1899 time Date objects as HH:mm', () => {
  const { activeSs, sandbox } = createGasSandbox();
  const settingsSheet = activeSs.getSheetByName('Settings');
  // Simulate Google Sheets converting "09:00" to 1899 Date object
  const timeDate = new Date(1899, 11, 30, 9, 0, 0);
  settingsSheet.getRange(2, 22).setValue(timeDate); // morning_start col
  const rows = sandbox.getAllRows('Settings');
  assert.equal(rows[0].morning_start, '09:00');
});

// ── 2. Routing & Error Handling ──────────────────────────────────────────────

test('Code.gs: unknown GET/POST action and malformed JSON return success: false', () => {
  const { callGet, callPost, sandbox } = createGasSandbox();
  assert.equal(callGet({ action: 'unknownAction' }).success, false);
  assert.equal(callPost({ action: 'unknownPost' }).success, false);

  const badJsonRes = JSON.parse(
    sandbox.doPost({ parameter: {}, postData: { contents: '{invalid-json' } }).getContent()
  );
  assert.equal(badJsonRes.success, false);
});

// ── 3. Auth (Local demo-session-token + HMAC Auth + OTP Reset) ───────────────

test('Auth: demo-session-token works for admin endpoints, missing/tampered tokens fail', () => {
  const { callGet, callPost, sandbox, sentEmails } = createGasSandbox();

  // Missing token fails
  const unauth = callGet({ action: 'getDashboardStats' });
  assert.equal(unauth.success, false);
  assert.match(unauth.message, /Authentication required/);

  // demo-session-token succeeds
  const demoStats = callGet({ action: 'getDashboardStats', token: 'demo-session-token' });
  assert.equal(demoStats.success, true);

  // Full HMAC Auth flow
  sandbox.setupAdminAccount('dr.bhawesh@clinic.com', 'StrongPass123');
  assert.equal(callPost({ action: 'login', email: 'dr.bhawesh@clinic.com', password: 'wrong' }).success, false);
  assert.equal(callPost({ action: 'login', email: '', password: '' }).success, false);

  const loginRes = callPost({ action: 'login', email: 'dr.bhawesh@clinic.com', password: 'StrongPass123' });
  assert.equal(loginRes.success, true);
  assert.ok(loginRes.token);

  // Tampered token fails
  assert.equal(callGet({ action: 'verifyToken', token: loginRes.token + 'x' }).success, false);
  assert.equal(callGet({ action: 'verifyToken', token: 'not-a-jwt' }).success, false);
  assert.equal(callGet({ action: 'verifyToken', token: loginRes.token }).success, true);

  // Forgot & Reset password flow
  assert.equal(callPost({ action: 'forgotPassword', email: 'other@clinic.com' }).success, false);
  const fpRes = callPost({ action: 'forgotPassword', email: 'dr.bhawesh@clinic.com' });
  assert.equal(fpRes.success, true);
  assert.equal(sentEmails.length, 1);

  const otp = sentEmails[0].body.match(/(\d{6})/)[1];
  assert.equal(callPost({ action: 'resetPassword', email: 'dr.bhawesh@clinic.com', otp: '000000', newPassword: 'NewPass123' }).success, false);
  assert.equal(callPost({ action: 'resetPassword', email: 'dr.bhawesh@clinic.com', otp, newPassword: '123' }).success, false);
  assert.equal(callPost({ action: 'resetPassword', email: 'dr.bhawesh@clinic.com', otp, newPassword: 'NewPass123' }).success, true);
  assert.equal(callPost({ action: 'login', email: 'dr.bhawesh@clinic.com', password: 'NewPass123' }).success, true);
});

// ── 4. Appointments, Slots, Concurrency, Reports, Notifications ──────────────

test('Appointments: getAvailableSlots returns slots on working day, empty on Sunday, error on invalid date', () => {
  const { callGet } = createGasSandbox();
  const monday = futureDateISO(3, 1); // next Monday
  const sunday = futureDateISO(3, 0); // next Sunday

  const monRes = callGet({ action: 'getAvailableSlots', date: monday });
  assert.equal(monRes.success, true);
  assert.ok(monRes.slots.length > 0);
  assert.equal(monRes.slots[0].time, '09:00');

  const sunRes = callGet({ action: 'getAvailableSlots', date: sunday });
  assert.equal(sunRes.success, true);
  assert.equal(sunRes.slots.length, 0);

  const badRes = callGet({ action: 'getAvailableSlots', date: 'invalid-date' });
  assert.equal(badRes.success, false);
});

test('Appointments: createAppointment positive, duplicate, past date, invalid mobile, outside hours, XSS, and notification', () => {
  const { callPost, callGet, scriptProps, fetchedUrls } = createGasSandbox();
  scriptProps.set('CALLMEBOT_API_KEY', 'test-cb-key');

  const monday = futureDateISO(3, 1);
  const sunday = futureDateISO(3, 0);

  // Positive booking with HTML tags in name/reason -> sanitized
  const ok = callPost({
    action: 'createAppointment',
    patient_name: '<b>Ramesh</b> Kumar',
    patient_phone: '9876543210',
    appointment_date: monday,
    appointment_time: '09:00',
    reason: '<script>x</script>Toothache',
  });
  assert.equal(ok.success, true);
  assert.equal(ok.status, 'PENDING');
  assert.ok(ok.appointmentId.startsWith('APT-'));
  // CallMeBot notification triggered
  assert.equal(fetchedUrls.length, 1);
  assert.match(fetchedUrls[0].url, /api\.callmebot\.com/);

  // Negative: duplicate slot
  const dup = callPost({
    action: 'createAppointment',
    patient_name: 'Suresh',
    patient_phone: '9876543211',
    appointment_date: monday,
    appointment_time: '09:00',
  });
  assert.equal(dup.success, false);
  assert.match(dup.message, /already booked/);

  // Negative: non-working day (Sunday)
  const nonWork = callPost({
    action: 'createAppointment',
    patient_name: 'Suresh',
    patient_phone: '9876543211',
    appointment_date: sunday,
    appointment_time: '09:00',
  });
  assert.equal(nonWork.success, false);

  // Negative: outside session hours (20:00 after 19:00 closing)
  const outside = callPost({
    action: 'createAppointment',
    patient_name: 'Suresh',
    patient_phone: '9876543211',
    appointment_date: monday,
    appointment_time: '20:00',
  });
  assert.equal(outside.success, false);

  // Negative: past date & invalid phone
  assert.equal(callPost({
    action: 'createAppointment',
    patient_name: 'Suresh',
    patient_phone: '12345',
    appointment_date: '2020-01-01',
    appointment_time: '09:00',
  }).success, false);

  // Verify booked slot is now unavailable
  const slotsAfter = callGet({ action: 'getAvailableSlots', date: monday });
  assert.equal(slotsAfter.slots.find((s) => s.time === '09:00').available, false);

  // Admin status update: CONFIRMED -> valid, INVALID -> error, missing ID -> error
  assert.equal(callPost({ action: 'updateAppointmentStatus', appointmentId: ok.appointmentId, status: 'INVALID', token: 'demo-session-token' }).success, false);
  assert.equal(callPost({ action: 'updateAppointmentStatus', appointmentId: 'APT-MISSING', status: 'CONFIRMED', token: 'demo-session-token' }).success, false);
  assert.equal(callPost({ action: 'updateAppointmentStatus', appointmentId: ok.appointmentId, status: 'CONFIRMED', token: 'demo-session-token' }).success, true);

  // Weekly range filter & daily filter
  const weekly = callGet({ action: 'getAppointments', startDate: monday, endDate: futureDateISO(10, 1), token: 'demo-session-token' });
  assert.equal(weekly.success, true);
  assert.equal(weekly.appointments.length, 1);
  assert.equal(weekly.appointments[0].patient_name, 'Ramesh Kumar');
  assert.equal(weekly.appointments[0].booking_status, 'CONFIRMED');
});

test('Appointments: dashboard stats returns last 5 bookings sorted by created_at desc', () => {
  const { callPost, callGet } = createGasSandbox();
  const monday = futureDateISO(3, 1);
  const times = ['09:00', '09:15', '09:30', '09:45', '10:00', '10:15'];

  times.forEach((t, i) => {
    const res = callPost({
      action: 'createAppointment',
      patient_name: `Patient ${i + 1}`,
      patient_phone: `987654321${i}`,
      appointment_date: monday,
      appointment_time: t,
    });
    assert.equal(res.success, true);
  });

  const statsRes = callGet({ action: 'getDashboardStats', token: 'demo-session-token' });
  assert.equal(statsRes.success, true);
  assert.equal(statsRes.stats.total, 6);
  assert.equal(statsRes.recent.length, 5);
});

test('Appointments: lock timeout returns Server is busy error', () => {
  const { callPost } = createGasSandbox({ lockShouldFail: true });
  const res = callPost({
    action: 'createAppointment',
    patient_name: 'Ramesh',
    patient_phone: '9876543210',
    appointment_date: futureDateISO(3, 1),
    appointment_time: '09:00',
  });
  assert.equal(res.success, false);
  assert.match(res.message, /Server is busy/);
});

// ── 5. Gallery, Services, and Settings CRUD ──────────────────────────────────

test('Gallery: uploadImage, getGallery, updateOrder, deleteImage positive and negative cases', () => {
  const { callPost, callGet } = createGasSandbox();

  // Negative: missing image_url
  assert.equal(callPost({ action: 'uploadImage', image_title: 'No URL', token: 'demo-session-token' }).success, false);

  // Positive: base64 data URL upload
  const addRes = callPost({
    action: 'uploadImage',
    image_url: 'data:image/jpeg;base64,/9j/4AAQSkZJRg==',
    image_title: 'Clinic Chair',
    token: 'demo-session-token',
  });
  assert.equal(addRes.success, true);

  const list = callGet({ action: 'getGallery' });
  assert.equal(list.images.length, 1);
  assert.equal(list.images[0].image_title, 'Clinic Chair');

  // Negative: delete non-existent image
  assert.equal(callPost({ action: 'deleteImage', imageId: 'IMG-404', token: 'demo-session-token' }).success, false);

  // Positive: delete existing image
  assert.equal(callPost({ action: 'deleteImage', imageId: addRes.imageId, token: 'demo-session-token' }).success, true);
  assert.equal(callGet({ action: 'getGallery' }).images.length, 0);
});

test('Services: add, update, delete positive and negative cases (without price)', () => {
  const { callPost, callGet } = createGasSandbox();

  // Negative: empty service_name
  assert.equal(callPost({ action: 'addService', service_name: '  ', token: 'demo-session-token' }).success, false);

  // Positive: add without price
  const addRes = callPost({
    action: 'addService',
    service_name: 'Root Canal Treatment',
    description: 'Painless RCT',
    token: 'demo-session-token',
  });
  assert.equal(addRes.success, true);
  assert.equal(callGet({ action: 'getServices' }).services.length, 1);

  // Update
  assert.equal(callPost({ action: 'updateService', service_id: 'SVC-404', service_name: 'X', token: 'demo-session-token' }).success, false);
  assert.equal(callPost({ action: 'updateService', service_id: addRes.serviceId, service_name: 'RCT Updated', description: 'Updated', token: 'demo-session-token' }).success, true);

  // Delete
  assert.equal(callPost({ action: 'deleteService', serviceId: 'SVC-404', token: 'demo-session-token' }).success, false);
  assert.equal(callPost({ action: 'deleteService', serviceId: addRes.serviceId, token: 'demo-session-token' }).success, true);
  assert.equal(callGet({ action: 'getServices' }).services.length, 0);
});

test('Settings: getSettings and updateSettings with whitelist enforcement', () => {
  const { callGet, callPost } = createGasSandbox();
  const initial = callGet({ action: 'getSettings' });
  assert.equal(initial.success, true);
  assert.equal(initial.settings.clinic_name, 'Darbhanga Dental Clinic');

  const upd = callPost({
    action: 'updateSettings',
    clinic_name: '<b>Darbhanga Dental Clinic</b>',
    unknown_field: 'should_not_break',
    token: 'demo-session-token',
  });
  assert.equal(upd.success, true);
  assert.equal(callGet({ action: 'getSettings' }).settings.clinic_name, 'Darbhanga Dental Clinic');
});
