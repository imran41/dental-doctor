// ============================================================
// Appointment.gs — Booking, slot generation, status updates
// ============================================================

var Appointment = {

  /**
   * Create a new appointment.
   * Uses LockService to prevent concurrent double bookings.
   */
  create: function(body) {
    validateAppointmentInput(body); // throws on invalid input

    const lock = LockService.getScriptLock();
    try {
      lock.waitLock(10000); // wait up to 10 seconds
    } catch (e) {
      throw new Error('Server is busy. Please try again.');
    }

    try {
      // Check settings
      const settingsRows = getAllRows('Settings');
      const settings = settingsRows[0] || {};
      if (settings.booking_enabled === 'false') {
        throw new Error('Appointment booking is currently disabled.');
      }

      const date = body.appointment_date;
      const time = body.appointment_time;

      // Validate it's a working day
      const dayName = getDayName_(date);
      const workingDays = (settings.working_days || '').split(',').map(d => d.trim().toLowerCase());
      if (!workingDays.includes(dayName.toLowerCase())) {
        throw new Error(dayName + ' is not a working day.');
      }

      // Validate time is within session hours
      if (!isWithinSession_(time, settings)) {
        throw new Error('Selected time is outside working hours.');
      }

      // Check for duplicate booking (same date + time)
      const existing = getAllRows('Appointments').filter(r =>
        r.appointment_date === date &&
        r.appointment_time === time &&
        r.booking_status !== 'CANCELLED'
      );
      if (existing.length > 0) {
        throw new Error('This slot is already booked. Please choose another time.');
      }

      const appointmentId = generateId('APT');
      const now = new Date().toISOString();

      const appointmentData = {
        appointment_id:   appointmentId,
        patient_name:     sanitizeString(body.patient_name),
        patient_phone:    body.patient_phone.replace(/\D/g, ''),
        appointment_date: date,
        appointment_time: time,
        reason:           sanitizeString(body.reason || ''),
        booking_status:   'PENDING',
        created_at:       now,
        updated_at:       now,
      };
      appendRow('Appointments', appointmentData);

      notifyBooking_(settings, appointmentData);

      return { appointmentId, message: 'Appointment booked successfully!', status: 'PENDING' };

    } finally {
      lock.releaseLock();
    }
  },

  /** Get appointments — admin only */
  getAll: function(token, params) {
    requireAdmin(token);
    let rows = getAllRows('Appointments');

    // Filter by date or date range (for daily / weekly reports)
    if (params && params.startDate && params.endDate) {
      rows = rows.filter(r => r.appointment_date >= params.startDate && r.appointment_date <= params.endDate);
    } else if (params && params.date) {
      rows = rows.filter(r => r.appointment_date === params.date);
    }
    // Filter by status if provided
    if (params && params.status && params.status !== 'ALL') {
      rows = rows.filter(r => r.booking_status === params.status);
    }

    // Sort by date + time descending
    rows.sort((a, b) => {
      const da = new Date(a.appointment_date + 'T' + a.appointment_time);
      const db = new Date(b.appointment_date + 'T' + b.appointment_time);
      return db - da;
    });

    return { appointments: rows };
  },

  /** Update status (confirm / cancel / complete) — admin only */
  updateStatus: function(token, body) {
    requireAdmin(token);
    const { appointmentId, status } = body;
    const allowed = ['CONFIRMED', 'CANCELLED', 'COMPLETED'];
    if (!allowed.includes(status)) throw new Error('Invalid status: ' + status);

    const updated = updateRowWhere('Appointments', 'appointment_id', appointmentId, {
      booking_status: status,
      updated_at: new Date().toISOString(),
    });
    if (!updated) throw new Error('Appointment not found: ' + appointmentId);

    return { message: 'Status updated to ' + status };
  },

  /** Generate available slots for a given date */
  getAvailableSlots: function(dateStr) {
    if (!validateDate(dateStr)) throw new Error('Invalid date.');

    const settingsRows = getAllRows('Settings');
    const settings     = settingsRows[0] || {};

    // Check working day
    const dayName     = getDayName_(dateStr);
    const workingDays = (settings.working_days || '').split(',').map(d => d.trim().toLowerCase());
    if (!workingDays.includes(dayName.toLowerCase())) {
      return { slots: [], reason: 'Not a working day.' };
    }

    const duration = parseInt(settings.slot_duration || '15', 10);

    // Get booked slots for that date
    const booked = new Set(
      getAllRows('Appointments')
        .filter(r => r.appointment_date === dateStr && r.booking_status !== 'CANCELLED')
        .map(r => r.appointment_time)
    );

    const slots = [];
    const addSession = (start, end) => {
      let cur = start;
      while (timeToMinutes_(cur) < timeToMinutes_(end)) {
        slots.push({ time: cur, available: !booked.has(cur) });
        cur = addMinutes_(cur, duration);
      }
    };

    addSession(settings.morning_start || '10:00', settings.morning_end || '13:00');
    addSession(settings.evening_start || '17:00', settings.evening_end || '20:00');

    return { slots, date: dateStr };
  },

  /** Dashboard stats for admin */
  getDashboardStats: function(token) {
    requireAdmin(token);
    const rows  = getAllRows('Appointments');
    const today = getISTDateString_();

    const count = (pred) => rows.filter(pred).length;

    const stats = {
      total:     rows.length,
      today:     count(r => r.appointment_date === today),
      pending:   count(r => r.booking_status === 'PENDING'),
      confirmed: count(r => r.booking_status === 'CONFIRMED'),
      cancelled: count(r => r.booking_status === 'CANCELLED'),
      completed: count(r => r.booking_status === 'COMPLETED'),
    };

    const recent = [...rows]
      .sort((a, b) => new Date(b.created_at || 0) - new Date(a.created_at || 0))
      .slice(0, 5);
    return { stats, recent };
  },
};

// ── Helpers ──────────────────────────────────────────────────

function getDayName_(dateStr) {
  const d = new Date(dateStr + 'T00:00:00');
  return d.toLocaleDateString('en-IN', { weekday: 'long', timeZone: 'Asia/Kolkata' });
}

function getISTDateString_() {
  return Utilities.formatDate(new Date(), 'Asia/Kolkata', 'yyyy-MM-dd');
}

function timeToMinutes_(time) {
  const [h, m] = time.split(':').map(Number);
  return h * 60 + m;
}

function addMinutes_(time, mins) {
  const total = timeToMinutes_(time) + mins;
  const h = Math.floor(total / 60);
  const m = total % 60;
  return String(h).padStart(2, '0') + ':' + String(m).padStart(2, '0');
}

function isWithinSession_(time, settings) {
  const t  = timeToMinutes_(time);
  const ms = timeToMinutes_(settings.morning_start || '10:00');
  const me = timeToMinutes_(settings.morning_end   || '13:00');
  const es = timeToMinutes_(settings.evening_start || '17:00');
  const ee = timeToMinutes_(settings.evening_end   || '20:00');
  return (t >= ms && t < me) || (t >= es && t < ee);
}

/**
 * Optional server-side WhatsApp/SMS notifications on new booking.
 * Supports CallMeBot (CALLMEBOT_API_KEY) or Twilio (TWILIO_ACCOUNT_SID, TWILIO_AUTH_TOKEN, TWILIO_WHATSAPP_FROM, TWILIO_SMS_FROM)
 * in Script Properties. Never throws so booking always succeeds.
 */
function notifyBooking_(settings, apt) {
  try {
    const props = PropertiesService.getScriptProperties();
    const doctorPhone = (props.getProperty('DOCTOR_WHATSAPP') || settings.whatsapp_number || '').replace(/\D/g, '');
    const doctorMsg =
      'New Appointment Booked!\n' +
      'ID: ' + apt.appointment_id + '\n' +
      'Patient: ' + apt.patient_name + '\n' +
      'Mobile: +91' + apt.patient_phone + '\n' +
      'Date: ' + apt.appointment_date + '\n' +
      'Time: ' + apt.appointment_time +
      (apt.reason ? '\nReason: ' + apt.reason : '');

    // 1. CallMeBot free WhatsApp API to Doctor
    const callmebotKey = props.getProperty('CALLMEBOT_API_KEY');
    if (callmebotKey && doctorPhone) {
      const url = 'https://api.callmebot.com/whatsapp.php?phone=' + encodeURIComponent(doctorPhone) +
        '&text=' + encodeURIComponent(doctorMsg) +
        '&apikey=' + encodeURIComponent(callmebotKey);
      UrlFetchApp.fetch(url, { muteHttpExceptions: true });
    }

    // 2. Twilio WhatsApp / SMS (if configured)
    const sid = props.getProperty('TWILIO_ACCOUNT_SID');
    const tok = props.getProperty('TWILIO_AUTH_TOKEN');
    if (sid && tok) {
      const twilioUrl = 'https://api.twilio.com/2010-04-01/Accounts/' + sid + '/Messages.json';
      const authHeader = 'Basic ' + Utilities.base64Encode(sid + ':' + tok);
      const waFrom = props.getProperty('TWILIO_WHATSAPP_FROM');
      if (waFrom && doctorPhone) {
        UrlFetchApp.fetch(twilioUrl, {
          method: 'post',
          headers: { Authorization: authHeader },
          payload: { From: 'whatsapp:' + waFrom, To: 'whatsapp:+' + doctorPhone, Body: doctorMsg },
          muteHttpExceptions: true,
        });
      }
      const smsFrom = props.getProperty('TWILIO_SMS_FROM');
      if (smsFrom && apt.patient_phone) {
        const patientMsg = 'Your appointment at ' + (settings.clinic_name || 'Clinic') +
          ' is booked for ' + apt.appointment_date + ' at ' + apt.appointment_time +
          '. ID: ' + apt.appointment_id;
        UrlFetchApp.fetch(twilioUrl, {
          method: 'post',
          headers: { Authorization: authHeader },
          payload: { From: smsFrom, To: '+91' + apt.patient_phone, Body: patientMsg },
          muteHttpExceptions: true,
        });
      }
    }
  } catch (e) {
    Logger.log('Notification skipped: ' + e.message);
  }
}
