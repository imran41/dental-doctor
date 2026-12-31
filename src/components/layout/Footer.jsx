import { Link } from 'react-router-dom';
import { Phone, Mail, MapPin, Clock, Heart } from 'lucide-react';
import { useSettings } from '../../context/SettingsContext';
import { whatsappUrl } from '../../utils/formatters';

export function Footer() {
  const { settings } = useSettings();
  const year = new Date().getFullYear();

  return (
    <footer className="bg-gradient-to-b from-[#044f6e] to-[#033c54] text-slate-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10">

          {/* Brand */}
          <div>
            {settings.logo_url && (
              <div className="inline-block bg-white rounded-xl p-2 mb-3">
                <img src={settings.logo_url} alt={settings.clinic_name || 'Clinic Logo'} className="h-12 w-auto object-contain" />
              </div>
            )}
            <h3 className="text-white font-bold text-lg mb-2">{settings.clinic_name}</h3>
            <p className="text-sm leading-relaxed text-gray-400">{settings.doctor_name}</p>
            <p className="text-sm text-gray-400">{settings.qualification}</p>
            <p className="text-sm text-primary-400 mt-1">{settings.specialization}</p>
            <a href={whatsappUrl(settings.whatsapp_number, 'Hello Doctor, I need an appointment.')}
              target="_blank" rel="noopener noreferrer"
              className="mt-4 inline-flex items-center gap-2 px-4 py-2 bg-green-600 hover:bg-green-700 text-white text-sm rounded-xl transition-colors">
              💬 WhatsApp Us
            </a>
          </div>

          {/* Quick links */}
          <div>
            <h4 className="text-white font-semibold mb-4">Quick Links</h4>
            <ul className="space-y-2 text-sm">
              {[
                ['Home',         '/'],
                ['About Doctor', '/about'],
                ['Services',     '/services'],
                ['Gallery',      '/gallery'],
                ['Contact',      '/contact'],
                ['Book Appointment', '/book'],
              ].map(([label, to]) => (
                <li key={to}>
                  <Link to={to} className="hover:text-primary-400 transition-colors">{label}</Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Contact */}
          <div>
            <h4 className="text-white font-semibold mb-4">Contact</h4>
            <ul className="space-y-3 text-sm">
              <li className="flex items-start gap-2">
                <MapPin className="w-4 h-4 text-primary-400 flex-shrink-0 mt-0.5" />
                <span>{settings.clinic_address}</span>
              </li>
              <li className="flex items-center gap-2">
                <Phone className="w-4 h-4 text-primary-400 flex-shrink-0" />
                <a href={`tel:${settings.clinic_phone}`} className="hover:text-primary-400 transition-colors">
                  {settings.clinic_phone}
                </a>
              </li>
              <li className="flex items-center gap-2">
                <Mail className="w-4 h-4 text-primary-400 flex-shrink-0" />
                <a href={`mailto:${settings.clinic_email}`} className="hover:text-primary-400 transition-colors">
                  {settings.clinic_email}
                </a>
              </li>
            </ul>
          </div>

          {/* Working hours */}
          <div>
            <h4 className="text-white font-semibold mb-4">Working Hours</h4>
            <ul className="space-y-2 text-sm text-gray-400">
              <li className="flex items-center gap-2">
                <Clock className="w-4 h-4 text-primary-400 flex-shrink-0" />
                <span>Morning: {settings.morning_start} – {settings.morning_end}</span>
              </li>
              <li className="flex items-center gap-2 pl-6">
                <span>Evening: {settings.evening_start} – {settings.evening_end}</span>
              </li>
              <li className="mt-3 text-xs text-gray-500">
                Working Days: {(settings.working_days || '').replace(/,/g, ', ')}
              </li>
            </ul>
          </div>
        </div>
      </div>

      {/* Bottom bar */}
      <div className="border-t border-white/10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-slate-300">
          <span>© {year} {settings.clinic_name}. All rights reserved.</span>
          <div className="flex items-center gap-4">
            <Link to="/privacy" className="hover:text-[#f0f3bd] transition-colors">Privacy Policy</Link>
            <Link to="/terms"   className="hover:text-[#f0f3bd] transition-colors">Terms & Conditions</Link>
            <Link to="/admin"   className="px-3 py-1 rounded-md bg-white/10 hover:bg-[#02c39a]/30 text-[#f0f3bd] transition-colors font-medium">
              Admin Panel
            </Link>
          </div>
          <span className="flex items-center gap-1 text-[#f0f3bd]">🦷 Healthy Smile... Healthy Life...</span>
        </div>
      </div>
    </footer>
  );
}
