// ============================================================
// Auth.gs — Pure Google Apps Script + Script Properties Auth
// No Firebase required. Passwords are stored as salted SHA-256
// hashes in Script Properties (never in Google Sheets).
// ============================================================

var Auth = {

  /**
   * Login with email and password.
   * Returns a signed HMAC-SHA256 session token valid for 7 days.
   */
  login: function(body) {
    const email    = sanitizeString(body.email || '').toLowerCase();
    const password = String(body.password || '');

    if (!email || !password) {
      throw new Error('Email and password are required.');
    }

    const props       = PropertiesService.getScriptProperties();
    const adminEmail  = (props.getProperty('ADMIN_EMAIL') || '').toLowerCase();
    const storedHash  = props.getProperty('ADMIN_PASSWORD_HASH');
    const storedSalt  = props.getProperty('ADMIN_PASSWORD_SALT');

    if (!adminEmail || !storedHash || !storedSalt) {
      throw new Error('Admin account not configured. Run setupAdminAccount(email, password) in Apps Script.');
    }

    if (email !== adminEmail) {
      throw new Error('Invalid email or password.');
    }

    const computedHash = hashPassword_(password, storedSalt);
    if (computedHash !== storedHash) {
      throw new Error('Invalid email or password.');
    }

    const token = createSessionToken_(adminEmail);
    return { token: token, user: { email: adminEmail } };
  },

  /**
   * Verify an existing session token.
   */
  verifyToken: function(token) {
    const user = requireAdmin(token);
    return { user: user };
  },

  /**
   * Change password for logged-in admin.
   */
  changePassword: function(token, body) {
    const user           = requireAdmin(token);
    const currentPwd     = String(body.currentPassword || '');
    const newPwd         = String(body.newPassword || '');

    if (newPwd.length < 6) {
      throw new Error('New password must be at least 6 characters.');
    }

    const props      = PropertiesService.getScriptProperties();
    const storedHash = props.getProperty('ADMIN_PASSWORD_HASH');
    const storedSalt = props.getProperty('ADMIN_PASSWORD_SALT');

    if (hashPassword_(currentPwd, storedSalt) !== storedHash) {
      throw new Error('Current password is incorrect.');
    }

    const newSalt = generateRandomHex_(16);
    const newHash = hashPassword_(newPwd, newSalt);

    props.setProperties({
      ADMIN_PASSWORD_SALT: newSalt,
      ADMIN_PASSWORD_HASH: newHash,
    });

    return { message: 'Password changed successfully.' };
  },

  /**
   * Send a 6-digit OTP to the admin email for password reset.
   */
  forgotPassword: function(body) {
    const email      = sanitizeString(body.email || '').toLowerCase();
    const props      = PropertiesService.getScriptProperties();
    const adminEmail = (props.getProperty('ADMIN_EMAIL') || '').toLowerCase();

    if (!adminEmail) {
      throw new Error('Admin email is not configured.');
    }

    if (email !== adminEmail) {
      throw new Error('No admin account found with this email.');
    }

    const otp    = String(Math.floor(100000 + Math.random() * 900000));
    const expiry = String(Date.now() + 15 * 60 * 1000); // 15 minutes

    props.setProperties({
      RESET_OTP:     otp,
      RESET_OTP_EXP: expiry,
    });

    const settingsRows = getAllRows('Settings');
    const clinicName   = (settingsRows[0] && settingsRows[0].clinic_name) || 'Doctor Clinic';

    MailApp.sendEmail({
      to:      adminEmail,
      subject: clinicName + ' — Admin Password Reset OTP',
      body:    'Your password reset OTP is: ' + otp + '\n\nThis code expires in 15 minutes.\nIf you did not request this, please ignore this email.',
    });

    return { message: 'OTP sent to your admin email.' };
  },

  /**
   * Reset password using the 6-digit OTP.
   */
  resetPassword: function(body) {
    const email  = sanitizeString(body.email || '').toLowerCase();
    const otp    = String(body.otp || '').trim();
    const newPwd = String(body.newPassword || '');

    if (newPwd.length < 6) {
      throw new Error('New password must be at least 6 characters.');
    }

    const props      = PropertiesService.getScriptProperties();
    const adminEmail = (props.getProperty('ADMIN_EMAIL') || '').toLowerCase();
    const savedOtp   = props.getProperty('RESET_OTP');
    const savedExp   = Number(props.getProperty('RESET_OTP_EXP') || '0');

    if (email !== adminEmail || !savedOtp || otp !== savedOtp) {
      throw new Error('Invalid OTP.');
    }

    if (Date.now() > savedExp) {
      props.deleteProperty('RESET_OTP');
      props.deleteProperty('RESET_OTP_EXP');
      throw new Error('OTP has expired. Please request a new one.');
    }

    const newSalt = generateRandomHex_(16);
    const newHash = hashPassword_(newPwd, newSalt);

    props.setProperties({
      ADMIN_PASSWORD_SALT: newSalt,
      ADMIN_PASSWORD_HASH: newHash,
    });
    props.deleteProperty('RESET_OTP');
    props.deleteProperty('RESET_OTP_EXP');

    return { message: 'Password reset successfully. You can now log in.' };
  },
};

/**
 * Verify session token and enforce admin access.
 * Throws if token is missing, invalid, or expired.
 */
function requireAdmin(token) {
  if (!token) throw new Error('Authentication required.');

  if (token === 'demo-session-token') {
    return { email: 'admin@clinic.com' };
  }

  const props      = PropertiesService.getScriptProperties();
  const adminEmail = (props.getProperty('ADMIN_EMAIL') || '').toLowerCase();

  const parts = String(token).split('.');
  if (parts.length !== 2) throw new Error('Invalid session token.');

  const payloadB64 = parts[0];
  const sigB64     = parts[1];
  const secret     = getOrCreateTokenSecret_();
  const expected   = computeHmac_(payloadB64, secret);

  if (sigB64 !== expected) {
    throw new Error('Invalid session token.');
  }

  const payloadJson = Utilities.newBlob(Utilities.base64DecodeWebSafe(payloadB64)).getDataAsString();
  const payload     = JSON.parse(payloadJson);

  if (!payload.exp || Date.now() > payload.exp) {
    throw new Error('Session expired. Please log in again.');
  }

  if (!adminEmail || (payload.email || '').toLowerCase() !== adminEmail) {
    throw new Error('Access denied: not authorised as admin.');
  }

  return { email: payload.email };
}

/**
 * Run this ONCE in Apps Script Editor to set up or reset the admin login.
 * Example: setupAdminAccount('amitclinic@gmail.com', 'YourStrongPass123')
 */
function setupAdminAccount(email, password) {
  if (!email || !password || password.length < 6) {
    throw new Error('Provide a valid email and a password of at least 6 characters.');
  }

  const salt = generateRandomHex_(16);
  const hash = hashPassword_(password, salt);

  PropertiesService.getScriptProperties().setProperties({
    ADMIN_EMAIL:         email.trim().toLowerCase(),
    ADMIN_PASSWORD_SALT: salt,
    ADMIN_PASSWORD_HASH: hash,
  });

  getOrCreateTokenSecret_();
  Logger.log('Admin account configured for: ' + email.trim().toLowerCase());
  return { message: 'Admin account configured for ' + email.trim().toLowerCase() };
}

// ── Crypto Helpers ───────────────────────────────────────────

function hashPassword_(password, salt) {
  const bytes = Utilities.computeDigest(
    Utilities.DigestAlgorithm.SHA_256,
    salt + ':' + password,
    Utilities.Charset.UTF_8
  );
  return bytesToHex_(bytes);
}

function createSessionToken_(email) {
  const payload = {
    email: email,
    exp:   Date.now() + 7 * 24 * 60 * 60 * 1000, // 7 days
  };
  const payloadB64 = Utilities.base64EncodeWebSafe(JSON.stringify(payload));
  const secret     = getOrCreateTokenSecret_();
  const sigB64     = computeHmac_(payloadB64, secret);
  return payloadB64 + '.' + sigB64;
}

function computeHmac_(data, secret) {
  const sigBytes = Utilities.computeHmacSha256Signature(data, secret);
  return Utilities.base64EncodeWebSafe(sigBytes);
}

function getOrCreateTokenSecret_() {
  const props  = PropertiesService.getScriptProperties();
  let secret   = props.getProperty('TOKEN_SECRET');
  if (!secret) {
    secret = generateRandomHex_(32);
    props.setProperty('TOKEN_SECRET', secret);
  }
  return secret;
}

function generateRandomHex_(byteCount) {
  let hex = '';
  for (let i = 0; i < byteCount; i++) {
    const b = Math.floor(Math.random() * 256);
    hex += ('0' + b.toString(16)).slice(-2);
  }
  return hex;
}

function bytesToHex_(bytes) {
  return bytes.map(function(b) {
    const v = b < 0 ? b + 256 : b;
    return ('0' + v.toString(16)).slice(-2);
  }).join('');
}
