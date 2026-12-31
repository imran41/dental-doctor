import { useEffect, useState } from 'react';
import { Calendar, Clock, CheckCircle, XCircle, Users, TrendingUp, AlertCircle } from 'lucide-react';
import { api } from '../../services/api';
import { useSettings } from '../../context/SettingsContext';
import { StatusBadge } from '../../components/ui/Badge';
import { Spinner } from '../../components/ui/Spinner';
import { formatDateDisplay, formatTime12, todayISO } from '../../utils/dates';
import { Link } from 'react-router-dom';

const DEMO_STATS = {
  total: 48, today: 6, pending: 12, confirmed: 24, cancelled: 5, completed: 7,
};
const DEMO_RECENT = [
  { appointment_id: 'APT-001', patient_name: 'Ramesh Kumar',    patient_phone: '9876543210', appointment_date: todayISO(), appointment_time: '10:00', booking_status: 'CONFIRMED', created_at: new Date(Date.now() - 15 * 60000).toISOString() },
  { appointment_id: 'APT-002', patient_name: 'Priya Devi',      patient_phone: '9123456789', appointment_date: todayISO(), appointment_time: '10:30', booking_status: 'PENDING',   created_at: new Date(Date.now() - 45 * 60000).toISOString() },
  { appointment_id: 'APT-003', patient_name: 'Suresh Yadav',    patient_phone: '9654321098', appointment_date: todayISO(), appointment_time: '11:00', booking_status: 'PENDING',   created_at: new Date(Date.now() - 90 * 60000).toISOString() },
  { appointment_id: 'APT-004', patient_name: 'Anita Sharma',    patient_phone: '9987654321', appointment_date: todayISO(), appointment_time: '17:00', booking_status: 'CONFIRMED', created_at: new Date(Date.now() - 120 * 60000).toISOString() },
  { appointment_id: 'APT-005', patient_name: 'Mohan Lal',       patient_phone: '9871234560', appointment_date: todayISO(), appointment_time: '17:30', booking_status: 'CANCELLED', created_at: new Date(Date.now() - 180 * 60000).toISOString() },
];

function formatTimestamp(iso) {
  if (!iso) return '—';
  const d = new Date(iso);
  if (isNaN(d.getTime())) return iso;
  return d.toLocaleString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    hour12: true,
  });
}

function StatCard({ icon: Icon, label, value, color, sub }) {
  return (
    <div className="card p-5 flex items-center gap-4">
      <div className={`w-12 h-12 rounded-2xl ${color} flex items-center justify-center flex-shrink-0`}>
        <Icon className="w-6 h-6 text-white" />
      </div>
      <div>
        <p className="text-2xl font-bold text-gray-900">{value}</p>
        <p className="text-sm text-gray-500">{label}</p>
        {sub && <p className="text-xs text-gray-400 mt-0.5">{sub}</p>}
      </div>
    </div>
  );
}

export function DashboardPage() {
  const { settings } = useSettings();
  const [stats,  setStats]  = useState(null);
  const [recent, setRecent] = useState([]);
  const [loading,setLoading]= useState(true);

  useEffect(() => {
    const hasBackend = import.meta.env.VITE_APPS_SCRIPT_URL && !import.meta.env.VITE_APPS_SCRIPT_URL.includes('YOUR_SCRIPT');
    if (!hasBackend) {
      setTimeout(() => { setStats(DEMO_STATS); setRecent(DEMO_RECENT); setLoading(false); }, 400);
      return;
    }
    api.admin.getDashboardStats()
      .then(d => { setStats(d.stats); setRecent(d.recent || []); setLoading(false); })
      .catch(() => { setStats(DEMO_STATS); setRecent(DEMO_RECENT); setLoading(false); });
  }, []);

  return (
    <div className="p-6 max-w-7xl mx-auto space-y-8">
      {/* Welcome */}
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Welcome back, {settings.doctor_name} 👋</h1>
        <p className="text-gray-500 text-sm mt-1">Here's what's happening at {settings.clinic_name} today.</p>
      </div>

      {loading ? (
        <div className="flex justify-center py-16"><Spinner size="lg" /></div>
      ) : (
        <>
          {/* Stats */}
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
            <StatCard icon={Users}       label="Total"     value={stats.total}     color="bg-primary-500" />
            <StatCard icon={Calendar}    label="Today"     value={stats.today}     color="bg-blue-500"    />
            <StatCard icon={Clock}       label="Pending"   value={stats.pending}   color="bg-yellow-500"  />
            <StatCard icon={CheckCircle} label="Confirmed" value={stats.confirmed} color="bg-green-500"   />
            <StatCard icon={XCircle}     label="Cancelled" value={stats.cancelled} color="bg-red-500"     />
            <StatCard icon={TrendingUp}  label="Completed" value={stats.completed} color="bg-purple-500"  />
          </div>

          {/* Recent bookings */}
          <div className="card">
            <div className="flex items-center justify-between p-5 border-b border-gray-100">
              <h2 className="font-bold text-gray-900">Last 5 Bookings</h2>
              <Link to="/admin/appointments" className="text-primary-600 text-sm font-medium hover:underline">View All →</Link>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="bg-gray-50">
                    <th className="px-5 py-3 text-left font-semibold text-gray-600">Patient</th>
                    <th className="px-5 py-3 text-left font-semibold text-gray-600">Mobile</th>
                    <th className="px-5 py-3 text-left font-semibold text-gray-600">Slot</th>
                    <th className="px-5 py-3 text-left font-semibold text-gray-600">Booked At</th>
                    <th className="px-5 py-3 text-left font-semibold text-gray-600">Status</th>
                    <th className="px-5 py-3 text-left font-semibold text-gray-600">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-50">
                  {recent.slice(0, 5).map(apt => (
                    <tr key={apt.appointment_id} className="hover:bg-gray-50 transition-colors">
                      <td className="px-5 py-3 font-medium text-gray-800">{apt.patient_name}</td>
                      <td className="px-5 py-3 text-gray-500">{apt.patient_phone}</td>
                      <td className="px-5 py-3 text-gray-500">
                        {formatDateDisplay(apt.appointment_date)} · {formatTime12(apt.appointment_time)}
                      </td>
                      <td className="px-5 py-3 text-gray-500 whitespace-nowrap">{formatTimestamp(apt.created_at)}</td>
                      <td className="px-5 py-3"><StatusBadge status={apt.booking_status} /></td>
                      <td className="px-5 py-3">
                        <Link to="/admin/appointments" className="text-primary-600 text-xs hover:underline">Manage</Link>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
              {recent.length === 0 && (
                <div className="text-center py-10 text-gray-400">
                  <AlertCircle className="w-10 h-10 mx-auto mb-2 opacity-30" />
                  <p>No bookings yet</p>
                </div>
              )}
            </div>
          </div>

          {/* Quick links */}
          <div>
            <h2 className="font-bold text-gray-900 mb-4">Quick Actions</h2>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              {[
                { label: 'Manage Appointments', to: '/admin/appointments', emoji: '📅' },
                { label: 'Upload Gallery',       to: '/admin/gallery',      emoji: '🖼️' },
                { label: 'Edit Profile',          to: '/admin/profile',      emoji: '👨‍⚕️' },
                { label: 'View Public Site',      to: '/',                   emoji: '🌐', newTab: true },
              ].map(({ label, to, emoji, newTab }) => (
                newTab
                  ? <a key={label} href={to} target="_blank" rel="noopener noreferrer"
                      className="card p-5 text-center hover:border-primary-200 transition-all cursor-pointer">
                      <span className="text-3xl block mb-2">{emoji}</span>
                      <span className="text-sm font-medium text-gray-700">{label}</span>
                    </a>
                  : <Link key={label} to={to}
                      className="card p-5 text-center hover:border-primary-200 transition-all">
                      <span className="text-3xl block mb-2">{emoji}</span>
                      <span className="text-sm font-medium text-gray-700">{label}</span>
                    </Link>
              ))}
            </div>
          </div>
        </>
      )}
    </div>
  );
}
