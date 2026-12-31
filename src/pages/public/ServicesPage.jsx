import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { CheckCircle, Calendar } from 'lucide-react';
import { api } from '../../services/api';
import { Spinner } from '../../components/ui/Spinner';
import { DENTAL_TREATMENTS } from '../../data/treatments';

export function ServicesPage() {
  const [services, setServices] = useState([]);
  const [loading,  setLoading]  = useState(true);

  useEffect(() => {
    const hasBackend = import.meta.env.VITE_APPS_SCRIPT_URL && !import.meta.env.VITE_APPS_SCRIPT_URL.includes('YOUR_SCRIPT');
    if (!hasBackend) { setServices(DENTAL_TREATMENTS); setLoading(false); return; }

    api.getServices()
      .then(d => {
        const active = (d.services || []).filter(s => s.is_active !== 'false');
        const seen = new Set(DENTAL_TREATMENTS.map(t => t.service_name.toLowerCase()));
        const extras = active.filter(s => !seen.has((s.service_name || '').toLowerCase()));
        setServices([...DENTAL_TREATMENTS, ...extras]);
        setLoading(false);
      })
      .catch(() => { setServices(DENTAL_TREATMENTS); setLoading(false); });
  }, []);

  return (
    <div className="min-h-screen">
      {/* Hero */}
      <section className="relative bg-gradient-to-br from-[#05668d] via-[#028090] to-[#00a896] text-white py-16 overflow-hidden">
        <div className="absolute -right-20 -top-20 w-72 h-72 bg-[#f0f3bd]/20 rounded-full blur-3xl pointer-events-none" />
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <h1 className="font-display text-4xl md:text-5xl font-bold">Dental Treatments & Services</h1>
          <p className="text-[#f0f3bd] mt-3 text-lg">Comprehensive dental care for a healthy, confident smile</p>
        </div>
      </section>

      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        {loading ? (
          <div className="flex justify-center py-20"><Spinner size="lg" /></div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {services.map((svc) => (
              <div key={svc.service_id} className="card p-6 group hover:border-primary-200 transition-all flex flex-col justify-between">
                <div>
                  <div className="w-12 h-12 rounded-2xl bg-primary-50 group-hover:bg-primary-100 flex items-center justify-center mb-4 transition-colors text-2xl">
                    {svc.icon ? svc.icon : <CheckCircle className="w-6 h-6 text-primary-600" />}
                  </div>
                  <h3 className="text-lg font-bold text-gray-900 mb-2">{svc.service_name}</h3>
                  <p className="text-gray-500 text-sm leading-relaxed mb-4">{svc.description}</p>
                </div>
                <Link to="/book" className="inline-flex items-center gap-1.5 text-primary-600 text-sm font-semibold hover:underline">
                  <Calendar className="w-4 h-4" /> Book Appointment
                </Link>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
