# Doctor Website — Deployment Guide

## New Doctor Deployment Checklist (100% Google Sheets + Apps Script)

### Step 1 — Google Spreadsheet & Apps Script
1. Create a new Google Sheet: `Amit_Clinic_DB`
2. Go to **Extensions → Apps Script** → paste all 8 `.gs` files from `/backend/`
3. Run `setupDatabase()` once to create all 4 sheets (`Settings`, `Appointments`, `Gallery`, `Services`) with headers.
4. Run `setupAdminAccount('amitclinic@gmail.com', 'StrongPassword123')` once (via a temporary function in Apps Script, then delete the temporary function) to configure the doctor's admin email and salted password hash in **Script Properties**.

### Step 2 — Deploy Apps Script Web App
1. Apps Script → **Deploy → New Deployment**
2. Type: **Web app**
3. Execute as: **Me**
4. Who has access: **Anyone**
5. Authorize permissions (Sheets + MailApp for password reset OTPs)
6. Copy the **Web App URL** (`https://script.google.com/macros/s/.../exec`)

### Step 3 — Configure Frontend
1. `cp .env.example .env`
2. Set `VITE_APPS_SCRIPT_URL` to the Web App URL from Step 2
3. Set `VITE_DOCTOR_ID` and `VITE_SITE_NAME`

### Step 4 — Deploy to Vercel
```bash
npm install
npm run build
vercel --prod
```
Or connect your GitHub repo to Vercel and set `VITE_APPS_SCRIPT_URL` in Vercel Environment Variables.

### Step 5 — Custom Domain
1. In Vercel → Domains → Add domain (e.g. `amitclinic.com`)
2. Update DNS records with your domain registrar

### Step 6 — Test Checklist
- [ ] Public website loads
- [ ] Admin login works with email + password set in Step 1
- [ ] Profile & Clinic info updates save to `Settings` tab
- [ ] Service add/edit/delete updates `Services` tab
- [ ] Appointment booking creates a row in `Appointments` tab
- [ ] Admin can confirm/cancel appointments
- [ ] Gallery add/delete updates `Gallery` tab
- [ ] Forgot Password sends 6-digit OTP to admin email
- [ ] Mobile responsive

### Step 7 — Handover
Provide the doctor with:
- Admin login email + password
- Link to admin panel: `https://yourdomain.com/admin`
- Password reset: `https://yourdomain.com/admin/forgot-password`
- Google Sheet ownership (transfer/share as Owner)
- Vercel project ownership
