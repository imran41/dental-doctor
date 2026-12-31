import { useState } from 'react';
import { Save } from 'lucide-react';
import { useSettings } from '../../context/SettingsContext';
import { api } from '../../services/api';
import { ToastContainer } from '../../components/ui/Toast';
import { useToast } from '../../hooks/useToast';
import { Spinner } from '../../components/ui/Spinner';

const DAYS = ['Monday','Tuesday','Wednesday','Thursday','Friday','Saturday','Sunday'];

export function WorkingHoursPage() {
  const { settings, setSettings } = useSettings();
  const toast = useToast();
  const [form,   setForm]   = useState({ ...settings });
  const [saving, setSaving] = useState(false);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm(f => ({ ...f, [name]: value }));
  };

  const toggleDay = (day) => {
    const current = (form.working_days || '').split(',').map(d => d.trim()).filter(Boolean);
    const updated = current.includes(day) ? current.filter(d => d !== day) : [...current, day];
    setForm(f => ({ ...f, working_days: updated.join(',') }));
  };

  const selectedDays = (form.working_days || '').split(',').map(d => d.trim()).filter(Boolean);

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    const hasBackend = import.meta.env.VITE_APPS_SCRIPT_URL && !import.meta.env.VITE_APPS_SCRIPT_URL.includes('YOUR_SCRIPT');
    if (!hasBackend) {
      await new Promise(r => setTimeout(r, 600));
      setSettings(form); toast.success('Working hours updated!'); setSaving(false); return;
    }
    try { await api.admin.updateSettings(form); setSettings(form); toast.success('Working hours updated!'); }
    catch { toast.error('Failed to save.'); }
    setSaving(false);
  };

  return (
    <div className="p-6 max-w-3xl mx-auto space-y-6">
      <ToastContainer toasts={toast.toasts} onRemove={toast.removeToast} />
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Working Hours & Schedule</h1>
        <p className="text-gray-500 text-sm mt-1">Configure your availability for appointment booking</p>
      </div>

      <form onSubmit={handleSave} className="space-y-6">
        {/* Working days */}
        <div className="card p-6">
          <h2 className="font-semibold text-gray-800 mb-4">Working Days</h2>
          <div className="flex flex-wrap gap-2">
            {DAYS.map(day => (
              <button key={day} type="button" onClick={() => toggleDay(day)}
                className={`px-4 py-2 rounded-xl border-2 font-medium text-sm transition-all ${
                  selectedDays.includes(day)
                    ? 'border-primary-600 bg-primary-50 text-primary-700'
                    : 'border-gray-200 text-gray-500 hover:border-gray-300'
                }`}>
                {day.slice(0, 3)}
              </button>
            ))}
          </div>
          <p className="text-xs text-gray-400 mt-3">Selected: {selectedDays.join(', ') || 'None'}</p>
        </div>

        {/* Morning session */}
        <div className="card p-6">
          <h2 className="font-semibold text-gray-800 mb-4">🌅 Morning Session</h2>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="label">Start Time</label>
              <input type="time" name="morning_start" className="input-field"
                value={form.morning_start || '10:00'} onChange={handleChange} />
            </div>
            <div>
              <label className="label">End Time</label>
              <input type="time" name="morning_end" className="input-field"
                value={form.morning_end || '13:00'} onChange={handleChange} />
            </div>
          </div>
        </div>

        {/* Evening session */}
        <div className="card p-6">
          <h2 className="font-semibold text-gray-800 mb-4">🌇 Evening Session</h2>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="label">Start Time</label>
              <input type="time" name="evening_start" className="input-field"
                value={form.evening_start || '17:00'} onChange={handleChange} />
            </div>
            <div>
              <label className="label">End Time</label>
              <input type="time" name="evening_end" className="input-field"
                value={form.evening_end || '20:00'} onChange={handleChange} />
            </div>
          </div>
        </div>

        {/* Slot settings */}
        <div className="card p-6">
          <h2 className="font-semibold text-gray-800 mb-4">⏱️ Slot Configuration</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="label">Slot Duration (minutes)</label>
              <select name="slot_duration" className="input-field"
                value={form.slot_duration || '15'} onChange={handleChange}>
                {[10, 15, 20, 30, 45, 60].map(m => (
                  <option key={m} value={String(m)}>{m} minutes</option>
                ))}
              </select>
            </div>
            <div className="flex items-center gap-3 mt-6">
              <input type="checkbox" id="booking_enabled"
                checked={form.booking_enabled !== 'false'}
                onChange={e => setForm(f => ({ ...f, booking_enabled: e.target.checked ? 'true' : 'false' }))}
                className="w-4 h-4 accent-primary-600" />
              <label htmlFor="booking_enabled" className="text-sm font-medium text-gray-700">
                Enable Online Appointment Booking
              </label>
            </div>
          </div>
        </div>

        <div className="flex justify-end">
          <button type="submit" disabled={saving} className="btn-primary">
            {saving ? <><Spinner size="sm" /> Saving…</> : <><Save className="w-4 h-4" /> Save Schedule</>}
          </button>
        </div>
      </form>
    </div>
  );
}
