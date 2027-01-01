// ============================================================
// Database.gs — Low-level Sheets read/write helpers
// ============================================================

const APPOINTMENTS_SPREADSHEET_ID = '1Firic3R9OJ28maaeDRtHykOXWksipoYAps-UoySxHqA';

/** Returns the active spreadsheet (Settings, Gallery, Services) */
function getSpreadsheet() {
  return SpreadsheetApp.getActiveSpreadsheet();
}

/** Returns the spreadsheet that stores the given sheet */
function getSpreadsheetForSheet(name) {
  if (name === 'Appointments') {
    const id = PropertiesService.getScriptProperties().getProperty('APPOINTMENTS_SPREADSHEET_ID') || APPOINTMENTS_SPREADSHEET_ID;
    return SpreadsheetApp.openById(id);
  }
  return getSpreadsheet();
}

/** Returns a named sheet, throws if not found */
function getSheet(name) {
  const ss = getSpreadsheetForSheet(name);
  let sheet = ss.getSheetByName(name);
  if (!sheet && name === 'Appointments') {
    sheet = ss.getSheets()[0] || null;
  }
  if (!sheet) throw new Error('Sheet "' + name + '" not found. Run setupDatabase() first.');
  return sheet;
}

/** Returns all rows as array of objects keyed by header */
function getAllRows(sheetName) {
  const sheet = getSheet(sheetName);
  const data  = sheet.getDataRange().getValues();
  if (data.length < 2) return [];
  const headers = data[0];
  const tz = Session.getScriptTimeZone() || 'Asia/Kolkata';
  return data.slice(1).map(row => {
    const obj = {};
    headers.forEach((h, i) => {
      const val = row[i];
      if (val instanceof Date) {
        if (val.getFullYear() === 1899) {
          obj[h] = Utilities.formatDate(val, tz, 'HH:mm');
        } else if (String(h).endsWith('_date')) {
          obj[h] = Utilities.formatDate(val, tz, 'yyyy-MM-dd');
        } else {
          obj[h] = val.toISOString();
        }
      } else {
        obj[h] = String(val ?? '');
      }
    });
    return obj;
  });
}

/** Prevent Google Sheets from interpreting strings starting with + or = as formulas */
function safeCellValue_(val) {
  if (typeof val === 'string' && /^[+=]/.test(val)) {
    return "'" + val;
  }
  return val;
}

/** Append a row using an object (keys must match header row) */
function appendRow(sheetName, obj) {
  const sheet   = getSheet(sheetName);
  const headers = sheet.getRange(1, 1, 1, sheet.getLastColumn()).getValues()[0];
  const row     = headers.map(h => safeCellValue_(obj[h] ?? ''));
  sheet.appendRow(row);
}

/** Update a specific row by matching column+value */
function updateRowWhere(sheetName, matchCol, matchVal, updates) {
  const sheet   = getSheet(sheetName);
  const data    = sheet.getDataRange().getValues();
  const headers = data[0];
  const colIdx  = headers.indexOf(matchCol);
  if (colIdx === -1) throw new Error('Column not found: ' + matchCol);

  for (let r = 1; r < data.length; r++) {
    if (String(data[r][colIdx]) === String(matchVal)) {
      Object.keys(updates).forEach(key => {
        const ci = headers.indexOf(key);
        if (ci !== -1) sheet.getRange(r + 1, ci + 1).setValue(safeCellValue_(updates[key]));
      });
      return true;
    }
  }
  return false;
}

/** Delete a row by matching column+value */
function deleteRowWhere(sheetName, matchCol, matchVal) {
  const sheet   = getSheet(sheetName);
  const data    = sheet.getDataRange().getValues();
  const headers = data[0];
  const colIdx  = headers.indexOf(matchCol);
  if (colIdx === -1) return false;

  for (let r = data.length - 1; r >= 1; r--) {
    if (String(data[r][colIdx]) === String(matchVal)) {
      sheet.deleteRow(r + 1);
      return true;
    }
  }
  return false;
}

/** Generate a unique ID: prefix + timestamp + random */
function generateId(prefix) {
  return prefix + '-' + new Date().getTime() + '-' + Math.floor(Math.random() * 1000);
}

// ── Setup ────────────────────────────────────────────────────

/**
 * Run this ONCE after creating the spreadsheet.
 * Creates all required sheets with correct headers.
 */
function setupDatabase() {
  const ss = getSpreadsheet();

  const sheets = {
    Settings: ['setting_id','doctor_name','qualification','specialization','experience','about',
                'profile_image','clinic_name','clinic_address','google_map_link','clinic_phone',
                'clinic_email','logo_url','consultation_fee','opening_time','closing_time',
                'working_days','whatsapp_number','booking_enabled','gallery_enabled','theme_color',
                'morning_start','morning_end','evening_start','evening_end','slot_duration','updated_at'],
    Appointments: ['appointment_id','patient_name','patient_phone','appointment_date',
                   'appointment_time','reason','booking_status','created_at','updated_at'],
    Gallery:  ['image_id','image_url','image_title','image_description','display_order','is_active','uploaded_at'],
    Services: ['service_id','service_name','description','price','is_active','created_at','updated_at'],
  };

  Object.entries(sheets).forEach(([name, headers]) => {
    const targetSs = getSpreadsheetForSheet(name);
    let sheet = targetSs.getSheetByName(name);
    if (!sheet && name === 'Appointments' && targetSs.getSheets().length > 0 && targetSs.getSheets()[0].getLastRow() === 0) {
      sheet = targetSs.getSheets()[0];
      sheet.setName(name);
    }
    if (!sheet) {
      sheet = targetSs.insertSheet(name);
    }
    // Only write headers if the sheet is empty
    if (sheet.getLastRow() === 0) {
      sheet.appendRow(headers);
      sheet.getRange(1, 1, 1, headers.length).setFontWeight('bold').setBackground('#1e40af').setFontColor('#ffffff');
    }
  });

  // Seed default Settings row if empty
  const settingsSheet = ss.getSheetByName('Settings');
  if (settingsSheet.getLastRow() < 2) {
    settingsSheet.appendRow([
      'SETTING-001','Dr. Bhawesh Bharti','Dental Surgeon','Dental Clinic & Oral Care','26',
      'Dr. Bhawesh Bharti is a trusted Dental Surgeon at Darbhanga Dental Clinic, Benta, Hospital Road, Laheriasarai, Darbhanga.','/doctor-profile.jpg',
      'Darbhanga Dental Clinic','Infront of Vikky Complex, Hospital Road, Benta, Laheriasarai, Darbhanga, Bihar 846001',
      'https://maps.app.goo.gl/UXomprEmkLKMuHke9',
      "'+91 94314 03206",'darbhangadentalclinic@gmail.com','/logo.png',
      '200','09:00','19:00','Monday,Tuesday,Wednesday,Thursday,Friday,Saturday',
      '919431403206','true','true','#2563eb','09:00','13:00','13:00','19:00','15',
      new Date().toISOString(),
    ]);
  }

  return { message: 'Database setup complete.' };
}
