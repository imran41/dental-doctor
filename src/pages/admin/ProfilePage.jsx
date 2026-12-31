import { useState } from 'react';
import { Save, Upload, User } from 'lucide-react';
import { useSettings } from '../../context/SettingsContext';
import { api } from '../../services/api';
import { ToastContainer } from '../../components/ui/Toast';
import { useToast } from '../../hooks/useToast';
import { Spinner } from '../../components/ui/Spinner';

export function ProfilePage() {
  const { settings, setSettings } = useSettings();
  const toast = useToast();
  const [form, setForm] = useState({ ...settings });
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
      toast.success('Profile updated successfully!');
      setSaving(false);
      return;
    }
    try {
      await api.admin.updateSettings(form);
      setSettings(form);
      toast.success('Profile updated successfully!');
    } catch {
      toast.error('Failed to save. Please try again.');
    }
    setSaving(false);
  };

  return (
    <div className="p-6 max-w-3xl mx-auto space-y-6">
      <ToastContainer toasts={toast.toasts} onRemove={toast.removeToast} />

      <div>
        <h1 className="text-2xl font-bold text-gray-900">My Profile</h1>
        <p className="text-gray-500 text-sm mt-1">Update your professional information</p>
      </div>

      {/* Photo preview */}
      <div className="card p-6 flex items-center gap-6">
        {form.profile_image ? (
          <img src={form.profile_image} alt="Profile" className="w-20 h-20 rounded-full object-cover border-4 border-primary-100" />
        ) : (
          <div className="w-20 h-20 rounded-full bg-primary-100 flex items-center justify-center">
            <User className="w-10 h-10 text-primary-400" />
          </div>
        )}
        <div className="flex-1">
          <label className="label">Profile Photo URL</label>
          <input type="url" name="profile_image" className="input-field"
            placeholder="https://drive.google.com/... or image URL"
            value={form.profile_image || ''} onChange={handleChange} />
          <p className="text-xs text-gray-400 mt-1">Upload to Google Drive and paste the public link here, or use the Gallery uploader in Phase 4.</p>
        </div>
      </div>

      <form onSubmit={handleSave} className="card p-6 space-y-5">
        <h2 className="font-semibold text-gray-800 border-b border-gray-100 pb-3">Personal Information</h2>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          <Field label="Doctor Name *" name="doctor_name" value={form.doctor_name} onChange={handleChange} required />
          <Field label="Qualification" name="qualification" value={form.qualification} onChange={handleChange} placeholder="MBBS, MD" />
          <Field label="Specialization" name="specialization" value={form.specialization} onChange={handleChange} />
          <Field label="Years of Experience" name="experience" value={form.experience} onChange={handleChange} type="number" />
          <Field label="Consultation Fee (₹)" name="consultation_fee" value={form.consultation_fee} onChange={handleChange} type="number" />
        </div>

        <div>
          <label className="label">Biography</label>
          <textarea name="about" className="input-field resize-none" rows={5}
            placeholder="Detailed professional biography..."
            value={form.about || ''} onChange={handleChange} />
        </div>

        <div className="flex justify-end">
          <button type="submit" disabled={saving} className="btn-primary">
            {saving ? <><Spinner size="sm" /> Saving…</> : <><Save className="w-4 h-4" /> Save Profile</>}
          </button>
        </div>
      </form>
    </div>
  );
}

function Field({ label, name, value, onChange, type = 'text', required, placeholder }) {
  return (
    <div>
      <label className="label">{label}</label>
      <input type={type} name={name} className="input-field" required={required}
        placeholder={placeholder} value={value || ''} onChange={onChange} />
    </div>
  );
}
