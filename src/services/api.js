// ============================================================
// API Service — all backend calls go through Google Apps Script
// The Apps Script URL is read from VITE_APPS_SCRIPT_URL.
// ============================================================
import { getStoredToken } from './auth';

const BASE_URL = import.meta.env.VITE_APPS_SCRIPT_URL;

export function isBackendConfigured() {
  return Boolean(
    BASE_URL &&
    !BASE_URL.includes('YOUR_SCRIPT') &&
    BASE_URL.startsWith('http')
  );
}

/** Generic GET — passes token in query string to avoid CORS preflight */
async function get(action, params = {}, authenticated = false) {
  const url = new URL(BASE_URL);
  url.searchParams.set('action', action);
  Object.entries(params).forEach(([k, v]) => {
    if (v !== undefined && v !== null) url.searchParams.set(k, v);
  });

  if (authenticated) {
    const token = getStoredToken();
    if (!token) throw new Error('Not authenticated');
    url.searchParams.set('token', token);
  }

  const res = await fetch(url.toString(), { method: 'GET' });
  if (!res.ok) throw new Error(`API error ${res.status}`);
  const data = await res.json();
  if (!data.success) throw new Error(data.message || 'API returned failure');
  return data;
}

/** Generic POST — uses text/plain to avoid CORS preflight with Apps Script */
async function post(action, body = {}, authenticated = false) {
  const payload = { action, ...body };

  if (authenticated) {
    const token = getStoredToken();
    if (!token) throw new Error('Not authenticated');
    payload.token = token;
  }

  const res = await fetch(BASE_URL, {
    method: 'POST',
    headers: { 'Content-Type': 'text/plain;charset=utf-8' },
    body: JSON.stringify(payload),
  });
  if (!res.ok) throw new Error(`API error ${res.status}`);
  const data = await res.json();
  if (!data.success) throw new Error(data.message || 'API returned failure');
  return data;
}

// ---- Endpoints -------------------------------------------------------

export const api = {
  // Public endpoints
  getSettings:       ()        => get('getSettings'),
  getServices:       ()        => get('getServices'),
  getGallery:        ()        => get('getGallery'),
  getAvailableSlots: (date)    => get('getAvailableSlots', { date }),
  createAppointment: (payload) => post('createAppointment', payload),

  // Auth endpoints (Google Apps Script)
  auth: {
    login:         (email, password)              => post('login', { email, password }),
    verifyToken:   ()                             => get('verifyToken', {}, true),
    forgotPassword:(email)                        => post('forgotPassword', { email }),
    resetPassword: (email, otp, newPassword)      => post('resetPassword', { email, otp, newPassword }),
    changePassword:(currentPassword, newPassword) => post('changePassword', { currentPassword, newPassword }, true),
  },

  // Admin endpoints (require Apps Script session token)
  admin: {
    updateSettings:   (data)        => post('updateSettings',   data, true),
    uploadImage:      (data)        => post('uploadImage',      data, true),
    deleteImage:      (imageId)     => post('deleteImage',     { imageId }, true),
    updateImageOrder: (images)      => post('updateImageOrder', { images }, true),
    addService:       (data)        => post('addService',       data, true),
    updateService:    (data)        => post('updateService',    data, true),
    deleteService:    (serviceId)   => post('deleteService',   { serviceId }, true),
    getAppointments:  (params = {}) => get('getAppointments',  params, true),
    updateAppointmentStatus: (id, status) =>
      post('updateAppointmentStatus', { appointmentId: id, status }, true),
    getDashboardStats: ()           => get('getDashboardStats', {}, true),
  },
};
