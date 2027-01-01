import { createContext, useContext, useEffect, useState } from 'react';
import { api } from '../services/api';

const SettingsContext = createContext(null);

// Demo / fallback settings used during development when backend is not configured
export const DEMO_SETTINGS = {
  doctor_name:      'Dr. Bhawesh Bharti',
  qualification:    'Dental Surgeon',
  specialization:   'Dental Clinic & Oral Care',
  experience:       '26',
  about:            'Dr. Bhawesh Bharti is a trusted Dental Surgeon at Darbhanga Dental Clinic (दरभंगा डेंटल क्लिनिक), Benta, Hospital Road, Laheriasarai, Darbhanga. Rated 4.9★ across 850+ Google reviews for gentle, honest care including Root Canal Treatment (RCT), Zirconia crowns, extractions, bridge work, and orthodontic treatment.',
  profile_image:    '/doctor-profile.jpg',
  clinic_name:      'Darbhanga Dental Clinic',
  clinic_address:   'Infront of Vikky Complex, Hospital Road, Benta, Laheriasarai, Darbhanga, Bihar 846001',
  google_map_link:  'https://maps.app.goo.gl/UXomprEmkLKMuHke9',
  clinic_phone:     '+91 94314 03206',
  clinic_email:     'darbhangadentalclinic@gmail.com',
  logo_url:         '/logo.png',
  consultation_fee: '200',
  opening_time:     '09:00',
  closing_time:     '19:00',
  working_days:     'Monday,Tuesday,Wednesday,Thursday,Friday,Saturday',
  whatsapp_number:  '919431403206',
  booking_enabled:  'true',
  gallery_enabled:  'true',
  theme_color:      '#028090',
  morning_start:    '09:00',
  morning_end:      '13:00',
  evening_start:    '13:00',
  evening_end:      '19:00',
  slot_duration:    '15',
};

export function SettingsProvider({ children }) {
  const [settings, setSettings] = useState(DEMO_SETTINGS);
  const [loading,  setLoading]  = useState(true);
  const [error,    setError]    = useState(null);

  useEffect(() => {
    const scriptUrl = import.meta.env.VITE_APPS_SCRIPT_URL;
    if (!scriptUrl || scriptUrl.includes('YOUR_SCRIPT')) {
      // No backend configured — use demo data
      setLoading(false);
      return;
    }

    api.getSettings()
      .then((data) => {
        const raw = data.settings || {};
        const isPlaceholder = !raw.doctor_name || raw.doctor_name === 'Doctor Name' || raw.clinic_name === 'My Clinic';
        const invalidPhone = !raw.clinic_phone || String(raw.clinic_phone).startsWith('#');
        setSettings(
          isPlaceholder
            ? DEMO_SETTINGS
            : {
                ...DEMO_SETTINGS,
                ...raw,
                clinic_phone: invalidPhone ? DEMO_SETTINGS.clinic_phone : raw.clinic_phone,
                logo_url: raw.logo_url || DEMO_SETTINGS.logo_url,
                profile_image: raw.profile_image || DEMO_SETTINGS.profile_image,
              }
        );
        setLoading(false);
      })
      .catch((err) => {
        console.error('Failed to load settings:', err);
        setError(err.message);
        setLoading(false);
      });
  }, []);

  const refreshSettings = () => {
    api.getSettings().then((data) => setSettings(data.settings)).catch(console.error);
  };

  return (
    <SettingsContext.Provider value={{ settings, loading, error, refreshSettings, setSettings }}>
      {children}
    </SettingsContext.Provider>
  );
}

export function useSettings() {
  const ctx = useContext(SettingsContext);
  if (!ctx) throw new Error('useSettings must be used inside SettingsProvider');
  return ctx;
}
