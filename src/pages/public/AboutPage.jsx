import { Award, GraduationCap, Briefcase, Star, CheckCircle } from 'lucide-react';
import { useSettings } from '../../context/SettingsContext';
import { formatINR } from '../../utils/formatters';

export function AboutPage() {
  const { settings } = useSettings();

  const qualifications = (settings.qualification || '').split(',').map(q => q.trim()).filter(Boolean);

  return (
    <div className="min-h-screen">
      {/* Hero */}
      <section className="relative bg-gradient-to-br from-[#05668d] via-[#028090] to-[#00a896] text-white py-16 overflow-hidden">
        <div className="absolute -right-20 -top-20 w-72 h-72 bg-[#f0f3bd]/20 rounded-full blur-3xl pointer-events-none" />
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-3 text-[#f0f3bd] text-sm mb-4 font-medium">
            <span>Home</span> <span>/</span> <span>About</span>
          </div>
          <h1 className="font-display text-4xl md:text-5xl font-bold">About {settings.doctor_name}</h1>
          <p className="text-[#f0f3bd]/90 mt-3 text-lg">{settings.specialization}</p>
        </div>
      </section>

      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-12">
          {/* Photo + quick info */}
          <div className="md:col-span-1">
            {settings.profile_image ? (
              <img src={settings.profile_image} alt={settings.doctor_name}
                className="w-full max-w-xs mx-auto rounded-2xl object-cover object-top shadow-xl" />
            ) : (
              <div className="w-full max-w-xs mx-auto aspect-square rounded-2xl bg-primary-100 flex items-center justify-center">
                <span className="text-8xl">👨‍⚕️</span>
              </div>
            )}
            {/* Key info cards */}
            <div className="mt-8 space-y-3">
              {[
                { icon: GraduationCap, label: 'Qualification', value: settings.qualification },
                { icon: Briefcase,    label: 'Experience',    value: `${settings.experience}+ Years` },
                { icon: Star,         label: 'Fee',           value: formatINR(settings.consultation_fee) },
              ].map(({ icon: Icon, label, value }) => (
                <div key={label} className="card p-4 flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-primary-50 flex items-center justify-center flex-shrink-0">
                    <Icon className="w-5 h-5 text-primary-600" />
                  </div>
                  <div>
                    <p className="text-xs text-gray-400">{label}</p>
                    <p className="font-semibold text-gray-800 text-sm">{value}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Bio + details */}
          <div className="md:col-span-2 space-y-10">
            <div>
              <h2 className="text-2xl font-bold text-gray-900 mb-4">Biography</h2>
              <p className="text-gray-600 leading-relaxed">{settings.about}</p>
            </div>

            {/* Specializations */}
            <div>
              <h3 className="text-xl font-bold text-gray-900 mb-4 flex items-center gap-2">
                <Award className="w-5 h-5 text-primary-600" /> Specializations
              </h3>
              <div className="flex flex-wrap gap-2">
                {(settings.specialization || '').split(',').map(s => s.trim()).filter(Boolean).map(spec => (
                  <span key={spec}
                    className="inline-flex items-center gap-1.5 px-4 py-2 bg-primary-50 text-primary-700 rounded-full text-sm font-medium">
                    <CheckCircle className="w-3.5 h-3.5" /> {spec}
                  </span>
                ))}
              </div>
            </div>

            {/* Qualifications */}
            <div>
              <h3 className="text-xl font-bold text-gray-900 mb-4 flex items-center gap-2">
                <GraduationCap className="w-5 h-5 text-primary-600" /> Qualifications
              </h3>
              <ul className="space-y-3">
                {qualifications.map((q, i) => (
                  <li key={i} className="flex items-center gap-3 p-4 bg-gray-50 rounded-xl">
                    <div className="w-8 h-8 rounded-full bg-primary-600 text-white flex items-center justify-center text-xs font-bold flex-shrink-0">
                      {i + 1}
                    </div>
                    <span className="font-medium text-gray-800">{q}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
