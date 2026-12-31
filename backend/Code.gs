// ============================================================
// Code.gs — Entry point: routes all doGet / doPost requests
// Deploy as: "Execute as: Me", "Who has access: Anyone"
// ============================================================

function doGet(e) {
  try {
    const action = (e && e.parameter && e.parameter.action) || '';
    const token  = getAuthToken(e, null);

    switch (action) {
      case 'getSettings':       return jsonResponse(Settings.get());
      case 'getServices':       return jsonResponse(Services.getAll());
      case 'getGallery':        return jsonResponse(Gallery.getAll());
      case 'getAvailableSlots': return jsonResponse(Appointment.getAvailableSlots(e.parameter.date));
      case 'verifyToken':       return jsonResponse(Auth.verifyToken(token));
      case 'getAppointments':   return jsonResponse(Appointment.getAll(token, e.parameter));
      case 'getDashboardStats': return jsonResponse(Appointment.getDashboardStats(token));
      default: return jsonError('Unknown action: ' + action);
    }
  } catch (err) {
    return jsonError(err.message);
  }
}

function doPost(e) {
  try {
    const body   = JSON.parse((e && e.postData && e.postData.contents) || '{}');
    const action = body.action || '';
    const token  = getAuthToken(e, body);

    switch (action) {
      // Auth endpoints
      case 'login':                   return jsonResponse(Auth.login(body));
      case 'changePassword':          return jsonResponse(Auth.changePassword(token, body));
      case 'forgotPassword':          return jsonResponse(Auth.forgotPassword(body));
      case 'resetPassword':           return jsonResponse(Auth.resetPassword(body));

      // Public endpoints
      case 'createAppointment':       return jsonResponse(Appointment.create(body));

      // Admin endpoints
      case 'updateAppointmentStatus': return jsonResponse(Appointment.updateStatus(token, body));
      case 'updateSettings':          return jsonResponse(Settings.update(token, body));
      case 'uploadImage':             return jsonResponse(Gallery.addImage(token, body));
      case 'deleteImage':             return jsonResponse(Gallery.deleteImage(token, body.imageId));
      case 'updateImageOrder':        return jsonResponse(Gallery.updateOrder(token, body.images));
      case 'addService':              return jsonResponse(Services.add(token, body));
      case 'updateService':           return jsonResponse(Services.update(token, body));
      case 'deleteService':           return jsonResponse(Services.remove(token, body.serviceId));
      default: return jsonError('Unknown action: ' + action);
    }
  } catch (err) {
    return jsonError(err.message);
  }
}

/** Extract token from POST body or GET query parameter (avoids CORS preflight) */
function getAuthToken(e, body) {
  if (body && body.token) return String(body.token).trim();
  if (e && e.parameter && e.parameter.token) return String(e.parameter.token).trim();
  if (e && e.parameter && e.parameter.Authorization) {
    return String(e.parameter.Authorization).replace('Bearer ', '').trim();
  }
  return '';
}

function jsonResponse(data) {
  return ContentService
    .createTextOutput(JSON.stringify({ success: true, ...data }))
    .setMimeType(ContentService.MimeType.JSON);
}

function jsonError(message, code) {
  return ContentService
    .createTextOutput(JSON.stringify({ success: false, message: message, code: code }))
    .setMimeType(ContentService.MimeType.JSON);
}
