# Graph Report - .  (2026-12-31)

## Corpus Check
- 59 files · ~74,544 words
- Verdict: corpus is large enough that graph structure adds value.

## Summary
- 260 nodes · 543 edges · 28 communities (18 shown, 10 thin omitted)
- Extraction: 98% EXTRACTED · 2% INFERRED · 0% AMBIGUOUS · INFERRED: 11 edges (avg confidence: 0.89)
- Token cost: 0 input · 0 output

## Community Hubs (Navigation)
- Public Layout & Settings Context
- UI Components & Admin Pages
- Dashboard & Appointment Booking
- Runtime Package Dependencies
- Build & Lint DevDependencies
- Admin Auth & Navigation
- Apps Script Security Architecture
- Clinic Services & Doctor Portrait
- Backend Auth & Concurrency Rules
- Clinic Logo & Brand Identity
- Deployment & Isolation Model
- Hosting & Drive Integration
- Clinic Metadata & Typography
- Site Favicon Iconography
- Public Frontend Requirements
- Google Sheets Schema Design
- Database Setup & Sheets
- React Application Entry Point
- Frontend & Non-Functional Rules
- Vercel Routing Configuration
- System Architecture Overview
- Gallery & Services CRUD Phase
- Six-Phase Development Plan
- Target Users & Personas

## God Nodes (most connected - your core abstractions)
1. `useSettings()` - 33 edges
2. `whatsappUrl()` - 16 edges
3. `useToast()` - 15 edges
4. `Spinner()` - 14 edges
5. `api` - 14 edges
6. `BookingPage()` - 13 edges
7. `formatTime12()` - 12 edges
8. `useAuth()` - 11 edges
9. `AppointmentsPage()` - 9 edges
10. `ToastContainer()` - 8 edges

## Surprising Connections (you probably didn't know these)
- `Script Properties Credential Storage` --semantically_similar_to--> `Security Architecture`  [INFERRED] [semantically similar]
  deployment/script-properties.md → README.md
- `Non-Functional Requirements` --semantically_similar_to--> `Frontend & UI/UX Rules`  [INFERRED] [semantically similar]
  prd.md → rules.md
- `Public Website Requirements` --conceptually_related_to--> `Frontend Folder Structure`  [INFERRED]
  prd.md → architecture.md
- `Phase 6: Security Hardening, Dual-Doctor Testing & Handover` --conceptually_related_to--> `Deployment & Handover Rules`  [INFERRED]
  phases.md → rules.md
- `Phase 6: Security Hardening, Dual-Doctor Testing & Handover` --references--> `Option A Deployment & Isolation Model`  [EXTRACTED]
  phases.md → architecture.md

## Import Cycles
- None detected.

## Hyperedges (group relationships)
- **Google Apps Script & Sheets Backend Stack** — readme_apps_script_backend, readme_google_sheets, deployment_deployment_guide_web_app, deployment_deployment_guide_google_sheets_tabs [EXTRACTED 1.00]
- **Per-Doctor Infrastructure Isolation** — architecture_option_a_isolation_model, prd_product_overview, rules_isolation_standards, phases_phase_6_hardening_handover [EXTRACTED 1.00]
- **Apps Script Security & Concurrency Architecture** — architecture_apps_script_auth, architecture_cors_strategy, architecture_concurrency_protection, rules_backend_security [EXTRACTED 1.00]
- **Per-Doctor Deployment Lifecycle** — deployment_deployment_guide_setupdatabase, deployment_deployment_guide_web_app, deployment_deployment_guide_vercel_deployment, deployment_doctor_handover_guide_admin_panel [INFERRED 0.85]
- **Admin Credential Provisioning Flow** — deployment_script_properties_initadmin, deployment_deployment_guide_setupadminaccount, deployment_script_properties_script_properties, deployment_script_properties_salted_password_hash, deployment_script_properties_token_secret [EXTRACTED 1.00]
- **SPA HTML Shell** — index_root_mount, index_main_entry_script, index_google_fonts, index_favicon_logo [EXTRACTED 1.00]

## Communities (28 total, 10 thin omitted)

### Community 0 - "Public Layout & Settings Context"
Cohesion: 0.13
Nodes (22): App(), Footer(), NAV_LINKS, Navbar(), PublicLayout(), DEMO_SETTINGS, SettingsContext, SettingsProvider() (+14 more)

### Community 1 - "UI Components & Admin Pages"
Cohesion: 0.15
Nodes (22): ConfirmDialog(), Modal(), Spinner(), ToastContainer(), useToast(), DEMO_APTS, ClinicPage(), compressImageToDataUrl() (+14 more)

### Community 2 - "Dashboard & Appointment Booking"
Cohesion: 0.15
Nodes (24): Badge(), StatusBadge(), AppointmentsPage(), getWeekEndISO(), DashboardPage(), DEMO_RECENT, DEMO_STATS, formatTimestamp() (+16 more)

### Community 3 - "Runtime Package Dependencies"
Cohesion: 0.07
Nodes (26): axios, date-fns, lucide-react, react, react-dom, react-hot-toast, react-router-dom, dependencies (+18 more)

### Community 4 - "Build & Lint DevDependencies"
Cohesion: 0.09
Nodes (23): autoprefixer, eslint, eslint-plugin-react, eslint-plugin-react-hooks, eslint-plugin-react-refresh, postcss, tailwindcss, @types/react (+15 more)

### Community 5 - "Admin Auth & Navigation"
Cohesion: 0.17
Nodes (16): AdminLayout(), AdminSidebar(), NAV_ITEMS, PageLoader(), AuthContext, AuthProvider(), useAuth(), useRequireAuth() (+8 more)

### Community 6 - "Apps Script Security Architecture"
Cohesion: 0.17
Nodes (12): setupAdminAccount(), initAdmin(), Salted SHA-256 Password Hash, Script Properties Credential Storage, TOKEN_SECRET (HMAC-SHA256), Google Apps Script Backend, Demo Mode, Doctor Website (+4 more)

### Community 7 - "Clinic Services & Doctor Portrait"
Cohesion: 0.22
Nodes (11): Branded Clinic Backdrop with Tooth and Dental Mirror, Darbhanga Dental Clinic Brand & Logo, Cosmetic Dentistry Service, Dental Implants Service, General Dentistry Service, Lead Dentist in White Lab Coat and Stethoscope, Orthodontics Service, Doctor Profile Portrait (doctor-profile.jpg) (+3 more)

### Community 8 - "Backend Auth & Concurrency Rules"
Cohesion: 0.25
Nodes (8): Google Apps Script Authentication, Appointment Concurrency Protection, CORS Preflight Avoidance Strategy, Phase 1: Architecture, Setup & UI, Phase 3: Auth, Profile & Clinic Management, Phase 5: Booking, Scheduling & Concurrency, Doctor Admin Panel Requirements, Backend & Security Rules

### Community 9 - "Clinic Logo & Brand Identity"
Cohesion: 0.38
Nodes (7): Darbhanga Dental Clinic Wordmark and Teal Pill Badge, Darbhanga Dental Clinic Logo, Dental Care and Local Darbhanga Heritage Brand Identity, Darbhanga Heritage Palace Architectural Silhouette, Navy Blue, Cyan-Teal, and White Color Scheme, Tagline: Healthy Smile... Healthy Life..., Stylized Tooth Icon with Sparkle and Orbiting Swoosh

### Community 10 - "Deployment & Isolation Model"
Cohesion: 0.33
Nodes (6): Environment Configuration, Option A Deployment & Isolation Model, Phase 6: Security Hardening, Dual-Doctor Testing & Handover, Doctor Profile & Appointment Booking PRD, Deployment & Handover Rules, Architecture & Isolation Rules

### Community 11 - "Hosting & Drive Integration"
Cohesion: 0.40
Nodes (5): Vercel Deployment, Apps Script Web App, Doctor Admin Panel, Google Drive Gallery Sharing, Admin Password Reset

### Community 12 - "Clinic Metadata & Typography"
Cohesion: 0.50
Nodes (4): Darbhanga Dental Clinic, Dr. Bhawesh Bharti, Clinic Favicon (/logo.png), Google Fonts (Plus Jakarta Sans & Playfair Display)

### Community 13 - "Site Favicon Iconography"
Cohesion: 0.67
Nodes (3): Blue Rounded Background (#2563eb), Site Favicon (Hospital Icon), Hospital Emoji Glyph (🏥)

## Knowledge Gaps
- **82 isolated node(s):** `name`, `private`, `version`, `type`, `dev` (+77 more)
  These have ≤1 connection - possible missing edges or undocumented components.
- **10 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `useSettings()` connect `Public Layout & Settings Context` to `UI Components & Admin Pages`, `Dashboard & Appointment Booking`, `Admin Auth & Navigation`?**
  _High betweenness centrality (0.026) - this node is a cross-community bridge._
- **Why does `devDependencies` connect `Build & Lint DevDependencies` to `Runtime Package Dependencies`?**
  _High betweenness centrality (0.024) - this node is a cross-community bridge._
- **What connects `name`, `private`, `version` to the rest of the system?**
  _82 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `Public Layout & Settings Context` be split into smaller, more focused modules?**
  _Cohesion score 0.13090418353576247 - nodes in this community are weakly interconnected._
- **Should `UI Components & Admin Pages` be split into smaller, more focused modules?**
  _Cohesion score 0.14509246088193456 - nodes in this community are weakly interconnected._
- **Should `Dashboard & Appointment Booking` be split into smaller, more focused modules?**
  _Cohesion score 0.14717741935483872 - nodes in this community are weakly interconnected._
- **Should `Runtime Package Dependencies` be split into smaller, more focused modules?**
  _Cohesion score 0.07407407407407407 - nodes in this community are weakly interconnected._