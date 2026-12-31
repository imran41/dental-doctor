# Product Requirements Document (PRD)

## 1. Product Overview
A reusable, white-label **Doctor Profile & Appointment Booking Website** built for individual doctors and clinics in India (especially Tier-2 and Tier-3 cities such as Darbhanga, Bihar).

### Business Model
- **One-time development and handover (Option A: Separate Deployment per Doctor).**
- A single master repository is configured via environment variables and deployed independently for each doctor.
- After handover, the doctor operates their website, appointments, services, clinic timings, and gallery independently via `/admin` with zero ongoing developer intervention.

---

## 2. Target Users & Personas
1. **Patient (Public Visitor):** Searches for clinic timings/location, checks consultation fees and services, views clinic photos, books an appointment online, or contacts the clinic via phone/WhatsApp.
2. **Doctor / Clinic Admin:** Logs into `/admin` to manage daily appointments (confirm/cancel/complete/export CSV), update profile/clinic details, configure working hours, toggle services, and upload gallery photos.
3. **Developer / Deployer:** Clones/configures the master repo, initializes a new Google Sheet + Apps Script + Drive folder, deploys to Vercel with a custom domain, tests, and hands over ownership.

---

## 3. Functional Requirements

### 3.1 Public Website (`/`)
- **Homepage:** Clinic logo, doctor name, profile photo, qualification, specialization, years of experience, short bio, "Book Appointment" CTA, WhatsApp contact button, clinic timings summary.
- **About Doctor (`/about`):** Detailed biography, qualifications, specializations, experience, consultation fee.
- **Services (`/services`):** Dynamically loaded active services from Google Sheets with description and INR (`₹`) fee.
- **Gallery (`/gallery`):** Responsive grid of active clinic photos with title/description and interactive lightbox.
- **Appointment Booking (`/book`):**
  1. Select valid working date (next 30 days; non-working days disabled).
  2. View dynamically generated Morning & Evening slots (booked slots disabled).
  3. Enter Patient Name, 10-digit Indian mobile number, and optional Reason for Visit.
  4. Backend validates inputs, checks working hours, acquires `LockService`, prevents duplicate bookings, saves with `PENDING` status, and returns confirmation ID.
- **Contact (`/contact`):** Address, phone, email, WhatsApp button, working hours, embedded Google Map.
- **Footer:** Clinic/doctor details, quick links, Privacy Policy (`/privacy`), Terms & Conditions (`/terms`).

### 3.2 Doctor Admin Panel (`/admin`)
Protected by Google Apps Script session authentication:
- **Dashboard (`/admin`):** Total, Today, Pending, Confirmed, Cancelled, and Completed appointment counts + today's bookings table.
- **My Profile (`/admin/profile`):** Edit doctor name, qualification, specialization, experience, consultation fee, biography, profile image.
- **Clinic Info & Branding (`/admin/clinic`):** Edit clinic name, logo URL, address, Google Maps link, phone, WhatsApp number, email, theme color.
- **Gallery Management (`/admin/gallery`):** Add, preview, show/hide, reorder, and delete clinic images.
- **Services Management (`/admin/services`):** Add, edit, delete, and toggle active/inactive services with INR pricing.
- **Appointments (`/admin/appointments`):** Search by patient name/phone, filter by date & status, Confirm / Cancel / Mark Completed actions, CSV export.
- **Working Hours (`/admin/working-hours`):** Configure working days, Morning & Evening session start/end times, slot duration (`10`–`60` mins), and online booking toggle.
- **Settings (`/admin/settings`):** Toggle online booking and gallery visibility, change admin password.
- **Auth Pages:** `/admin/login` and `/admin/forgot-password` (6-digit email OTP reset).

---

## 4. Non-Functional Requirements
- **Localization:** `Asia/Kolkata` (IST) timezone, `₹` INR currency formatting, 10-digit Indian mobile validation (`^[6-9]\d{9}$`).
- **Responsiveness:** Mobile-first design across desktop, tablet, and mobile viewports.
- **Security & Isolation:** Strict per-doctor infrastructure isolation; no plaintext passwords in Sheets; no secrets in frontend code; server-side authorization on every admin API call.
- **Demo Mode:** Frontend gracefully runs with demo data when `VITE_APPS_SCRIPT_URL` is not configured.
