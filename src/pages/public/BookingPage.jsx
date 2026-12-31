import { useState, useEffect } from 'react';
import { Calendar, Clock, User, Phone, FileText, CheckCircle, AlertCircle, MessageCircle, MessageSquare } from 'lucide-react';
import { api } from '../../services/api';
import { useSettings } from '../../context/SettingsContext';
import { whatsappUrl } from '../../utils/formatters';
import { todayISO, getNext30Days, getDayName, formatDateDisplay, formatTime12 } from '../../utils/dates';
import { isValidIndianMobile, isNonEmpty, sanitize } from '../../utils/validators';
import { Spinner } from '../../components/ui/Spinner';

export function BookingPage() {
  const { settings } = useSettings();
  const [step,          setStep]          = useState(1); // 1=date, 2=slot, 3=details, 4=confirm
  const [selectedDate,  setSelectedDate]  = useState('');
  const [availableSlots, setSlots]        = useState([]);
  const [slotsLoading,  setSlotsLoading]  = useState(false);
  const [selectedSlot,  setSelectedSlot]  = useState('');
  const [form,          setForm]          = useState({ name: '', phone: '', reason: '' });
  const [errors,        setErrors]        = useState({});
  const [submitting,    setSubmitting]    = useState(false);
  const [result,        setResult]        = useState(null); // { success, appointmentId, message }

  const days = getNext30Days();
  const workingDays = (settings.working_days || '').split(',').map(d => d.trim().toLowerCase());

  const isWorkingDay = (dateStr) => {
    const name = getDayName(dateStr).toLowerCase();
    return workingDays.includes(name);
  };

  const handleDateSelect = async (date) => {
    setSelectedDate(date);
    setSelectedSlot('');
    setSlots([]);
    setSlotsLoading(true);

    const hasBackend = import.meta.env.VITE_APPS_SCRIPT_URL && !import.meta.env.VITE_APPS_SCRIPT_URL.includes('YOUR_SCRIPT');
    if (!hasBackend) {
      // Demo slots
      await new Promise(r => setTimeout(r, 600));
      setSlots(generateDemoSlots(settings));
      setSlotsLoading(false);
      setStep(2);
      return;
    }

    try {
      const data = await api.getAvailableSlots(date);
      setSlots(data.slots);
    } catch {
      setSlots(generateDemoSlots(settings));
    }
    setSlotsLoading(false);
    setStep(2);
  };

  const handleSlotSelect = (time) => {
    setSelectedSlot(time);
    setStep(3);
  };

  const validate = () => {
    const e = {};
    if (!isNonEmpty(form.name))             e.name  = 'Full name is required';
    if (!isValidIndianMobile(form.phone))   e.phone = 'Enter a valid 10-digit mobile number';
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;

    setSubmitting(true);
    const hasBackend = import.meta.env.VITE_APPS_SCRIPT_URL && !import.meta.env.VITE_APPS_SCRIPT_URL.includes('YOUR_SCRIPT');

    if (!hasBackend) {
      await new Promise(r => setTimeout(r, 1000));
      setResult({ success: true, appointmentId: 'APT-DEMO-' + Date.now(), message: 'Appointment booked successfully!' });
      setStep(4);
      setSubmitting(false);
      return;
    }

    try {
      const res = await api.createAppointment({
        patient_name:  sanitize(form.name),
        patient_phone: form.phone.replace(/\D/g, ''),
        appointment_date: selectedDate,
        appointment_time: selectedSlot,
        reason: sanitize(form.reason),
      });
      setResult({ success: true, appointmentId: res.appointmentId, message: res.message });
      setStep(4);
    } catch (err) {
      setResult({ success: false, message: err.message || 'Booking failed. Please try again.' });
      setStep(4);
    }
    setSubmitting(false);
  };

  if (settings.booking_enabled === 'false') {
    return (
      <div className="min-h-screen flex items-center justify-center p-6">
        <div className="text-center max-w-md">
          <AlertCircle className="w-16 h-16 text-orange-400 mx-auto mb-4" />
          <h2 className="text-2xl font-bold text-gray-900 mb-2">Booking Temporarily Unavailable</h2>
          <p className="text-gray-500">Online appointment booking is currently disabled. Please call us directly.</p>
          <a href={`tel:${settings.clinic_phone}`} className="btn-primary mt-6 inline-flex">
            <Phone className="w-4 h-4" /> Call {settings.clinic_phone}
          </a>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Hero */}
      <section className="relative bg-gradient-to-br from-[#05668d] via-[#028090] to-[#00a896] text-white py-16 overflow-hidden">
        <div className="absolute -right-20 -top-20 w-72 h-72 bg-[#f0f3bd]/20 rounded-full blur-3xl pointer-events-none" />
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <h1 className="font-display text-4xl md:text-5xl font-bold">Book Appointment</h1>
          <p className="text-primary-200 mt-3">{settings.clinic_name} — {settings.clinic_phone}</p>
        </div>
      </section>

      <div className="max-w-3xl mx-auto px-4 sm:px-6 py-12">
        {/* Progress */}
        {step < 4 && (
          <div className="flex items-center justify-center gap-2 mb-10">
            {['Select Date', 'Pick Slot', 'Your Details'].map((label, i) => (
              <div key={label} className="flex items-center gap-2">
                <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold transition-all ${
                  step > i + 1 ? 'bg-green-500 text-white' : step === i + 1 ? 'bg-primary-600 text-white' : 'bg-gray-200 text-gray-500'
                }`}>{step > i + 1 ? '✓' : i + 1}</div>
                <span className={`text-sm font-medium hidden sm:inline ${step === i + 1 ? 'text-primary-700' : 'text-gray-400'}`}>{label}</span>
                {i < 2 && <div className={`w-8 h-0.5 ${step > i + 1 ? 'bg-green-500' : 'bg-gray-200'}`} />}
              </div>
            ))}
          </div>
        )}

        <div className="card p-6 md:p-8">
          {/* Step 1: Date selection */}
          {step === 1 && (
            <div>
              <h2 className="text-xl font-bold text-gray-900 mb-6 flex items-center gap-2">
                <Calendar className="w-5 h-5 text-primary-600" /> Select Appointment Date
              </h2>
              <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-5 gap-2">
                {days.map(date => {
                  const working = isWorkingDay(date);
                  const name = getDayName(date);
                  return (
                    <button key={date} onClick={() => working && handleDateSelect(date)}
                      disabled={!working}
                      className={`p-3 rounded-xl border-2 text-center transition-all ${
                        working
                          ? 'border-gray-200 hover:border-primary-500 hover:bg-primary-50 cursor-pointer'
                          : 'border-gray-100 bg-gray-50 opacity-40 cursor-not-allowed'
                      } ${selectedDate === date ? 'border-primary-600 bg-primary-50' : ''}`}>
                      <p className="text-xs text-gray-500 uppercase">{name.slice(0, 3)}</p>
                      <p className="font-bold text-gray-900">{date.split('-')[2]}</p>
                      <p className="text-xs text-gray-400">{new Date(date + 'T00:00:00').toLocaleDateString('en-IN', { month: 'short' })}</p>
                      {!working && <p className="text-xs text-red-400 mt-0.5">Off</p>}
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* Step 2: Slot selection */}
          {step === 2 && (
            <div>
              <button onClick={() => setStep(1)} className="text-primary-600 text-sm mb-4 hover:underline">← Change Date</button>
              <h2 className="text-xl font-bold text-gray-900 mb-2 flex items-center gap-2">
                <Clock className="w-5 h-5 text-primary-600" /> Available Slots
              </h2>
              <p className="text-gray-500 text-sm mb-6">{formatDateDisplay(selectedDate)} — {getDayName(selectedDate)}</p>
              {slotsLoading ? (
                <div className="flex justify-center py-10"><Spinner /></div>
              ) : (
                <div>
                  {groupSlotsBySession(availableSlots).map(({ session, slots }) => (
                    <div key={session} className="mb-6">
                      <p className="font-semibold text-gray-700 text-sm uppercase tracking-wide mb-3">{session}</p>
                      <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-5 gap-2">
                        {slots.map(slot => (
                          <button key={slot.time} onClick={() => slot.available && handleSlotSelect(slot.time)}
                            disabled={!slot.available}
                            className={`py-2.5 px-3 rounded-xl border-2 text-sm font-medium transition-all ${
                              slot.available
                                ? 'border-primary-200 hover:border-primary-500 hover:bg-primary-50 text-primary-700'
                                : 'border-gray-100 bg-gray-50 text-gray-300 cursor-not-allowed'
                            } ${selectedSlot === slot.time ? 'border-primary-600 bg-primary-100' : ''}`}>
                            {formatTime12(slot.time)}
                            {!slot.available && <span className="block text-xs text-gray-300">Booked</span>}
                          </button>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* Step 3: Patient details */}
          {step === 3 && (
            <form onSubmit={handleSubmit}>
              <button onClick={() => setStep(2)} className="text-primary-600 text-sm mb-4 hover:underline">← Change Slot</button>
              <h2 className="text-xl font-bold text-gray-900 mb-6 flex items-center gap-2">
                <User className="w-5 h-5 text-primary-600" /> Your Details
              </h2>

              {/* Summary */}
              <div className="bg-primary-50 rounded-xl p-4 mb-6 flex flex-wrap gap-4">
                <div>
                  <p className="text-xs text-primary-500">Date</p>
                  <p className="font-semibold text-primary-800 text-sm">{formatDateDisplay(selectedDate)}</p>
                </div>
                <div>
                  <p className="text-xs text-primary-500">Time</p>
                  <p className="font-semibold text-primary-800 text-sm">{formatTime12(selectedSlot)}</p>
                </div>
                <div>
                  <p className="text-xs text-primary-500">Doctor</p>
                  <p className="font-semibold text-primary-800 text-sm">{settings.doctor_name}</p>
                </div>
              </div>

              <div className="space-y-4">
                <div>
                  <label className="label">Full Name *</label>
                  <div className="relative">
                    <User className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                    <input type="text" className={`input-field pl-11 ${errors.name ? 'border-red-400' : ''}`}
                      placeholder="Enter your full name"
                      value={form.name} onChange={e => setForm(f => ({ ...f, name: e.target.value }))} />
                  </div>
                  {errors.name && <p className="text-red-500 text-xs mt-1">{errors.name}</p>}
                </div>

                <div>
                  <label className="label">Mobile Number *</label>
                  <div className="relative">
                    <Phone className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                    <input type="tel" className={`input-field pl-11 ${errors.phone ? 'border-red-400' : ''}`}
                      placeholder="10-digit mobile number"
                      value={form.phone} onChange={e => setForm(f => ({ ...f, phone: e.target.value }))}
                      maxLength={10} />
                  </div>
                  {errors.phone && <p className="text-red-500 text-xs mt-1">{errors.phone}</p>}
                </div>

                <div>
                  <label className="label">Reason for Visit (optional)</label>
                  <div className="relative">
                    <FileText className="absolute left-4 top-3.5 w-4 h-4 text-gray-400" />
                    <textarea className="input-field pl-11 resize-none" rows={3}
                      placeholder="Brief reason for your visit"
                      value={form.reason} onChange={e => setForm(f => ({ ...f, reason: e.target.value }))} />
                  </div>
                </div>
              </div>

              <button type="submit" disabled={submitting}
                className="btn-primary w-full mt-6 justify-center">
                {submitting ? <><Spinner size="sm" /> Booking…</> : <><CheckCircle className="w-5 h-5" /> Confirm Appointment</>}
              </button>
            </form>
          )}

          {/* Step 4: Result */}
          {step === 4 && result && (
            <div className="text-center py-8">
              {result.success ? (
                <>
                  <div className="w-20 h-20 rounded-full bg-green-100 flex items-center justify-center mx-auto mb-6">
                    <CheckCircle className="w-10 h-10 text-green-500" />
                  </div>
                  <h2 className="text-2xl font-bold text-gray-900 mb-2">Appointment Booked!</h2>
                  <p className="text-gray-500 mb-4">Your appointment ID: <strong>{result.appointmentId}</strong></p>
                  <div className="bg-green-50 rounded-xl p-4 text-left space-y-2 mb-6 max-w-xs mx-auto">
                    <p className="text-sm text-green-800"><strong>Date:</strong> {formatDateDisplay(selectedDate)}</p>
                    <p className="text-sm text-green-800"><strong>Time:</strong> {formatTime12(selectedSlot)}</p>
                    <p className="text-sm text-green-800"><strong>Doctor:</strong> {settings.doctor_name}</p>
                    <p className="text-sm text-orange-700 font-medium mt-2">Status: Pending Confirmation</p>
                  </div>
                  <p className="text-xs text-gray-400 mb-5">The doctor's team will confirm your appointment soon. Please arrive 10 minutes early.</p>
                  {(() => {
                    const notifyMsg =
                      `Hello ${settings.doctor_name || 'Doctor'}, I have booked an appointment:\n` +
                      `ID: ${result.appointmentId}\n` +
                      `Name: ${form.name}\n` +
                      `Mobile: ${form.phone}\n` +
                      `Date: ${formatDateDisplay(selectedDate)}\n` +
                      `Time: ${formatTime12(selectedSlot)}` +
                      (form.reason ? `\nReason: ${form.reason}` : '');
                    return (
                      <div className="flex flex-col sm:flex-row items-center justify-center gap-3 mb-5">
                        {settings.whatsapp_number && (
                          <a
                            href={whatsappUrl(settings.whatsapp_number, notifyMsg)}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="btn-whatsapp w-full sm:w-auto justify-center"
                          >
                            <MessageCircle className="w-4 h-4" /> Notify Doctor on WhatsApp
                          </a>
                        )}
                        {settings.clinic_phone && (
                          <a
                            href={`sms:${settings.clinic_phone}?body=${encodeURIComponent(notifyMsg)}`}
                            className="btn-secondary w-full sm:w-auto justify-center"
                          >
                            <MessageSquare className="w-4 h-4" /> Send SMS Confirmation
                          </a>
                        )}
                      </div>
                    );
                  })()}
                  <button onClick={() => { setStep(1); setSelectedDate(''); setSelectedSlot(''); setForm({ name: '', phone: '', reason: '' }); setResult(null); }}
                    className="btn-secondary">Book Another Appointment</button>
                </>
              ) : (
                <>
                  <div className="w-20 h-20 rounded-full bg-red-100 flex items-center justify-center mx-auto mb-6">
                    <AlertCircle className="w-10 h-10 text-red-500" />
                  </div>
                  <h2 className="text-2xl font-bold text-gray-900 mb-2">Booking Failed</h2>
                  <p className="text-gray-500 mb-6">{result.message}</p>
                  <button onClick={() => { setStep(2); setResult(null); }} className="btn-primary">Try Again</button>
                </>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function generateDemoSlots(settings) {
  const slots = [];
  const duration = parseInt(settings.slot_duration || '15', 10);

  const addSession = (start, end) => {
    let current = start;
    while (current < end) {
      slots.push({ time: current, available: Math.random() > 0.3 });
      const [h, m] = current.split(':').map(Number);
      const total = h * 60 + m + duration;
      current = `${String(Math.floor(total / 60)).padStart(2, '0')}:${String(total % 60).padStart(2, '0')}`;
    }
  };

  addSession(settings.morning_start || '10:00', settings.morning_end || '13:00');
  addSession(settings.evening_start || '17:00', settings.evening_end || '20:00');
  return slots;
}

function groupSlotsBySession(slots) {
  const morning = slots.filter(s => parseInt(s.time.split(':')[0]) < 13);
  const evening = slots.filter(s => parseInt(s.time.split(':')[0]) >= 13);
  const result = [];
  if (morning.length) result.push({ session: 'Morning', slots: morning });
  if (evening.length) result.push({ session: 'Evening', slots: evening });
  return result;
}
