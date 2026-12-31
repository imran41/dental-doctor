# Development Phases — Doctor Website

Development follows a controlled 6-phase plan. Each phase is verified before moving to the next.

---

## Phase 1: Architecture, Project Setup & UI (Status: ✅ Complete)
- Designed system architecture, 4-tab Google Sheets schema, and per-doctor deployment model.
- Initialized React + Vite + Tailwind CSS + React Router + Lucide React project structure.
- Built responsive public website UI:
  - Home, About, Services, Gallery (with lightbox), Contact (with Google Maps & WhatsApp), 3-step Appointment Booking, Privacy Policy, Terms & Conditions.
- Built Doctor Admin Panel UI (`/admin`):
  - Dashboard, My Profile, Clinic Info, Gallery Management, Services Management, Appointments Table (filters + CSV export), Working Hours, Settings, Login, and Forgot Password.
- Configured demo-mode fallback so all UI flows work locally before connecting a live Sheet.
- Switched authentication architecture from Firebase to pure **Google Apps Script + Script Properties** (salted SHA-256 + HMAC-SHA256 tokens + MailApp OTP).

---

## Phase 2: Google Sheets Integration & Apps Script Backend (Status: 🔜 Next)
- Deploy `backend/*.gs` (`Code.gs`, `Database.gs`, `Auth.gs`, `Validation.gs`, `Settings.gs`, `Appointment.gs`, `Gallery.gs`, `Services.gs`) to a live Google Sheet.
- Run `setupDatabase()` to auto-initialize `Settings`, `Appointments`, `Gallery`, and `Services` tabs with headers and default seed data.
- Connect `VITE_APPS_SCRIPT_URL` in `.env` and verify end-to-end `getSettings`, `getServices`, `getGallery`, and `getAvailableSlots` against live Sheet data.

---

## Phase 3: Authentication, Profile & Clinic Management (Status: ⏳ Pending)
- Run `setupAdminAccount(email, password)` in Apps Script Script Properties.
- Verify live `/admin/login` session issuance, `verifyToken` persistence across page reloads, `changePassword`, and `forgotPassword` / `resetPassword` email OTP flow.
- Verify live saving of Doctor Profile (`ProfilePage`), Clinic Info & Branding (`ClinicPage`), Working Hours (`WorkingHoursPage`), and Website Toggles (`SettingsPage`) to the `Settings` sheet.

---

## Phase 4: Gallery & Google Drive Integration + Services CRUD (Status: ⏳ Pending)
- Enhance `Gallery.gs` and `GalleryAdminPage.jsx` to support direct file upload (base64 multipart) into the doctor's dedicated Google Drive folder with file type/size validation.
- Verify gallery image upload, deletion, reordering, and active/inactive toggling.
- Verify live Services CRUD (`addService`, `updateService`, `deleteService`) and dynamic rendering on `/services`.

---

## Phase 5: Appointment Booking, Scheduling & Concurrency (Status: ⏳ Pending)
- Test dynamic slot generation in `Asia/Kolkata` timezone across Morning & Evening sessions, holidays/non-working days, and past-date exclusion.
- Verify `LockService` double-booking prevention under concurrent requests.
- Verify admin appointment actions (`CONFIRMED`, `CANCELLED`, `COMPLETED`), slot release upon cancellation, search/date filters, and CSV export.

---

## Phase 6: Security Hardening, Dual-Doctor Testing & Handover (Status: ⏳ Pending)
- Perform unauthorized API access tests (missing/tampered/expired tokens rejected by `requireAdmin`).
- Create two independent test deployments:
  - **Doctor A:** Dr. Amit Kumar (`Amit_Clinic_DB`, `Amit_Clinic_Media`)
  - **Doctor B:** Dr. Neha Singh (`Neha_Clinic_DB`, `Neha_Clinic_Media`)
- Verify complete data isolation, mobile responsiveness, and custom domain setup on Vercel.
- Finalize handover kit (`deployment/deployment-guide.md`, `deployment/doctor-handover-guide.md`, `deployment/script-properties.md`).
