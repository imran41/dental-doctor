import { useState } from 'react';
import { Save, MapPin, Phone, Mail, Globe } from 'lucide-react';
import { useSettings } from '../../context/SettingsContext';
import { api } from '../../services/api';
import { ToastContainer } from '../../components/ui/Toast';
import { useToast } from '../../hooks/useToast';
import { Spinner } from '../../components/ui/Spinner';

export function ClinicPage() {
  const { settings, setSettings } = useSettings();
  const toast = useToast();
  const [form,   setForm]   = useState({ ...settings });
  const [saving, setSaving] = useState(false);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm(f => ({ ...f, [name]: value }));
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    const hasBackend = import.meta.env.VITE_APPS_SCRIPT_URL && !import.meta.env.VITE_APPS_SCRIPT_URL.includes('YOUR_SCRIPT');
    if (!hasBackend) {
      await new Promise(r => setTimeout(r, 600));
      setSettings(form);
      toast.success('Clinic info updated!');
      setSaving(false);
      return;
    }
    try {
      await api.admin.updateSettings(form);
      setSettings(form);
      toast.success('Clinic info updated!');
    } catch {
      toast.error('Failed to save.');
    }
    setSaving(false);
  };

  return (
    <div className="p-6 max-w-3xl mx-auto space-y-6">
      <ToastContainer toasts={toast.toasts} onRemove={toast.removeToast} />
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Clinic Information</h1>
        <p className="text-gray-500 text-sm mt-1">Update your clinic details visible on the public website</p>
      </div>

      {/* Logo section */}
      <div className="card p-6 flex items-center gap-6">
        {form.logo_url ? (
          <img src={form.logo_url} alt="Logo" className="w-20 h-20 rounded-xl object-contain border border-gray-200 p-1" />
        ) : (
          <div className="w-20 h-20 rounded-xl bg-primary-100 flex items-center justify-center text-3xl">🏥</div>
        )}
        <div className="flex-1">
          <label className="label">Clinic Logo URL</label>
          <input type="url" name="logo_url" className="input-field"
            placeholder="Paste Google Drive public link or image URL"
            value={form.logo_url || ''} onChange={handleChange} />
        </div>
      </div>

      <form onSubmit={handleSave} className="card p-6 space-y-5">
        <h2 className="font-semibold text-gray-800 border-b border-gray-100 pb-3">Clinic Details</h2>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          <div className="md:col-span-2">
            <label className="label">Clinic Name *</label>
            <input type="text" name="clinic_name" required className="input-field"
              value={form.clinic_name || ''} onChange={handleChange} />
          </div>

          <div className="md:col-span-2">
            <label className="label">Full Address</label>
            <div className="relative">
              <MapPin className="absolute left-4 top-3.5 w-4 h-4 text-gray-400" />
              <textarea name="clinic_address" className="input-field pl-11 resize-none" rows={2}
                placeholder="Clinic full address"
                value={form.clinic_address || ''} onChange={handleChange} />
            </div>
          </div>

          <div className="md:col-span-2">
            <label className="label">Google Maps Link</label>
            <div className="relative">
              <Globe className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
              <input type="url" name="google_map_link" className="input-field pl-11"
                placeholder="https://maps.google.com/..."
                value={form.google_map_link || ''} onChange={handleChange} />
            </div>
          </div>

          <div>
            <label className="label">Phone Number</label>
            <div className="relative">
              <Phone className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
              <input type="tel" name="clinic_phone" className="input-field pl-11"
                value={form.clinic_phone || ''} onChange={handleChange} />
            </div>
          </div>

          <div>
            <label className="label">WhatsApp Number (with country code)</label>
            <input type="tel" name="whatsapp_number" className="input-field"
              placeholder="919876543210"
              value={form.whatsapp_number || ''} onChange={handleChange} />
          </div>

          <div>
            <label className="label">Email</label>
            <div className="relative">
              <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
              <input type="email" name="clinic_email" className="input-field pl-11"
                value={form.clinic_email || ''} onChange={handleChange} />
            </div>
          </div>

          <div>
            <label className="label">Theme Color</label>
            <div className="flex items-center gap-3">
              <input type="color" name="theme_color"
                className="w-12 h-10 rounded-lg border border-gray-200 cursor-pointer p-1"
                value={form.theme_color || '#2563eb'} onChange={handleChange} />
              <input type="text" name="theme_color" className="input-field flex-1"
                value={form.theme_color || '#2563eb'} onChange={handleChange} />
            </div>
          </div>
        </div>

        <div className="flex justify-end">
          <button type="submit" disabled={saving} className="btn-primary">
            {saving ? <><Spinner size="sm" /> Saving…</> : <><Save className="w-4 h-4" /> Save Changes</>}
          </button>
        </div>
      </form>
    </div>
  );
}
