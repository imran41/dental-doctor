import { Link } from 'react-router-dom';
import {
  Calendar, Phone, Award, Clock, MapPin, ChevronRight, Star, Sparkles, ShieldCheck, Users, ThumbsUp, Quote, CheckCircle2,
} from 'lucide-react';
import { useSettings } from '../../context/SettingsContext';
import { whatsappUrl, formatINR } from '../../utils/formatters';
import { formatTime12 } from '../../utils/dates';
import { DENTAL_TREATMENTS } from '../../data/treatments';

function StatCard({ icon: Icon, value, label, color }) {
  return (
    <div className="text-center px-4 py-6 sm:p-6 group">
      <div className={`w-12 h-12 sm:w-14 sm:h-14 rounded-2xl ${color} flex items-center justify-center mx-auto mb-3 shadow-md group-hover:scale-110 transition-transform duration-300`}>
        <Icon className="w-6 h-6 sm:w-7 sm:h-7 text-white" />
      </div>
      <p className="text-2xl sm:text-3xl font-extrabold text-primary-900">{value}</p>
      <p className="text-xs sm:text-sm text-gray-500 mt-1 font-medium">{label}</p>
    </div>
  );
}

export function HomePage() {
  const { settings } = useSettings();

  return (
    <div className="bg-slate-50/50">
      {/* ─── Hero ───────────────────────────────────────────── */}
      <section className="relative bg-gradient-to-br from-[#05668d] via-[#028090] to-[#00a896] text-white overflow-hidden">
        {/* Decorative Turquoise Harmony glow & dot mesh */}
        <div className="absolute -top-24 -left-24 w-96 h-96 bg-[#02c39a]/25 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute -bottom-32 -right-16 w-[28rem] h-[28rem] bg-[#f0f3bd]/20 rounded-full blur-3xl pointer-events-none" />
        <div
          className="absolute inset-0 opacity-10 pointer-events-none"
          style={{
            backgroundImage:
              'radial-gradient(circle at 20% 50%, white 1px, transparent 1px), radial-gradient(circle at 80% 20%, white 1px, transparent 1px)',
            backgroundSize: '48px 48px',
          }}
        />

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-16 pb-24 md:pt-24 md:pb-32">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-12 items-center">
            {/* Text */}
            <div className="animate-slide-up">
              <div className="inline-flex items-center gap-2 bg-[#f0f3bd]/20 border border-[#f0f3bd]/40 backdrop-blur-md rounded-full px-4 py-1.5 text-xs sm:text-sm font-semibold tracking-wide mb-6 shadow-sm text-[#f0f3bd]">
                <Sparkles className="w-4 h-4 text-[#f0f3bd]" />
                Healthy Smile... Healthy Life...
              </div>
              <h1 className="font-display text-4xl sm:text-5xl lg:text-6xl font-bold leading-tight mb-3 tracking-tight">
                {settings.doctor_name}
              </h1>
              <p className="text-cyan-200 text-base sm:text-lg font-semibold mb-4 flex items-center gap-2">
                <span>{settings.qualification}</span>
                <span className="text-white/40">•</span>
                <span>{settings.clinic_name}</span>
              </p>
              <p className="text-white/85 text-base leading-relaxed mb-7 max-w-lg">
                {settings.about}
              </p>

              {/* Trust highlights */}
              <div className="flex flex-wrap gap-3 mb-8 text-xs sm:text-sm">
                <span className="inline-flex items-center gap-1.5 bg-white/10 border border-white/15 rounded-full px-3.5 py-1.5">
                  <CheckCircle2 className="w-4 h-4 text-cyan-300" /> Painless RCT & Implants
                </span>
                <span className="inline-flex items-center gap-1.5 bg-white/10 border border-white/15 rounded-full px-3.5 py-1.5">
                  <ShieldCheck className="w-4 h-4 text-cyan-300" /> 100% Sterilized Clinic
                </span>
              </div>

              <div className="flex flex-wrap gap-4">
                <Link
                  to="/book"
                  className="inline-flex items-center gap-2 px-7 py-3.5 bg-white text-primary-800 font-bold rounded-xl hover:bg-primary-50 transition-all shadow-xl hover:shadow-2xl hover:-translate-y-0.5"
                >
                  <Calendar className="w-5 h-5 text-primary-600" />
                  Book Appointment
                </Link>
                <a
                  href={whatsappUrl(settings.whatsapp_number, 'Hello Doctor, I need an appointment.')}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 px-7 py-3.5 bg-emerald-500 text-white font-bold rounded-xl hover:bg-emerald-600 transition-all shadow-xl hover:shadow-2xl hover:-translate-y-0.5"
                >
                  💬 WhatsApp Clinic
                </a>
              </div>
            </div>

            {/* Framed Doctor Portrait */}
            <div className="flex justify-center">
              <div className="relative">
                <div className="absolute -inset-4 bg-gradient-to-tr from-cyan-400/30 to-white/20 rounded-[2.5rem] blur-2xl" />
                <div className="relative p-2.5 rounded-[2.25rem] bg-white/15 backdrop-blur-md border border-white/25 shadow-2xl">
                  {settings.profile_image ? (
                    <img
                      src={settings.profile_image}
                      alt={settings.doctor_name}
                      className="w-64 h-72 sm:w-72 sm:h-80 md:w-80 md:h-96 rounded-[1.75rem] object-cover object-top"
                    />
                  ) : (
                    <div className="w-72 sm:w-80 md:w-96 bg-white rounded-[1.75rem] p-6 flex items-center justify-center">
                      <img src={settings.logo_url || '/logo.png'} alt={settings.clinic_name} className="w-full h-auto object-contain" />
                    </div>
                  )}
                </div>

                {/* Floating Rating Pill */}
                <div className="absolute -top-4 -left-4 sm:-left-6 bg-white text-gray-900 rounded-2xl shadow-xl px-4 py-2.5 border border-primary-50 flex items-center gap-2.5">
                  <div className="w-9 h-9 rounded-xl bg-amber-50 flex items-center justify-center text-amber-500">
                    <Star className="w-5 h-5 fill-amber-400" />
                  </div>
                  <div>
                    <p className="text-sm font-extrabold leading-none">4.9 / 5.0</p>
                    <p className="text-[11px] text-gray-500 mt-0.5">850+ Reviews</p>
                  </div>
                </div>

                {/* Floating Experience Pill */}
                <div className="absolute -bottom-4 -right-4 sm:-right-6 bg-white text-gray-900 rounded-2xl shadow-xl px-4 py-2.5 border border-primary-50 text-center">
                  <p className="text-xl font-extrabold text-primary-700 leading-none">{settings.experience}+ Yrs</p>
                  <p className="text-[11px] text-gray-500 font-medium mt-0.5">Dental Excellence</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ─── Floating Stats Strip ───────────────────────────── */}
      <section className="relative z-10 -mt-12 px-4 sm:px-6 lg:px-8">
        <div className="max-w-6xl mx-auto bg-white rounded-3xl shadow-xl border border-slate-100 overflow-hidden">
          <div className="grid grid-cols-2 md:grid-cols-4 divide-y md:divide-y-0 md:divide-x divide-slate-100">
            <StatCard icon={Users}    value="850+"                       label="Google Reviews"    color="bg-gradient-to-br from-primary-600 to-primary-500" />
            <StatCard icon={Award}    value={`${settings.experience}+`}  label="Years Experience"  color="bg-gradient-to-br from-emerald-500 to-teal-500" />
            <StatCard icon={Star}     value="4.9★"                       label="Patient Rating"    color="bg-gradient-to-br from-amber-500 to-orange-500" />
            <StatCard icon={ThumbsUp} value="99%"                        label="Patient Comfort"   color="bg-gradient-to-br from-primary-800 to-primary-700" />
          </div>
        </div>
      </section>

      {/* ─── About Doctor & Clinic Card ─────────────────────── */}
      <section className="py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
            <div className="lg:col-span-7">
              <span className="inline-block text-primary-700 bg-primary-50 border border-primary-100 font-semibold text-xs uppercase tracking-widest px-3.5 py-1.5 rounded-full mb-4">
                Meet Your Dentist
              </span>
              <div className="flex items-center gap-4 mb-5">
                <img
                  src={settings.profile_image || '/doctor-profile.jpg'}
                  alt={settings.doctor_name}
                  className="w-16 h-16 rounded-2xl object-cover object-top border-2 border-primary-200 shadow-md flex-shrink-0"
                />
                <h2 className="font-display text-3xl md:text-4xl font-bold text-primary-900">
                  Gentle, Honest Dental Care You Can Trust
                </h2>
              </div>
              <p className="text-gray-600 leading-relaxed mb-7 text-base">{settings.about}</p>

              <div className="grid grid-cols-2 gap-4 mb-8">
                {[
                  ['Qualification', settings.qualification],
                  ['Speciality', settings.specialization],
                  ['Experience', `${settings.experience}+ Years`],
                  ['Consultation Fee', formatINR(settings.consultation_fee)],
                ].map(([k, v]) => (
                  <div key={k} className="bg-white rounded-2xl p-4 border border-slate-100 shadow-sm">
                    <p className="text-[11px] text-primary-600 font-semibold uppercase tracking-wider mb-1">{k}</p>
                    <p className="font-bold text-gray-900 text-sm">{v}</p>
                  </div>
                ))}
              </div>
              <Link to="/about" className="btn-primary">
                Read Full Doctor Profile <ChevronRight className="w-4 h-4" />
              </Link>
            </div>

            {/* Stylish Clinic Card */}
            <div className="lg:col-span-5">
              <div className="rounded-3xl bg-white p-7 sm:p-8 shadow-xl border border-primary-100/70 space-y-5 relative overflow-hidden">
                <div className="absolute top-0 inset-x-0 h-1.5 bg-gradient-to-r from-primary-800 via-primary-600 to-cyan-400" />
                <div className="flex items-center justify-between border-b border-slate-100 pb-4">
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-wider text-primary-600">Clinic Timings & Location</p>
                    <h3 className="font-bold text-gray-900 text-xl mt-0.5">🦷 {settings.clinic_name}</h3>
                  </div>
                </div>
                <InfoRow icon={MapPin} label="Address" value={settings.clinic_address} />
                <InfoRow icon={Phone}  label="Phone"   value={settings.clinic_phone}   />
                <InfoRow icon={Clock}  label="Morning" value={`${formatTime12(settings.morning_start)} – ${formatTime12(settings.morning_end)}`} />
                <InfoRow icon={Clock}  label="Evening" value={`${formatTime12(settings.evening_start)} – ${formatTime12(settings.evening_end)}`} />
                <div className="pt-2 flex flex-col sm:flex-row gap-3">
                  <Link to="/book" className="btn-primary flex-1 justify-center">
                    <Calendar className="w-4 h-4" /> Book Visit
                  </Link>
                  <Link to="/contact" className="btn-secondary justify-center">
                    <MapPin className="w-4 h-4" /> Map
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ─── Dental Treatments ──────────────────────────────── */}
      <section className="py-20 bg-white border-y border-slate-100">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-12">
            <div>
              <span className="inline-block text-primary-700 bg-primary-50 border border-primary-100 font-semibold text-xs uppercase tracking-widest px-3.5 py-1.5 rounded-full mb-3">
                Dental Specialities
              </span>
              <h2 className="font-display text-3xl md:text-4xl font-bold text-primary-900">
                Treatments for Every Smile
              </h2>
            </div>
            <Link to="/services" className="text-primary-700 font-semibold text-sm hover:underline inline-flex items-center gap-1">
              Explore Services Page <ChevronRight className="w-4 h-4" />
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {DENTAL_TREATMENTS.map((item) => (
              <div
                key={item.service_id}
                className="group relative bg-white rounded-2xl p-6 border border-slate-100 shadow-sm hover:shadow-xl hover:border-primary-200 hover:-translate-y-1 transition-all duration-300 flex flex-col justify-between overflow-hidden"
              >
                <div className="absolute top-0 inset-x-0 h-1 bg-gradient-to-r from-primary-700 to-cyan-400 opacity-0 group-hover:opacity-100 transition-opacity" />
                <div>
                  <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-primary-50 to-cyan-50 border border-primary-100 flex items-center justify-center text-2xl mb-4 group-hover:scale-110 transition-transform">
                    {item.icon}
                  </div>
                  <h3 className="font-bold text-gray-900 text-lg mb-2.5 group-hover:text-primary-800 transition-colors">
                    {item.service_name}
                  </h3>
                  <p className="text-gray-600 text-sm leading-relaxed">{item.description}</p>
                </div>
                <Link
                  to="/book"
                  className="mt-5 pt-4 border-t border-slate-100 inline-flex items-center justify-between text-primary-700 text-sm font-semibold group-hover:text-primary-800"
                >
                  <span className="inline-flex items-center gap-1.5">
                    <Calendar className="w-4 h-4" /> Book Consultation
                  </span>
                  <ChevronRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                </Link>
              </div>
            ))}
          </div>

          <div className="mt-12 rounded-3xl bg-gradient-to-r from-[#f0f3bd]/50 via-[#eefbf8] to-[#f0f3bd]/40 border border-[#02c39a]/30 p-6 sm:p-8 flex flex-col md:flex-row items-center justify-between gap-4">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-[#05668d] to-[#00a896] text-white flex items-center justify-center flex-shrink-0 shadow-md">
                <ShieldCheck className="w-6 h-6" />
              </div>
              <div>
                <p className="font-bold text-[#05668d] text-lg">100% Sterilized Dental Instruments & Gentle Care</p>
                <p className="text-sm text-gray-700">Trusted by 850+ patients across Darbhanga & Laheriasarai</p>
              </div>
            </div>
            <Link to="/book" className="btn-primary whitespace-nowrap">
              <Calendar className="w-4 h-4" /> Book Dental Visit
            </Link>
          </div>
        </div>
      </section>

      {/* ─── Patient Reviews ────────────────────────────────── */}
      <section className="py-20 bg-slate-50/70">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <span className="inline-flex items-center gap-1.5 text-amber-700 bg-amber-50 border border-amber-200 font-semibold text-xs uppercase tracking-widest px-3.5 py-1.5 rounded-full mb-3">
              <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-500" /> 4.9 ★ · 850 Google Reviews
            </span>
            <h2 className="font-display text-3xl md:text-4xl font-bold text-primary-900">What Our Patients Say</h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {[
              {
                name: 'M TANVEER',
                meta: 'Local Guide · 6 reviews',
                text: 'I visited Darbhanga Dental Clinic and had an excellent experience. The clinic offers high-quality dental services, and the dentist is extremely friendly, professional, and approachable.',
              },
              {
                name: 'Luthsangla Jan',
                meta: '3 reviews',
                text: 'Very efficient and gets the work done quickly. My experience here was indeed great and wonderful.',
              },
              {
                name: 'Manish Prasad',
                meta: 'Verified Patient',
                text: 'Dr. Bhawesh seems to be one of the best dental surgeons in Darbhanga. He is quite humble and cooperative to his patients. Worth visiting.',
              },
            ].map((r) => (
              <div key={r.name} className="bg-white rounded-3xl p-7 shadow-sm border border-slate-100 hover:shadow-lg transition-all flex flex-col justify-between relative">
                <Quote className="w-8 h-8 text-primary-100 absolute top-6 right-6" />
                <div>
                  <div className="flex items-center gap-1 text-amber-400 mb-4 text-sm">★★★★★</div>
                  <p className="text-gray-600 text-sm leading-relaxed mb-6">"{r.text}"</p>
                </div>
                <div className="border-t border-slate-100 pt-4 flex items-center gap-3">
                  <div className="w-9 h-9 rounded-full bg-primary-100 text-primary-800 font-bold text-sm flex items-center justify-center">
                    {r.name.charAt(0)}
                  </div>
                  <div>
                    <p className="font-bold text-gray-900 text-sm">{r.name}</p>
                    <p className="text-xs text-gray-400">{r.meta}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ─── CTA Banner ─────────────────────────────────────── */}
      <section className="py-12 px-4 sm:px-6 lg:px-8">
        <div className="max-w-6xl mx-auto rounded-3xl bg-gradient-to-r from-[#05668d] via-[#028090] to-[#00a896] text-white p-10 md:p-14 text-center shadow-2xl relative overflow-hidden">
          <div className="absolute -right-16 -top-16 w-64 h-64 bg-[#f0f3bd]/25 rounded-full blur-3xl pointer-events-none" />
          <div className="relative">
            <h2 className="font-display text-3xl md:text-4xl font-bold mb-4">Ready for a Healthier, Brighter Smile?</h2>
            <p className="text-[#f0f3bd] mb-8 max-w-xl mx-auto">
              Same-day dental consultations available at Darbhanga Dental Clinic. Book your slot online in 30 seconds.
            </p>
            <div className="flex flex-wrap justify-center gap-4">
              <Link
                to="/book"
                className="inline-flex items-center gap-2 px-8 py-4 bg-white text-primary-800 font-bold rounded-xl hover:bg-primary-50 transition-all shadow-lg"
              >
                <Calendar className="w-5 h-5 text-primary-600" />
                Book Online
              </Link>
              <a
                href={`tel:${settings.clinic_phone}`}
                className="inline-flex items-center gap-2 px-8 py-4 border-2 border-white/80 text-white font-bold rounded-xl hover:bg-white/10 transition-all"
              >
                <Phone className="w-5 h-5" />
                {settings.clinic_phone}
              </a>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}

function InfoRow({ icon: Icon, label, value }) {
  return (
    <div className="flex items-start gap-3.5">
      <div className="w-9 h-9 rounded-xl bg-primary-50 border border-primary-100 flex items-center justify-center flex-shrink-0">
        <Icon className="w-4 h-4 text-primary-700" />
      </div>
      <div>
        <p className="text-xs text-gray-400 font-medium">{label}</p>
        <p className="text-sm font-semibold text-gray-800">{value}</p>
      </div>
    </div>
  );
}
