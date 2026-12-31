import { Outlet, Link } from 'react-router-dom';
import { Phone, Calendar, MessageCircle } from 'lucide-react';
import { Navbar } from './Navbar';
import { Footer } from './Footer';
import { useSettings } from '../../context/SettingsContext';
import { whatsappUrl } from '../../utils/formatters';

export function PublicLayout() {
  const { settings } = useSettings();

  return (
    <div className="flex flex-col min-h-screen">
      <Navbar />
      <main className="flex-1 pt-16 md:pt-20 pb-16 md:pb-0">
        <Outlet />
      </main>
      <Footer />

      {/* Mobile sticky quick-action bar */}
      <div className="md:hidden fixed bottom-0 inset-x-0 z-40 bg-white border-t border-gray-200 px-3 py-2 flex items-center gap-2 shadow-lg">
        {settings.clinic_phone && (
          <a
            href={`tel:${settings.clinic_phone}`}
            className="flex-1 flex items-center justify-center gap-1.5 py-2.5 rounded-xl border border-gray-200 text-gray-700 text-xs font-semibold active:bg-gray-50"
          >
            <Phone className="w-4 h-4" /> Call
          </a>
        )}
        <Link
          to="/book"
          className="flex-[1.5] flex items-center justify-center gap-1.5 py-2.5 rounded-xl bg-primary-600 text-white text-xs font-semibold active:bg-primary-700"
        >
          <Calendar className="w-4 h-4" /> Book Now
        </Link>
        {settings.whatsapp_number && (
          <a
            href={whatsappUrl(settings.whatsapp_number, 'Hello Doctor, I need an appointment.')}
            target="_blank"
            rel="noopener noreferrer"
            className="flex-1 flex items-center justify-center gap-1.5 py-2.5 rounded-xl bg-emerald-600 text-white text-xs font-semibold active:bg-emerald-700"
          >
            <MessageCircle className="w-4 h-4" /> WhatsApp
          </a>
        )}
      </div>
    </div>
  );
}
