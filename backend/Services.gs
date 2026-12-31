// ============================================================
// Services.gs — CRUD for clinic services
// ============================================================

var Services = {

  getAll: function() {
    const rows = getAllRows('Services').filter(s => s.is_active !== 'false' || true); // return all; frontend filters active
    return { services: rows };
  },

  add: function(token, body) {
    requireAdmin(token);
    if (!sanitizeString(body.service_name)) throw new Error('Service name is required.');

    const serviceId = generateId('SVC');
    const now       = new Date().toISOString();

    appendRow('Services', {
      service_id:   serviceId,
      service_name: sanitizeString(body.service_name),
      description:  sanitizeString(body.description || ''),
      price:        sanitizeString(body.price || ''),
      is_active:    body.is_active === 'false' ? 'false' : 'true',
      created_at:   now,
      updated_at:   now,
    });

    return { serviceId, message: 'Service added.' };
  },

  update: function(token, body) {
    requireAdmin(token);
    if (!body.service_id) throw new Error('service_id is required.');

    const updated = updateRowWhere('Services', 'service_id', body.service_id, {
      service_name: sanitizeString(body.service_name || ''),
      description:  sanitizeString(body.description  || ''),
      price:        sanitizeString(body.price         || ''),
      is_active:    body.is_active === 'false' ? 'false' : 'true',
      updated_at:   new Date().toISOString(),
    });

    if (!updated) throw new Error('Service not found: ' + body.service_id);
    return { message: 'Service updated.' };
  },

  remove: function(token, serviceId) {
    requireAdmin(token);
    const deleted = deleteRowWhere('Services', 'service_id', serviceId);
    if (!deleted) throw new Error('Service not found: ' + serviceId);
    return { message: 'Service deleted.' };
  },
};
