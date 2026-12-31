import { useSettings } from '../../context/SettingsContext';

export function TermsPage() {
  const { settings } = useSettings();
  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
      <h1 className="text-3xl font-bold text-gray-900 mb-8">Terms & Conditions</h1>
      <div className="space-y-6 text-gray-600 leading-relaxed">
        <p>By using the website of <strong>{settings.clinic_name}</strong>, you agree to these terms.</p>
        <h2 className="text-xl font-bold text-gray-800">Appointment Booking</h2>
        <ul className="list-disc list-inside space-y-2">
          <li>Bookings are subject to doctor availability and confirmation.</li>
          <li>An appointment marked <strong>PENDING</strong> is not yet confirmed.</li>
          <li>Please arrive 10 minutes before your scheduled time.</li>
          <li>Cancellations should be communicated at least 2 hours in advance by phone.</li>
        </ul>
        <h2 className="text-xl font-bold text-gray-800">Medical Disclaimer</h2>
        <p>Information on this website is for general informational purposes only and does not constitute medical advice. Always consult a qualified physician for medical concerns.</p>
        <h2 className="text-xl font-bold text-gray-800">Contact</h2>
        <p>For queries, contact us at {settings.clinic_phone} or {settings.clinic_email}.</p>
      </div>
    </div>
  );
}
