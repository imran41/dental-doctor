import { useState, useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Menu, X, Phone, Calendar } from 'lucide-react';
import { useSettings } from '../../context/SettingsContext';
import { whatsappUrl } from '../../utils/formatters';

const NAV_LINKS = [
  { label: 'Home',        href: '/'         },
  { label: 'About',       href: '/about'    },
  { label: 'Services',    href: '/services' },
  { label: 'Gallery',     href: '/gallery'  },
  { label: 'Contact',     href: '/contact'  },
];

export function Navbar() {
  const [open,      setOpen]      = useState(false);
  const [scrolled,  setScrolled]  = useState(false);
  const { settings } = useSettings();
  const location     = useLocation();

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 20);
    window.addEventListener('scroll', onScroll);
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => { setOpen(false); }, [location]);

  const isActive = (href) =>
    href === '/' ? location.pathname === '/' : location.pathname.startsWith(href);

  return (
    <header className={`fixed top-0 inset-x-0 z-40 transition-all duration-300 ${
      scrolled ? 'bg-white/95 backdrop-blur-lg shadow-md border-b border-primary-50' : 'bg-white/90 backdrop-blur-md border-b border-gray-100'
    }`}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16 md:h-20">

          {/* Logo + clinic name */}
          <Link to="/" className="flex items-center gap-3">
            {settings.logo_url ? (
              <img src={settings.logo_url} alt={settings.clinic_name || 'Clinic Logo'} className="h-10 sm:h-12 w-auto object-contain" />
            ) : (
              <div className="h-10 w-10 rounded-full bg-primary-600 flex items-center justify-center text-white font-bold text-lg">
                {(settings.clinic_name || 'C').charAt(0)}
              </div>
            )}
            <div className="min-w-0">
              <p className="font-bold text-gray-900 leading-tight text-sm truncate max-w-[140px] sm:max-w-none">{settings.clinic_name}</p>
              <p className="text-xs text-primary-600 truncate max-w-[140px] sm:max-w-none">{settings.specialization}</p>
            </div>
          </Link>

          {/* Desktop nav */}
          <nav className="hidden md:flex items-center gap-1">
            {NAV_LINKS.map((l) => (
              <Link key={l.href} to={l.href}
                className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                  isActive(l.href)
                    ? 'bg-primary-50 text-primary-700'
                    : 'text-gray-600 hover:text-primary-600 hover:bg-gray-50'
                }`}>
                {l.label}
              </Link>
            ))}
          </nav>

          {/* CTA buttons */}
          <div className="hidden md:flex items-center gap-3">
            <a href={`tel:${settings.clinic_phone}`}
              className="flex items-center gap-2 px-4 py-2 rounded-lg border border-gray-200 text-gray-600 text-sm font-medium hover:bg-gray-50 transition-colors">
              <Phone className="w-4 h-4" />
              <span className="hidden lg:inline">Call Now</span>
            </a>
            <Link to="/book" className="btn-primary text-sm px-5 py-2.5">
              <Calendar className="w-4 h-4" />
              Book Appointment
            </Link>
          </div>

          {/* Mobile menu toggle */}
          <button onClick={() => setOpen(!open)} className="md:hidden p-2 text-gray-600">
            {open ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>
        </div>
      </div>

      {/* Mobile menu */}
      {open && (
        <div className="md:hidden bg-white border-t border-gray-100 shadow-lg animate-fade-in">
          <div className="px-4 pt-2 pb-4 space-y-1">
            {NAV_LINKS.map((l) => (
              <Link key={l.href} to={l.href}
                className={`block px-4 py-3 rounded-xl text-sm font-medium ${
                  isActive(l.href) ? 'bg-primary-50 text-primary-700' : 'text-gray-700 hover:bg-gray-50'
                }`}>
                {l.label}
              </Link>
            ))}
            <div className="pt-2 flex flex-col gap-2">
              <Link to="/book" className="btn-primary w-full justify-center">
                <Calendar className="w-4 h-4" />
                Book Appointment
              </Link>
              <a href={whatsappUrl(settings.whatsapp_number, 'Hello, I need an appointment.')}
                target="_blank" rel="noopener noreferrer" className="btn-whatsapp w-full justify-center text-sm">
                💬 WhatsApp
              </a>
            </div>
          </div>
        </div>
      )}
    </header>
  );
}
