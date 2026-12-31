import { NavLink, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard, User, Building2, Image, Briefcase, Calendar, Clock, Settings, LogOut, X, Stethoscope,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useSettings } from '../../context/SettingsContext';

const NAV_ITEMS = [
  { icon: LayoutDashboard, label: 'Dashboard',     to: '/admin'                  },
  { icon: User,            label: 'My Profile',    to: '/admin/profile'          },
  { icon: Building2,       label: 'Clinic Info',   to: '/admin/clinic'           },
  { icon: Image,           label: 'Gallery',       to: '/admin/gallery'          },
  { icon: Briefcase,       label: 'Services',      to: '/admin/services'         },
  { icon: Calendar,        label: 'Appointments',  to: '/admin/appointments'     },
  { icon: Clock,           label: 'Working Hours', to: '/admin/working-hours'    },
  { icon: Settings,        label: 'Settings',      to: '/admin/settings'         },
];

export function AdminSidebar({ onClose }) {
  const { settings } = useSettings();
  const { logout }   = useAuth();
  const navigate     = useNavigate();

  const handleLogout = async () => {
    await logout();
    navigate('/admin/login');
  };

  return (
    <aside className="flex flex-col h-full bg-white border-r border-gray-200 w-64">
      {/* Header */}
      <div className="flex items-center justify-between p-5 border-b border-gray-100">
        <div className="flex items-center gap-3">
          {settings.logo_url ? (
            <img src={settings.logo_url} alt={settings.clinic_name} className="h-9 w-auto object-contain" />
          ) : (
            <div className="w-9 h-9 rounded-xl bg-primary-600 flex items-center justify-center">
              <Stethoscope className="w-5 h-5 text-white" />
            </div>
          )}
          <div>
            <p className="font-semibold text-gray-900 text-sm leading-tight">{settings.clinic_name}</p>
            <p className="text-xs text-gray-400">Admin Panel</p>
          </div>
        </div>
        {onClose && (
          <button onClick={onClose} className="lg:hidden text-gray-400 hover:text-gray-600">
            <X className="w-5 h-5" />
          </button>
        )}
      </div>

      {/* Nav */}
      <nav className="flex-1 overflow-y-auto p-3 space-y-1">
        {NAV_ITEMS.map(({ icon: Icon, label, to }) => (
          <NavLink key={to} to={to} end={to === '/admin'}
            className={({ isActive }) =>
              `admin-sidebar-link ${isActive ? 'active' : ''}`
            }>
            <Icon className="w-5 h-5 flex-shrink-0" />
            {label}
          </NavLink>
        ))}
      </nav>

      {/* Doctor info + logout */}
      <div className="p-4 border-t border-gray-100">
        <div className="flex items-center gap-3 mb-3">
          {settings.profile_image ? (
            <img src={settings.profile_image} alt="Doctor" className="w-9 h-9 rounded-full object-cover" />
          ) : (
            <div className="w-9 h-9 rounded-full bg-primary-100 flex items-center justify-center text-primary-700 font-semibold text-sm">
              {(settings.doctor_name || 'D').charAt(0)}
            </div>
          )}
          <div>
            <p className="text-sm font-medium text-gray-800 leading-tight truncate w-32">{settings.doctor_name}</p>
            <p className="text-xs text-gray-400">Administrator</p>
          </div>
        </div>
        <button onClick={handleLogout}
          className="flex items-center gap-2 w-full px-4 py-2.5 rounded-xl text-red-600 hover:bg-red-50 font-medium text-sm transition-colors">
          <LogOut className="w-4 h-4" />
          Logout
        </button>
      </div>
    </aside>
  );
}
