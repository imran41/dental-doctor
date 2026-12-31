# Technical Architecture — Doctor Profile & Appointment Booking Website

## 1. System Overview

```text
Patient / Doctor (Browser)
        │  HTTPS
        ▼
Vercel (React + Vite + Tailwind SPA)
        │  fetch() using VITE_APPS_SCRIPT_URL
        │  GET:  ?action=...&token=...
        │  POST: Content-Type: text/plain;charset=utf-8  { action, token, ... }
        ▼
Google Apps Script Web App (Code.gs)
        ├── Auth.gs        ──► Script Properties (Salted SHA-256 + HMAC-SHA256)
        │                  ──► MailApp (6-digit OTP password reset)
        ├── Database.gs    ──► Google Sheets (Settings, Appointments, Gallery, Services)
        ├── Appointment.gs ──► LockService (concurrency-safe slot booking)
        ├── Settings.gs    ──► Clinic & Doctor profile settings
        ├── Services.gs    ──► Dynamic medical services
        ├── Gallery.gs     ──► Clinic media metadata (+ Google Drive integration)
        └── Validation.gs  ──► Input sanitization & Indian mobile/date checks
```

---

## 2. Deployment & Isolation Model (Option A)

One reusable master codebase serves unlimited independent clinics. Every doctor receives a completely isolated stack:

| Resource | Example — Dr. Amit Kumar | Example — Dr. Neha Singh |
|---|---|---|
| Custom Domain | `amitclinic.com` | `nehaclinic.com` |
| Hosting | Vercel Project (`amit-clinic`) | Vercel Project (`neha-clinic`) |
| Database | Google Sheet (`Amit_Clinic_DB`) | Google Sheet (`Neha_Clinic_DB`) |
| Backend | Apps Script (`Amit_Clinic_Backend`) | Apps Script (`Neha_Clinic_Backend`) |
| Media Storage | Google Drive (`Amit_Clinic_Media`) | Google Drive (`Neha_Clinic_Media`) |
| Admin Auth | Script Properties (`ADMIN_EMAIL` + hash) | Script Properties (`ADMIN_EMAIL` + hash) |

No patient records, gallery images, clinic settings, or admin sessions are ever shared across doctors.

---

## 3. Environment Configuration

Only public, non-secret runtime values are placed in `.env`:

```env
VITE_APPS_SCRIPT_URL=https://script.google.com/macros/s/YOUR_SCRIPT_ID/exec
VITE_DOCTOR_ID=dr-amit-kumar
VITE_SITE_NAME=Amit Clinic
VITE_SITE_TAGLINE=Quality Healthcare in Darbhanga
```

Spreadsheet IDs, Drive folder IDs, password hashes, and signing secrets **never** appear in the frontend bundle.

---

## 4. Google Sheets Database Schema

Initialized automatically by `setupDatabase()` in `backend/Database.gs`:

1. **`Settings`** (single configuration row):
   `setting_id`, `doctor_name`, `qualification`, `specialization`, `experience`, `about`, `profile_image`, `clinic_name`, `clinic_address`, `google_map_link`, `clinic_phone`, `clinic_email`, `logo_url`, `consultation_fee`, `opening_time`, `closing_time`, `working_days`, `whatsapp_number`, `booking_enabled`, `gallery_enabled`, `theme_color`, `morning_start`, `morning_end`, `evening_start`, `evening_end`, `slot_duration`, `updated_at`
2. **`Appointments`**:
   `appointment_id`, `patient_name`, `patient_phone`, `appointment_date`, `appointment_time`, `reason`, `booking_status`, `created_at`, `updated_at`
3. **`Gallery`**:
   `image_id`, `image_url`, `image_title`, `image_description`, `display_order`, `is_active`, `uploaded_at`
4. **`Services`**:
   `service_id`, `service_name`, `description`, `price`, `is_active`, `created_at`, `updated_at`

---

## 5. Authentication & Security Architecture

- **100% Google Apps Script Auth (No Firebase):**
  - Admin credentials (`ADMIN_EMAIL`, `ADMIN_PASSWORD_SALT`, `ADMIN_PASSWORD_HASH`, `TOKEN_SECRET`) are stored in Apps Script **Script Properties** via `setupAdminAccount(email, password)`.
  - Passwords are hashed using **salted SHA-256** (`Utilities.computeDigest`). Plaintext passwords are never stored in Google Sheets.
  - Successful login returns a **7-day HMAC-SHA256 signed session token** (`base64url(payload).base64url(signature)`).
  - Every admin endpoint enforces `requireAdmin(token)` server-side.
  - **Forgot Password:** Generates a 15-minute 6-digit OTP stored in Script Properties and emails it to `ADMIN_EMAIL` via `MailApp.sendEmail()`.
- **CORS Strategy:**
  - `POST` requests use `Content-Type: text/plain;charset=utf-8` with `token` in the JSON body, and `GET` requests pass `token` as a query parameter. This avoids browser `OPTIONS` preflight requests, which Google Apps Script does not support.
- **Concurrency Protection:**
  - `Appointment.create()` acquires `LockService.getScriptLock()` (`waitLock(10000)`) before validating availability and inserting rows, preventing double bookings.

---

## 6. Frontend Folder Structure

```text
src/
├── components/
│   ├── layout/        # Navbar, Footer, AdminSidebar, PublicLayout, AdminLayout
│   └── ui/            # Badge, ConfirmDialog, Modal, Spinner, Toast
├── context/           # AuthContext, SettingsContext (with demo-mode fallback)
├── hooks/             # useAuth, useToast
├── pages/
│   ├── public/        # HomePage, AboutPage, ServicesPage, GalleryPage, ContactPage, BookingPage, PrivacyPage, TermsPage
│   ├── admin/         # DashboardPage, ProfilePage, ClinicPage, GalleryAdminPage, ServicesAdminPage, AppointmentsPage, WorkingHoursPage, SettingsPage
│   └── auth/          # LoginPage, ForgotPasswordPage
├── services/          # api.js, auth.js
├── styles/            # index.css (Tailwind CSS)
└── utils/             # dates.js (IST), validators.js (Indian mobile), formatters.js (INR)
```
