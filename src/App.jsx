import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { SettingsProvider } from './context/SettingsContext';

// Layouts
import { PublicLayout }  from './components/layout/PublicLayout';
import { AdminLayout }   from './components/layout/AdminLayout';

// Public pages
import { HomePage }     from './pages/public/HomePage';
import { AboutPage }    from './pages/public/AboutPage';
import { ServicesPage } from './pages/public/ServicesPage';
import { GalleryPage }  from './pages/public/GalleryPage';
import { ContactPage }  from './pages/public/ContactPage';
import { BookingPage }  from './pages/public/BookingPage';

// Auth pages
import { LoginPage }          from './pages/auth/LoginPage';
import { ForgotPasswordPage } from './pages/auth/ForgotPasswordPage';

// Admin pages
import { DashboardPage }      from './pages/admin/DashboardPage';
import { ProfilePage }        from './pages/admin/ProfilePage';
import { ClinicPage }         from './pages/admin/ClinicPage';
import { GalleryAdminPage }   from './pages/admin/GalleryAdminPage';
import { ServicesAdminPage }  from './pages/admin/ServicesAdminPage';
import { AppointmentsPage }   from './pages/admin/AppointmentsPage';
import { WorkingHoursPage }   from './pages/admin/WorkingHoursPage';
import { SettingsPage }       from './pages/admin/SettingsPage';

// Static
import { PrivacyPage } from './pages/public/PrivacyPage';
import { TermsPage }   from './pages/public/TermsPage';

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <SettingsProvider>
          <Routes>
            {/* ── Public Routes ─────────────────────────── */}
            <Route element={<PublicLayout />}>
              <Route path="/"        element={<HomePage />}     />
              <Route path="/about"   element={<AboutPage />}    />
              <Route path="/services"element={<ServicesPage />} />
              <Route path="/gallery" element={<GalleryPage />}  />
              <Route path="/contact" element={<ContactPage />}  />
              <Route path="/book"    element={<BookingPage />}  />
              <Route path="/privacy" element={<PrivacyPage />}  />
              <Route path="/terms"   element={<TermsPage />}    />
            </Route>

            {/* ── Auth Routes ───────────────────────────── */}
            <Route path="/admin/login"           element={<LoginPage />}          />
            <Route path="/admin/forgot-password" element={<ForgotPasswordPage />} />

            {/* ── Admin Routes (protected via AdminLayout/useRequireAuth) ── */}
            <Route path="/admin" element={<AdminLayout />}>
              <Route index                   element={<DashboardPage />}     />
              <Route path="profile"          element={<ProfilePage />}       />
              <Route path="clinic"           element={<ClinicPage />}        />
              <Route path="gallery"          element={<GalleryAdminPage />}  />
              <Route path="services"         element={<ServicesAdminPage />} />
              <Route path="appointments"     element={<AppointmentsPage />}  />
              <Route path="working-hours"    element={<WorkingHoursPage />}  />
              <Route path="settings"         element={<SettingsPage />}      />
            </Route>

            {/* ── Fallback ──────────────────────────────── */}
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </SettingsProvider>
      </AuthProvider>
    </BrowserRouter>
  );
}
