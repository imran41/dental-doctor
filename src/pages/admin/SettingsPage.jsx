import { useState } from 'react';
import { Save, Eye, EyeOff, Lock } from 'lucide-react';
import { useSettings } from '../../context/SettingsContext';
import { useAuth } from '../../context/AuthContext';
import { api, isBackendConfigured } from '../../services/api';
import { ToastContainer } from '../../components/ui/Toast';
import { useToast } from '../../hooks/useToast';
import { Spinner } from '../../components/ui/Spinner';

export function SettingsPage() {
  const { settings, setSettings } = useSettings();
  const { changePassword }        = useAuth();
  const toast = useToast();
  const [form,      setForm]      = useState({ ...settings });
  const [saving,    setSaving]    = useState(false);
  const [pwdForm,   setPwdForm]   = useState({ current: '', newPwd: '', confirm: '' });
  const [showPwds,  setShowPwds]  = useState({});
  const [pwdSaving, setPwdSaving] = useState(false);

  const hasBackend = isBackendConfigured();

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setForm(f => ({ ...f, [name]: type === 'checkbox' ? (checked ? 'true' : 'false') : value }));
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    if (!hasBackend) {
      await new Promise(r => setTimeout(r, 600));
      setSettings(form); toast.success('Settings saved!'); setSaving(false); return;
    }
    try { await api.admin.updateSettings(form); setSettings(form); toast.success('Settings saved!'); }
    catch { toast.error('Failed to save.'); }
    setSaving(false);
  };

  const handlePasswordChange = async (e) => {
    e.preventDefault();
    if (pwdForm.newPwd !== pwdForm.confirm) { toast.error('Passwords do not match.'); return; }
    if (pwdForm.newPwd.length < 6) { toast.error('Password must be at least 6 characters.'); return; }
    setPwdSaving(true);
    try {
      await changePassword(pwdForm.current, pwdForm.newPwd);
      toast.success('Password changed successfully!');
      setPwdForm({ current: '', newPwd: '', confirm: '' });
    } catch (err) {
      toast.error(err.message || 'Password change failed.');
    }
    setPwdSaving(false);
  };

  const toggleShow = (field) => setShowPwds(p => ({ ...p, [field]: !p[field] }));

  return (
    <div className="p-6 max-w-3xl mx-auto space-y-6">
      <ToastContainer toasts={toast.toasts} onRemove={toast.removeToast} />
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Settings</h1>
        <p className="text-gray-500 text-sm mt-1">Configure website behaviour and preferences</p>
      </div>

      {/* General settings */}
      <form onSubmit={handleSave} className="card p-6 space-y-5">
        <h2 className="font-semibold text-gray-800 border-b border-gray-100 pb-3">Website Settings</h2>
        <div className="space-y-3">
          <label className="flex items-center gap-3 cursor-pointer">
            <input type="checkbox" name="booking_enabled" checked={form.booking_enabled !== 'false'} onChange={handleChange}
              className="w-4 h-4 accent-primary-600" />
            <div>
              <p className="text-sm font-medium text-gray-700">Enable Online Appointment Booking</p>
              <p className="text-xs text-gray-400">Patients can book appointments through the website</p>
            </div>
          </label>
          <label className="flex items-center gap-3 cursor-pointer">
            <input type="checkbox" name="gallery_enabled" checked={form.gallery_enabled !== 'false'} onChange={handleChange}
              className="w-4 h-4 accent-primary-600" />
            <div>
              <p className="text-sm font-medium text-gray-700">Show Gallery on Website</p>
              <p className="text-xs text-gray-400">Display your clinic gallery to visitors</p>
            </div>
          </label>
        </div>
        <div className="flex justify-end">
          <button type="submit" disabled={saving} className="btn-primary">
            {saving ? <><Spinner size="sm" /> Saving…</> : <><Save className="w-4 h-4" /> Save Settings</>}
          </button>
        </div>
      </form>

      {/* Change password */}
      <form onSubmit={handlePasswordChange} className="card p-6 space-y-5">
        <h2 className="font-semibold text-gray-800 border-b border-gray-100 pb-3 flex items-center gap-2">
          <Lock className="w-4 h-4 text-primary-600" /> Change Password
        </h2>
        {[
          { label: 'Current Password', field: 'current' },
          { label: 'New Password',     field: 'newPwd'  },
          { label: 'Confirm Password', field: 'confirm' },
        ].map(({ label, field }) => (
          <div key={field}>
            <label className="label">{label}</label>
            <div className="relative">
              <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
              <input type={showPwds[field] ? 'text' : 'password'} required
                className="input-field pl-11 pr-11"
                value={pwdForm[field]} onChange={e => setPwdForm(f => ({ ...f, [field]: e.target.value }))} />
              <button type="button" onClick={() => toggleShow(field)}
                className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600">
                {showPwds[field] ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </div>
        ))}
        <div className="flex justify-end">
          <button type="submit" disabled={pwdSaving} className="btn-primary">
            {pwdSaving ? <><Spinner size="sm" /> Changing…</> : 'Change Password'}
          </button>
        </div>
      </form>

      {/* Info box */}
      <div className="bg-blue-50 border border-blue-100 rounded-2xl p-5 text-sm text-blue-800">
        <p className="font-semibold mb-2">ℹ️ Account Security</p>
        <ul className="list-disc list-inside space-y-1 text-blue-700">
          <li>Passwords are stored as salted SHA-256 hashes in Google Apps Script Properties — never in Google Sheets.</li>
          <li>Use "Forgot Password" on the login page to reset via email OTP if locked out.</li>
          <li>Keep your admin email and password private.</li>
        </ul>
      </div>
    </div>
  );
}
