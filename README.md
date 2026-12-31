# Doctor Website — Master README

A production-ready, reusable Doctor Profile & Appointment Booking Website.
Built with React + Vite + Tailwind CSS (frontend) and Google Apps Script + Google Sheets (backend).

## Quick Start (Development)

```bash
# Install dependencies
npm install

# Copy env template
cp .env.example .env
# (Edit .env with your Firebase + Apps Script config)

# Start dev server
npm run dev
```

The app runs in **demo mode** (no backend required) when VITE_APPS_SCRIPT_URL is not configured.

## Project Structure

```
doctor-website/
├── src/
│   ├── components/
│   │   ├── ui/        # Toast, Modal, Badge, Spinner, ConfirmDialog
│   │   └── layout/    # Navbar, Footer, AdminSidebar, Layouts
│   ├── pages/
│   │   ├── public/    # Home, About, Services, Gallery, Contact, Booking
│   │   ├── admin/     # Dashboard, Profile, Clinic, Gallery, Services, Appointments, WorkingHours, Settings
│   │   └── auth/      # Login, ForgotPassword
│   ├── services/      # firebase.js, api.js
│   ├── context/       # AuthContext, SettingsContext
│   ├── hooks/         # useAuth, useToast
│   └── utils/         # dates.js, validators.js, formatters.js
├── backend/           # 8 Google Apps Script .gs files
│   ├── Code.gs        # Router
│   ├── Database.gs    # Sheet helpers + setupDatabase()
│   ├── Auth.gs        # Firebase token verification
│   ├── Validation.gs  # Input sanitisation
│   ├── Settings.gs    # Clinic settings CRUD
│   ├── Appointment.gs # Booking + LockService + slot generation
│   ├── Gallery.gs     # Image management
│   └── Services.gs    # Services CRUD
└── deployment/        # Setup guides and checklists
```

## Phases

| Phase | Status | Description |
|-------|--------|-------------|
| 1 | ✅ COMPLETE | Architecture + Project Setup + Full Public UI + Admin UI |
| 2 | 🔜 Next | Google Apps Script backend + Sheets integration |
| 3 | ⏳ | Firebase Auth + Admin panel live connection |
| 4 | ⏳ | Gallery: Google Drive file upload |
| 5 | ⏳ | Appointment booking: live double-booking prevention |
| 6 | ⏳ | Security hardening + Testing + Deployment |

## Security Architecture
- Firebase ID tokens verified **server-side** in Apps Script via REST API
- Admin email stored in **Script Properties** (not in code or Sheets)
- LockService prevents concurrent double bookings
- Input sanitised on both frontend and backend
- No plaintext passwords in Sheets

## Per-Doctor Deployment
See `deployment/deployment-guide.md` for the full checklist.
