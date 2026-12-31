# Project Rules & Engineering Standards

## 1. Architecture & Isolation Rules
1. **Strict Per-Doctor Isolation:** Never share Google Sheets, Google Drive folders, Apps Script deployments, or admin credentials between two doctors.
2. **No Hardcoded Doctor Data:** Never hardcode clinic names, phone numbers, addresses, or doctor bios inside reusable components. Always read from `SettingsContext` (which fetches from Google Sheets, with `DEMO_SETTINGS` only as a dev fallback).
3. **No Secrets in Frontend Code:** Never put Spreadsheet IDs, Drive Folder IDs, password hashes, or signing secrets in `src/` or `.env`. Only `VITE_APPS_SCRIPT_URL` and non-sensitive display metadata belong in `.env`.

---

## 2. Backend & Security Rules (Google Apps Script)
1. **Zero Firebase:** Do not introduce Firebase SDKs or services. All database storage uses Google Sheets (`Database.gs`) and all authentication uses Apps Script (`Auth.gs` + `PropertiesService`).
2. **No Plaintext Passwords in Sheets:** Admin passwords must only be stored as **salted SHA-256 hashes** (`ADMIN_PASSWORD_HASH` + `ADMIN_PASSWORD_SALT`) in Apps Script **Script Properties**.
3. **Server-Side Auth on Every Admin Endpoint:** Every admin `doGet` / `doPost` action must call `requireAdmin(token)` to verify the HMAC-SHA256 signature, expiration, and `ADMIN_EMAIL`. Never trust client-supplied role or email fields.
4. **Concurrency Safety:** Always wrap appointment creation in `LockService.getScriptLock()` (`waitLock(10000)` + `finally { lock.releaseLock() }`) to prevent double bookings.
5. **Input Validation & Sanitization:** Sanitize all string inputs (`sanitizeString()`) to strip HTML tags and validate Indian mobile numbers (`^[6-9]\d{9}$`) and `Asia/Kolkata` dates on both frontend and backend.
6. **CORS Compatibility:** Keep `POST` requests using `Content-Type: text/plain;charset=utf-8` with `token` in the JSON body, and `GET` requests passing `token` as a query parameter (do not use custom `Authorization` headers that trigger `OPTIONS` preflight).

---

## 3. Frontend & UI/UX Rules
1. **Indian Clinic Standards:**
   - Format all prices in INR (`formatINR()`).
   - Format all dates and slots in `Asia/Kolkata` IST (`src/utils/dates.js`).
   - Validate phone numbers as 10-digit Indian mobile numbers (`isValidIndianMobile()`).
2. **Consistent UI Patterns:** Use Tailwind CSS utility classes from `src/styles/index.css` (`.btn-primary`, `.card`, `.input-field`, `.label`) and shared UI primitives (`Modal`, `ConfirmDialog`, `ToastContainer`, `Spinner`, `StatusBadge`).
3. **Clean Separation:** All network requests must go through `src/services/api.js`; never call `fetch(VITE_APPS_SCRIPT_URL)` directly inside page components.

---

## 4. Deployment & Handover Rules
1. **Clean Up Setup Snippets:** After running `setupAdminAccount(email, password)` in Apps Script, delete the temporary wrapper function so no plaintext password remains in the script editor.
2. **Verify Before Handover:** Confirm `npm run build` succeeds, test booking + double-booking prevention + admin login + OTP password reset, and transfer ownership of the Google Sheet, Drive folder, Vercel project, and domain to the doctor.
