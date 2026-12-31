// ============================================================
// Settings.gs — Read and update clinic settings
// ============================================================

var Settings = {

  get: function() {
    const rows = getAllRows('Settings');
    if (rows.length === 0) return { settings: {} };
    // Settings sheet has a single data row
    return { settings: rows[0] };
  },

  update: function(token, body) {
    requireAdmin(token); // throws if not admin

    const now = new Date().toISOString();
    const rows = getAllRows('Settings');

    // Whitelist of editable fields
    const allowed = [
      'doctor_name','qualification','specialization','experience','about','profile_image',
      'clinic_name','clinic_address','google_map_link','clinic_phone','clinic_email',
      'logo_url','consultation_fee','working_days','whatsapp_number','booking_enabled',
      'gallery_enabled','theme_color','morning_start','morning_end','evening_start',
      'evening_end','slot_duration','opening_time','closing_time',
    ];

    const updates = { updated_at: now };
    allowed.forEach(key => {
      if (body[key] !== undefined) updates[key] = sanitizeString(String(body[key]));
    });

    if (rows.length === 0) {
      // No settings row yet — create it
      appendRow('Settings', { setting_id: 'SETTING-001', ...updates });
    } else {
      updateRowWhere('Settings', 'setting_id', rows[0].setting_id, updates);
    }

    return { message: 'Settings updated.' };
  },
};
