import { useEffect, useState } from 'react';
import { X } from 'lucide-react';
import { api } from '../../services/api';
import { Spinner } from '../../components/ui/Spinner';
import { normalizeImageUrl } from '../../utils/formatters';

// Clinic photos from Darbhanga Dental Clinic Google Maps listing
const CLINIC_GALLERY = [
  { image_id: '1', image_url: 'https://lh3.googleusercontent.com/gps-cs-s/ALf8eb7H3YppzVRMP8YcOU53xqBby7qzubMcgWQGMMDY1a5TFGCZN1e0p2FyKx-su4biNcFXIO7QOe4Shy2etFjp96Vi2ELy1TE5amX4TXMSUfO8KL0AYLlb347gtgeVeAH4DYdMgcXu=w1200', image_title: 'Darbhanga Dental Clinic', image_description: 'Dr. Bhawesh Bharti — Benta, Hospital Road, Laheriasarai, Darbhanga' },
  { image_id: '2', image_url: 'https://lh3.googleusercontent.com/gps-cs-s/ALf8eb5RlGmTOx6TUxrGIylDaINqc7qtkeb7JxJSd12DMcREU40QgqEYWMV86ZqH74y9fG0ZEDOXTqPZB-5q-Vg_hamp1Oaj_fqgMH5lIGblTe8bllsfEwnfCNBeT38ySq5Xa_8HtpA=w1200', image_title: 'Clinic Facility', image_description: 'Darbhanga Dental Clinic' },
  { image_id: '3', image_url: 'https://lh3.googleusercontent.com/gps-cs-s/ALf8eb7ULfdx-acdtRKizumb66egcwzcxmkolIwQbwxgioKN1-rYnoudR_qjf08hfi7u5FIC-G7nwPzXBxyA4GtlcdQ69jXGUZmTZxOw7agR2LSrID_hD_rZpzwu5nFZpJit8q6Ub0ydQ1h3EZ56=w1200', image_title: 'Treatment Room', image_description: 'Modern dental care setup' },
  { image_id: '4', image_url: 'https://lh3.googleusercontent.com/gps-cs-s/ALf8eb6z0pcVg51AnNCguuGkpwnewqjPo_qnCsR0DuYQJ5bBYoSZ2tFsuyGnKL7fnPhqIoeaYkdyvjM2bmq6Pi6oeT1h5-BjMncIKnl71V0up7tZjKg0VMx2l1M2jFmoPiQOJ8dl9_Yc=w1200', image_title: 'Dental Care & Equipment', image_description: 'Darbhanga Dental Clinic' },
  { image_id: '5', image_url: 'https://lh3.googleusercontent.com/gps-cs-s/ALf8eb5dI2_a-xpLwWgKp19VhKudbmXaA62sx44vFPnongA3aphao9GeaUCw-xWg-xNePH-FBBlIAElGQdR_iYO98fJftj-sx6ynCBdd7WrAWGs_U3PgP6pQqUA_U8yhBCvnR0Crlgh1dQ=w1200', image_title: 'Clinic Interior', image_description: 'Patient-friendly environment' },
  { image_id: '6', image_url: 'https://lh3.googleusercontent.com/gps-cs-s/ALf8eb5_m6mRAmvpwFyXHTDH8qfmi4fdP3Vu8TqgR464ncgGjateFNAkKryeIMyVo6L5sczQrfHp2XEhElvk9473V5flGDUcFC48dTBZgVHo7c_g0cY_IGxG9hZLnLIT1c7UnUaSFYg=w1200', image_title: 'Clinic View', image_description: 'Hospital Road, Benta, Darbhanga' },
];

export function GalleryPage() {
  const [images,    setImages]    = useState([]);
  const [loading,   setLoading]   = useState(true);
  const [lightbox,  setLightbox]  = useState(null); // { index, images }

  useEffect(() => {
    const hasBackend = import.meta.env.VITE_APPS_SCRIPT_URL && !import.meta.env.VITE_APPS_SCRIPT_URL.includes('YOUR_SCRIPT');
    if (!hasBackend) { setImages(CLINIC_GALLERY); setLoading(false); return; }

    api.getGallery()
      .then(d => {
        const active = (d.images || []).filter(
          i => i.is_active !== 'false' && i.image_url && !i.image_url.includes('drive.google.com')
        );
        setImages([...CLINIC_GALLERY, ...active]);
        setLoading(false);
      })
      .catch(() => { setImages(CLINIC_GALLERY); setLoading(false); });
  }, []);

  const open  = (index) => setLightbox({ index });
  const close = () => setLightbox(null);
  const prev  = () => setLightbox(l => ({ index: (l.index - 1 + images.length) % images.length }));
  const next  = () => setLightbox(l => ({ index: (l.index + 1) % images.length }));

  // Keyboard navigation
  useEffect(() => {
    if (!lightbox) return;
    const handler = (e) => {
      if (e.key === 'ArrowLeft')  prev();
      if (e.key === 'ArrowRight') next();
      if (e.key === 'Escape')     close();
    };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [lightbox]);

  return (
    <div className="min-h-screen">
      {/* Hero */}
      <section className="relative bg-gradient-to-br from-[#05668d] via-[#028090] to-[#00a896] text-white py-16 overflow-hidden">
        <div className="absolute -right-20 -top-20 w-72 h-72 bg-[#f0f3bd]/20 rounded-full blur-3xl pointer-events-none" />
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <h1 className="font-display text-4xl md:text-5xl font-bold">Our Gallery</h1>
          <p className="text-[#f0f3bd] mt-3 text-lg">A glimpse into our clinic and facilities</p>
        </div>
      </section>

      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        {loading ? (
          <div className="flex justify-center py-20"><Spinner size="lg" /></div>
        ) : images.length === 0 ? (
          <div className="text-center py-20 text-gray-400">
            <p className="text-6xl mb-4">🖼️</p>
            <p className="text-lg">No gallery images yet.</p>
          </div>
        ) : (
          <div className="columns-1 sm:columns-2 lg:columns-3 gap-4 space-y-4">
            {images.map((img, idx) => (
              <div key={img.image_id}
                className="break-inside-avoid cursor-pointer group overflow-hidden rounded-2xl shadow-sm hover:shadow-xl transition-all duration-300"
                onClick={() => open(idx)}>
                <div className="relative overflow-hidden">
                  <img src={normalizeImageUrl(img.image_url)} alt={img.image_title}
                    referrerPolicy="no-referrer"
                    onError={e => { e.currentTarget.closest('.break-inside-avoid').style.display = 'none'; }}
                    className="w-full object-cover group-hover:scale-105 transition-transform duration-500" />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-end p-4">
                    <div>
                      <p className="text-white font-semibold text-sm">{img.image_title}</p>
                      {img.image_description && (
                        <p className="text-white/70 text-xs mt-0.5">{img.image_description}</p>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Lightbox */}
      {lightbox && (
        <div className="fixed inset-0 z-50 bg-black/90 flex items-center justify-center p-4" onClick={close}>
          <div className="relative max-w-4xl w-full" onClick={e => e.stopPropagation()}>
            <img src={normalizeImageUrl(images[lightbox.index].image_url)} alt={images[lightbox.index].image_title}
              referrerPolicy="no-referrer"
              className="w-full max-h-[80vh] object-contain rounded-2xl" />
            <div className="absolute bottom-0 inset-x-0 p-4 text-white text-center">
              <p className="font-semibold">{images[lightbox.index].image_title}</p>
              <p className="text-white/70 text-sm">{images[lightbox.index].image_description}</p>
              <p className="text-white/40 text-xs mt-1">{lightbox.index + 1} / {images.length}</p>
            </div>
            {/* Controls */}
            <button onClick={close} className="absolute top-3 right-3 bg-white/20 hover:bg-white/30 text-white rounded-full p-2 transition-colors">
              <X className="w-5 h-5" />
            </button>
            <button onClick={(e) => { e.stopPropagation(); prev(); }}
              className="absolute left-3 top-1/2 -translate-y-1/2 bg-white/20 hover:bg-white/30 text-white rounded-full p-3 transition-colors text-xl">‹</button>
            <button onClick={(e) => { e.stopPropagation(); next(); }}
              className="absolute right-3 top-1/2 -translate-y-1/2 bg-white/20 hover:bg-white/30 text-white rounded-full p-3 transition-colors text-xl">›</button>
          </div>
        </div>
      )}
    </div>
  );
}
