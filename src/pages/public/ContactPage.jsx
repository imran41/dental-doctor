import { Phone, Mail, MapPin, Clock, MessageCircle } from 'lucide-react';
import { useSettings } from '../../context/SettingsContext';
import { whatsappUrl, mapsUrl } from '../../utils/formatters';
import { formatTime12 } from '../../utils/dates';

export function ContactPage() {
  const { settings } = useSettings();
  const mapTarget = settings.clinic_address || settings.clinic_name || '';
  const mapLink   = settings.google_map_link || (mapTarget ? mapsUrl(mapTarget) : '');

  return (
    <div className="min-h-screen">
      {/* Hero */}
      <section className="relative bg-gradient-to-br from-[#05668d] via-[#028090] to-[#00a896] text-white py-16 overflow-hidden">
        <div className="absolute -right-20 -top-20 w-72 h-72 bg-[#f0f3bd]/20 rounded-full blur-3xl pointer-events-none" />
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <h1 className="font-display text-4xl md:text-5xl font-bold">Contact Us</h1>
          <p className="text-[#f0f3bd] mt-3 text-lg">We're here to help. Reach us any time.</p>
        </div>
      </section>

      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
          {/* Contact info */}
          <div className="space-y-6">
            <h2 className="text-2xl font-bold text-gray-900">{settings.clinic_name}</h2>

            <div className="space-y-4">
              <ContactInfoCard icon={MapPin} title="Address" color="bg-blue-50 text-blue-600">
                <p className="text-gray-700">{settings.clinic_address}</p>
                {mapLink && (
                  <a href={mapLink} target="_blank" rel="noopener noreferrer"
                    className="text-primary-600 text-sm hover:underline inline-block mt-1">Get Directions on Google Maps →</a>
                )}
              </ContactInfoCard>

              <ContactInfoCard icon={Phone} title="Phone" color="bg-green-50 text-green-600">
                <a href={`tel:${settings.clinic_phone}`} className="text-gray-700 hover:text-primary-600 font-medium">
                  {settings.clinic_phone}
                </a>
              </ContactInfoCard>

              <ContactInfoCard icon={Mail} title="Email" color="bg-purple-50 text-purple-600">
                <a href={`mailto:${settings.clinic_email}`} className="text-gray-700 hover:text-primary-600">
                  {settings.clinic_email}
                </a>
              </ContactInfoCard>

              <ContactInfoCard icon={Clock} title="Working Hours" color="bg-orange-50 text-orange-600">
                <div className="text-gray-700 space-y-1 text-sm">
                  <p>Morning: {formatTime12(settings.morning_start)} – {formatTime12(settings.morning_end)}</p>
                  <p>Evening: {formatTime12(settings.evening_start)} – {formatTime12(settings.evening_end)}</p>
                  <p className="text-gray-500 mt-2">Days: {(settings.working_days || '').replace(/,/g, ', ')}</p>
                </div>
              </ContactInfoCard>
            </div>

            <a href={whatsappUrl(settings.whatsapp_number, 'Hello, I need an appointment.')}
              target="_blank" rel="noopener noreferrer"
              className="btn-whatsapp inline-flex">
              <MessageCircle className="w-5 h-5" />
              Chat on WhatsApp
            </a>
          </div>

          {/* Map embed */}
          <div>
            <div className="card overflow-hidden h-80 md:h-full min-h-80">
              {mapTarget ? (
                <iframe
                  title="Clinic Location"
                  className="w-full h-full border-0"
                  src={`https://maps.google.com/maps?q=${encodeURIComponent(mapTarget)}&output=embed`}
                  allowFullScreen
                  loading="lazy"
                />
              ) : (
                <div className="w-full h-full bg-gray-100 flex flex-col items-center justify-center text-gray-400">
                  <MapPin className="w-16 h-16 mb-3 opacity-30" />
                  <p className="text-sm">Map will appear here</p>
                  <p className="text-xs mt-1">{settings.clinic_address}</p>
                </div>
              )}
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}

function ContactInfoCard({ icon: Icon, title, color, children }) {
  return (
    <div className="card p-5 flex gap-4">
      <div className={`w-10 h-10 rounded-xl ${color} flex items-center justify-center flex-shrink-0`}>
        <Icon className="w-5 h-5" />
      </div>
      <div>
        <p className="font-semibold text-gray-800 mb-1">{title}</p>
        {children}
      </div>
    </div>
  );
}
