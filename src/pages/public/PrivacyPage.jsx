import { useSettings } from '../../context/SettingsContext';

export function PrivacyPage() {
  const { settings } = useSettings();
  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
      <h1 className="text-3xl font-bold text-gray-900 mb-8">Privacy Policy</h1>
      <div className="prose prose-gray max-w-none space-y-6 text-gray-600 leading-relaxed">
        <p><strong>{settings.clinic_name}</strong> is committed to protecting your privacy. This policy explains how we handle your personal information.</p>
        <h2 className="text-xl font-bold text-gray-800 mt-8">Information We Collect</h2>
        <p>When you book an appointment, we collect your name, mobile number, and the reason for your visit. This information is used solely to manage your appointment.</p>
        <h2 className="text-xl font-bold text-gray-800">How We Use Your Information</h2>
        <ul className="list-disc list-inside space-y-1">
          <li>To confirm and manage your appointment.</li>
          <li>To contact you regarding appointment status.</li>
          <li>To improve our services.</li>
        </ul>
        <h2 className="text-xl font-bold text-gray-800">Data Security</h2>
        <p>Your data is stored securely in Google Sheets accessible only to the clinic administrator. We do not sell or share your personal information with third parties.</p>
        <h2 className="text-xl font-bold text-gray-800">Contact</h2>
        <p>For privacy concerns, contact us at <a href={`mailto:${settings.clinic_email}`} className="text-primary-600 hover:underline">{settings.clinic_email}</a> or call {settings.clinic_phone}.</p>
      </div>
    </div>
  );
}
