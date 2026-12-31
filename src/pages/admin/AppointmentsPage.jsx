import { useState, useEffect } from 'react';
import { Search, Download, CheckCircle, XCircle, Clock, MessageCircle, MessageSquare } from 'lucide-react';
import { api } from '../../services/api';
import { useSettings } from '../../context/SettingsContext';
import { ToastContainer } from '../../components/ui/Toast';
import { useToast } from '../../hooks/useToast';
import { StatusBadge } from '../../components/ui/Badge';
import { Spinner } from '../../components/ui/Spinner';
import { formatDateDisplay, formatDateISO, formatTime12, todayISO } from '../../utils/dates';
import { whatsappUrl } from '../../utils/formatters';

const DEMO_APTS = [
  { appointment_id: 'APT-001', patient_name: 'Ramesh Kumar',  patient_phone: '9876543210', appointment_date: todayISO(), appointment_time: '10:00', reason: 'Fever and cold', booking_status: 'CONFIRMED' },
  { appointment_id: 'APT-002', patient_name: 'Priya Devi',    patient_phone: '9123456789', appointment_date: todayISO(), appointment_time: '10:30', reason: 'Routine check-up', booking_status: 'PENDING' },
  { appointment_id: 'APT-003', patient_name: 'Suresh Yadav',  patient_phone: '9654321098', appointment_date: todayISO(), appointment_time: '11:00', reason: 'Diabetes follow-up', booking_status: 'PENDING' },
  { appointment_id: 'APT-004', patient_name: 'Anita Sharma',  patient_phone: '9987654321', appointment_date: todayISO(), appointment_time: '17:00', reason: 'Child vaccination', booking_status: 'CONFIRMED' },
  { appointment_id: 'APT-005', patient_name: 'Mohan Lal',     patient_phone: '9871234560', appointment_date: todayISO(), appointment_time: '17:30', reason: 'BP check', booking_status: 'CANCELLED' },
];

function getWeekEndISO(startDateStr) {
  if (!startDateStr) return '';
  const d = new Date(startDateStr + 'T00:00:00');
  if (isNaN(d.getTime())) return '';
  d.setDate(d.getDate() + 6);
  return formatDateISO(d);
}

export function AppointmentsPage() {
  const { settings } = useSettings();
  const toast = useToast();
  const [appointments, setApts]    = useState([]);
  const [loading,      setLoading] = useState(true);
  const [search,       setSearch]  = useState('');
  const [filter,       setFilter]  = useState('ALL');
  const [reportMode,   setReportMode] = useState('daily'); // 'daily' | 'weekly' | 'all'
  const [dateFilter,   setDateFilter] = useState(todayISO());

  const hasBackend = import.meta.env.VITE_APPS_SCRIPT_URL && !import.meta.env.VITE_APPS_SCRIPT_URL.includes('YOUR_SCRIPT');
  const weekEnd = getWeekEndISO(dateFilter);

  const fetchApts = () => {
    setLoading(true);
    if (!hasBackend) { setTimeout(() => { setApts(DEMO_APTS); setLoading(false); }, 400); return; }
    const params =
      reportMode === 'daily'
        ? { date: dateFilter }
        : reportMode === 'weekly'
          ? { startDate: dateFilter, endDate: weekEnd }
          : {};
    api.admin.getAppointments(params)
      .then(d => { setApts(d.appointments); setLoading(false); })
      .catch(() => { setApts(DEMO_APTS); setLoading(false); });
  };

  useEffect(fetchApts, [dateFilter, reportMode]);

  const updateStatus = async (id, status) => {
    if (!hasBackend) {
      setApts(prev => prev.map(a => a.appointment_id === id ? { ...a, booking_status: status } : a));
      toast.success(`Appointment ${status.toLowerCase()}.`); return;
    }
    try {
      await api.admin.updateAppointmentStatus(id, status);
      setApts(prev => prev.map(a => a.appointment_id === id ? { ...a, booking_status: status } : a));
      toast.success(`Appointment ${status.toLowerCase()}.`);
    } catch { toast.error('Update failed.'); }
  };

  const exportCSV = () => {
    const headers = ['ID', 'Name', 'Phone', 'Date', 'Time', 'Reason', 'Status', 'Booked At'];
    const rows = filtered.map(a => [a.appointment_id, a.patient_name, a.patient_phone, a.appointment_date, a.appointment_time, a.reason || '', a.booking_status, a.created_at || '']);
    const csv = [headers, ...rows].map(r => r.map(v => `"${String(v).replace(/"/g, '""')}"`).join(',')).join('\n');
    const blob = new Blob([csv], { type: 'text/csv' });
    const url  = URL.createObjectURL(blob);
    const a    = document.createElement('a');
    a.href = url; a.download = `appointments-${reportMode}-${dateFilter}.csv`; a.click();
    URL.revokeObjectURL(url);
  };

  const filtered = appointments
    .filter(a => filter === 'ALL' || a.booking_status === filter)
    .filter(a =>
      !search ||
      a.patient_name.toLowerCase().includes(search.toLowerCase()) ||
      a.patient_phone.includes(search)
    );

  const STATUSES = ['ALL', 'PENDING', 'CONFIRMED', 'CANCELLED', 'COMPLETED'];

  const summary = {
    total: appointments.length,
    pending: appointments.filter(a => a.booking_status === 'PENDING').length,
    confirmed: appointments.filter(a => a.booking_status === 'CONFIRMED').length,
    completed: appointments.filter(a => a.booking_status === 'COMPLETED').length,
    cancelled: appointments.filter(a => a.booking_status === 'CANCELLED').length,
  };

  const patientConfirmMsg = (apt) =>
    `Hello ${apt.patient_name}, your appointment at ${settings.clinic_name || 'our clinic'} is ${apt.booking_status.toLowerCase()} for ${formatDateDisplay(apt.appointment_date)} at ${formatTime12(apt.appointment_time)}. (ID: ${apt.appointment_id})`;

  return (
    <div className="p-4 sm:p-6 max-w-7xl mx-auto space-y-6">
      <ToastContainer toasts={toast.toasts} onRemove={toast.removeToast} />

      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Appointments & Reports</h1>
          <p className="text-gray-500 text-sm mt-1">
            {reportMode === 'daily' && `Daily report for ${formatDateDisplay(dateFilter)}`}
            {reportMode === 'weekly' && `Weekly report: ${formatDateDisplay(dateFilter)} – ${formatDateDisplay(weekEnd)}`}
            {reportMode === 'all' && 'All appointment records'}
          </p>
        </div>
        <button onClick={exportCSV} className="btn-secondary text-sm px-4 py-2.5 justify-center">
          <Download className="w-4 h-4" /> Export {reportMode === 'weekly' ? 'Weekly' : reportMode === 'daily' ? 'Daily' : 'All'} CSV
        </button>
      </div>

      {/* Report summary strip */}
      <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
        {[
          { label: 'Total',     val: summary.total,     cls: 'bg-white text-gray-900' },
          { label: 'Pending',   val: summary.pending,   cls: 'bg-yellow-50 text-yellow-800' },
          { label: 'Confirmed', val: summary.confirmed, cls: 'bg-green-50 text-green-800' },
          { label: 'Completed', val: summary.completed, cls: 'bg-blue-50 text-blue-800' },
          { label: 'Cancelled', val: summary.cancelled, cls: 'bg-red-50 text-red-800' },
        ].map(item => (
          <div key={item.label} className={`card p-3.5 ${item.cls}`}>
            <p className="text-xs font-medium opacity-75">{item.label}</p>
            <p className="text-xl font-bold mt-0.5">{item.val}</p>
          </div>
        ))}
      </div>

      {/* Filters */}
      <div className="card p-4 flex flex-wrap gap-3 items-center">
        <div className="inline-flex rounded-lg bg-gray-100 p-1">
          {[
            { id: 'daily', label: 'Daily' },
            { id: 'weekly', label: 'Weekly' },
            { id: 'all', label: 'All' },
          ].map(m => (
            <button
              key={m.id}
              type="button"
              onClick={() => setReportMode(m.id)}
              className={`px-3 py-1.5 rounded-md text-xs font-semibold transition-colors ${
                reportMode === m.id ? 'bg-white text-primary-700 shadow-sm' : 'text-gray-600 hover:text-gray-900'
              }`}
            >
              {m.label}
            </button>
          ))}
        </div>
        {reportMode !== 'all' && (
          <input type="date" className="input-field w-full sm:w-auto"
            value={dateFilter}
            onChange={e => {
              const val = e.target.value;
              if (!val) {
                setReportMode('all');
                setDateFilter(todayISO());
              } else {
                setDateFilter(val);
              }
            }} />
        )}
        <div className="relative flex-1 min-w-48">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
          <input type="text" className="input-field pl-10" placeholder="Search patient name or mobile"
            value={search} onChange={e => setSearch(e.target.value)} />
        </div>
        <div className="flex gap-2 flex-wrap">
          {STATUSES.map(s => (
            <button key={s} onClick={() => setFilter(s)}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ${
                filter === s ? 'bg-primary-600 text-white' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
              }`}>{s}</button>
          ))}
        </div>
      </div>

      {/* Table */}
      <div className="card overflow-hidden">
        {loading ? (
          <div className="flex justify-center py-16"><Spinner size="lg" /></div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="bg-gray-50 border-b border-gray-100">
                  <th className="px-5 py-3 text-left font-semibold text-gray-600">ID</th>
                  <th className="px-5 py-3 text-left font-semibold text-gray-600">Patient</th>
                  <th className="px-5 py-3 text-left font-semibold text-gray-600">Mobile</th>
                  <th className="px-5 py-3 text-left font-semibold text-gray-600">Date</th>
                  <th className="px-5 py-3 text-left font-semibold text-gray-600">Time</th>
                  <th className="px-5 py-3 text-left font-semibold text-gray-600 hidden md:table-cell">Reason</th>
                  <th className="px-5 py-3 text-left font-semibold text-gray-600">Status</th>
                  <th className="px-5 py-3 text-left font-semibold text-gray-600">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {filtered.map(apt => (
                  <tr key={apt.appointment_id} className="hover:bg-gray-50">
                    <td className="px-5 py-3 text-xs text-gray-400">{apt.appointment_id}</td>
                    <td className="px-5 py-3 font-medium text-gray-800">{apt.patient_name}</td>
                    <td className="px-5 py-3 text-gray-500">{apt.patient_phone}</td>
                    <td className="px-5 py-3 text-gray-500">{formatDateDisplay(apt.appointment_date)}</td>
                    <td className="px-5 py-3 text-gray-500">{formatTime12(apt.appointment_time)}</td>
                    <td className="px-5 py-3 text-gray-500 hidden md:table-cell max-w-32 truncate">{apt.reason || '—'}</td>
                    <td className="px-5 py-3"><StatusBadge status={apt.booking_status} /></td>
                    <td className="px-5 py-3">
                      <div className="flex items-center gap-1.5">
                        {apt.booking_status === 'PENDING' && (
                          <>
                            <button onClick={() => updateStatus(apt.appointment_id, 'CONFIRMED')}
                              className="p-1.5 bg-green-50 hover:bg-green-100 text-green-600 rounded-lg transition-colors" title="Confirm">
                              <CheckCircle className="w-4 h-4" />
                            </button>
                            <button onClick={() => updateStatus(apt.appointment_id, 'CANCELLED')}
                              className="p-1.5 bg-red-50 hover:bg-red-100 text-red-600 rounded-lg transition-colors" title="Cancel">
                              <XCircle className="w-4 h-4" />
                            </button>
                          </>
                        )}
                        {apt.booking_status === 'CONFIRMED' && (
                          <button onClick={() => updateStatus(apt.appointment_id, 'COMPLETED')}
                            className="p-1.5 bg-blue-50 hover:bg-blue-100 text-blue-600 rounded-lg transition-colors" title="Mark Completed">
                            <Clock className="w-4 h-4" />
                          </button>
                        )}
                        {apt.patient_phone && (
                          <>
                            <a
                              href={whatsappUrl(`91${apt.patient_phone}`, patientConfirmMsg(apt))}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="p-1.5 bg-emerald-50 hover:bg-emerald-100 text-emerald-600 rounded-lg transition-colors"
                              title="Send WhatsApp Confirmation"
                            >
                              <MessageCircle className="w-4 h-4" />
                            </a>
                            <a
                              href={`sms:+91${apt.patient_phone}?body=${encodeURIComponent(patientConfirmMsg(apt))}`}
                              className="p-1.5 bg-gray-100 hover:bg-gray-200 text-gray-700 rounded-lg transition-colors"
                              title="Send SMS Confirmation"
                            >
                              <MessageSquare className="w-4 h-4" />
                            </a>
                          </>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            {filtered.length === 0 && (
              <div className="text-center py-12 text-gray-400">No appointments found.</div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
