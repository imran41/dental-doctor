import { useState, useEffect } from 'react';
import { Upload, Trash2, Eye, EyeOff, ImagePlus, Link as LinkIcon } from 'lucide-react';
import { api } from '../../services/api';
import { ToastContainer } from '../../components/ui/Toast';
import { useToast } from '../../hooks/useToast';
import { Spinner } from '../../components/ui/Spinner';
import { ConfirmDialog } from '../../components/ui/ConfirmDialog';
import { normalizeImageUrl } from '../../utils/formatters';

/** Compress an image file in-browser so its base64 data URL fits in a Google Sheet cell (<45k chars) */
function compressImageToDataUrl(file, maxChars = 45000) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Failed to read image file.'));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error('Invalid image file.'));
      img.onload = () => {
        const canvas = document.createElement('canvas');
        const ctx = canvas.getContext('2d');
        const sizes = [800, 640, 480];
        const qualities = [0.78, 0.62, 0.48, 0.35];

        for (const maxDim of sizes) {
          const scale = Math.min(1, maxDim / Math.max(img.width, img.height));
          canvas.width = Math.round(img.width * scale);
          canvas.height = Math.round(img.height * scale);
          ctx.clearRect(0, 0, canvas.width, canvas.height);
          ctx.drawImage(img, 0, 0, canvas.width, canvas.height);

          for (const q of qualities) {
            const dataUrl = canvas.toDataURL('image/jpeg', q);
            if (dataUrl.length <= maxChars) {
              resolve(dataUrl);
              return;
            }
          }
        }
        reject(new Error('Image is too large even after compression. Please pick a smaller photo.'));
      };
      img.src = reader.result;
    };
    reader.readAsDataURL(file);
  });
}

const DEMO_IMAGES = [
  { image_id: 'g1', image_url: 'https://lh3.googleusercontent.com/gps-cs-s/ALf8eb7H3YppzVRMP8YcOU53xqBby7qzubMcgWQGMMDY1a5TFGCZN1e0p2FyKx-su4biNcFXIO7QOe4Shy2etFjp96Vi2ELy1TE5amX4TXMSUfO8KL0AYLlb347gtgeVeAH4DYdMgcXu=w1200', image_title: 'Darbhanga Dental Clinic', is_active: 'true', display_order: '1' },
  { image_id: 'g2', image_url: 'https://lh3.googleusercontent.com/gps-cs-s/ALf8eb5RlGmTOx6TUxrGIylDaINqc7qtkeb7JxJSd12DMcREU40QgqEYWMV86ZqH74y9fG0ZEDOXTqPZB-5q-Vg_hamp1Oaj_fqgMH5lIGblTe8bllsfEwnfCNBeT38ySq5Xa_8HtpA=w1200', image_title: 'Clinic Facility', is_active: 'true', display_order: '2' },
  { image_id: 'g3', image_url: 'https://lh3.googleusercontent.com/gps-cs-s/ALf8eb7ULfdx-acdtRKizumb66egcwzcxmkolIwQbwxgioKN1-rYnoudR_qjf08hfi7u5FIC-G7nwPzXBxyA4GtlcdQ69jXGUZmTZxOw7agR2LSrID_hD_rZpzwu5nFZpJit8q6Ub0ydQ1h3EZ56=w1200', image_title: 'Treatment Room', is_active: 'true', display_order: '3' },
  { image_id: 'g4', image_url: 'https://lh3.googleusercontent.com/gps-cs-s/ALf8eb6z0pcVg51AnNCguuGkpwnewqjPo_qnCsR0DuYQJ5bBYoSZ2tFsuyGnKL7fnPhqIoeaYkdyvjM2bmq6Pi6oeT1h5-BjMncIKnl71V0up7tZjKg0VMx2l1M2jFmoPiQOJ8dl9_Yc=w1200', image_title: 'Dental Care & Equipment', is_active: 'true', display_order: '4' },
  { image_id: 'g5', image_url: 'https://lh3.googleusercontent.com/gps-cs-s/ALf8eb5dI2_a-xpLwWgKp19VhKudbmXaA62sx44vFPnongA3aphao9GeaUCw-xWg-xNePH-FBBlIAElGQdR_iYO98fJftj-sx6ynCBdd7WrAWGs_U3PgP6pQqUA_U8yhBCvnR0Crlgh1dQ=w1200', image_title: 'Clinic Interior', is_active: 'true', display_order: '5' },
  { image_id: 'g6', image_url: 'https://lh3.googleusercontent.com/gps-cs-s/ALf8eb5_m6mRAmvpwFyXHTDH8qfmi4fdP3Vu8TqgR464ncgGjateFNAkKryeIMyVo6L5sczQrfHp2XEhElvk9473V5flGDUcFC48dTBZgVHo7c_g0cY_IGxG9hZLnLIT1c7UnUaSFYg=w1200', image_title: 'Clinic View', is_active: 'true', display_order: '6' },
];

export function GalleryAdminPage() {
  const toast = useToast();
  const [images,     setImages]     = useState([]);
  const [loading,    setLoading]    = useState(true);
  const [deleting,   setDeleting]   = useState(null);
  const [uploading,  setUploading]  = useState(false);
  const [urlInput,   setUrlInput]   = useState('');
  const [titleInput, setTitleInput] = useState('');
  const [descInput,  setDescInput]  = useState('');
  const [uploadMode, setUploadMode] = useState('file'); // 'file' | 'url'

  const hasBackend = import.meta.env.VITE_APPS_SCRIPT_URL && !import.meta.env.VITE_APPS_SCRIPT_URL.includes('YOUR_SCRIPT');

  useEffect(() => {
    if (!hasBackend) { setImages(DEMO_IMAGES); setLoading(false); return; }
    api.getGallery().then(d => { setImages(d.images); setLoading(false); }).catch(() => { setImages(DEMO_IMAGES); setLoading(false); });
  }, []);

  const handleFileChange = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const dataUrl = await compressImageToDataUrl(file);
      setUrlInput(dataUrl);
      if (!titleInput) {
        setTitleInput(file.name.replace(/\.[^.]+$/, '').replace(/[-_]+/g, ' '));
      }
    } catch (err) {
      toast.error(err.message || 'Could not process image.');
    }
  };

  const handleAddByUrl = async () => {
    if (!urlInput.trim()) { toast.error('Please enter an image URL.'); return; }
    setUploading(true);
    const newImg = { image_id: 'g' + Date.now(), image_url: normalizeImageUrl(urlInput), image_title: titleInput, image_description: descInput, is_active: 'true', display_order: String(images.length + 1) };
    if (!hasBackend) {
      await new Promise(r => setTimeout(r, 500));
      setImages(prev => [...prev, newImg]);
      setUrlInput(''); setTitleInput(''); setDescInput('');
      toast.success('Image added!'); setUploading(false); return;
    }
    try {
      const res = await api.admin.uploadImage(newImg);
      setImages(prev => [...prev, { ...newImg, image_id: res.imageId }]);
      setUrlInput(''); setTitleInput(''); setDescInput('');
      toast.success('Image added!');
    } catch { toast.error('Failed to add image.'); }
    setUploading(false);
  };

  const handleDelete = async () => {
    if (!hasBackend) { setImages(prev => prev.filter(i => i.image_id !== deleting)); toast.success('Deleted.'); setDeleting(null); return; }
    try { await api.admin.deleteImage(deleting); setImages(prev => prev.filter(i => i.image_id !== deleting)); toast.success('Deleted.'); }
    catch (err) { toast.error(err.message || 'Delete failed.'); }
    setDeleting(null);
  };

  const toggleActive = (img) => {
    const updated = images.map(i => i.image_id === img.image_id ? { ...i, is_active: i.is_active === 'true' ? 'false' : 'true' } : i);
    setImages(updated);
    if (hasBackend) api.admin.updateImageOrder(updated).catch(() => {});
  };

  return (
    <div className="p-6 max-w-5xl mx-auto space-y-6">
      <ToastContainer toasts={toast.toasts} onRemove={toast.removeToast} />
      <ConfirmDialog isOpen={!!deleting} danger title="Delete Image"
        message="This image will be permanently deleted from your gallery."
        confirmLabel="Delete" onConfirm={handleDelete} onCancel={() => setDeleting(null)} />

      <div>
        <h1 className="text-2xl font-bold text-gray-900">Gallery Management</h1>
        <p className="text-gray-500 text-sm mt-1">Manage photos displayed on your website</p>
      </div>

      {/* Add image */}
      <div className="card p-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4">
          <h2 className="font-semibold text-gray-800 flex items-center gap-2">
            <Upload className="w-5 h-5 text-primary-600" /> Add Image
          </h2>
          <div className="inline-flex rounded-lg bg-gray-100 p-1 self-start">
            <button type="button" onClick={() => setUploadMode('file')}
              className={`px-3 py-1.5 rounded-md text-xs font-semibold flex items-center gap-1.5 transition-colors ${
                uploadMode === 'file' ? 'bg-white text-primary-700 shadow-sm' : 'text-gray-600'
              }`}>
              <ImagePlus className="w-3.5 h-3.5" /> Upload Photo
            </button>
            <button type="button" onClick={() => setUploadMode('url')}
              className={`px-3 py-1.5 rounded-md text-xs font-semibold flex items-center gap-1.5 transition-colors ${
                uploadMode === 'url' ? 'bg-white text-primary-700 shadow-sm' : 'text-gray-600'
              }`}>
              <LinkIcon className="w-3.5 h-3.5" /> Paste URL
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
          <div className="md:col-span-3">
            {uploadMode === 'file' ? (
              <div>
                <label className="label">Choose Photo from Device *</label>
                <label className="flex flex-col items-center justify-center border-2 border-dashed border-gray-300 hover:border-primary-400 rounded-xl p-6 cursor-pointer bg-gray-50 hover:bg-primary-50/30 transition-colors">
                  <ImagePlus className="w-8 h-8 text-primary-600 mb-2" />
                  <span className="text-sm font-medium text-gray-700">Click to select a photo (JPG, PNG, WebP)</span>
                  <span className="text-xs text-gray-400 mt-1">Automatically optimized — no Google Drive setup needed</span>
                  <input type="file" accept="image/*" className="hidden" onChange={handleFileChange} />
                </label>
              </div>
            ) : (
              <div>
                <label className="label">Image URL *</label>
                <input type="url" className="input-field" placeholder="https://example.com/photo.jpg"
                  value={urlInput} onChange={e => setUrlInput(e.target.value)} />
              </div>
            )}
          </div>
          <div>
            <label className="label">Title</label>
            <input type="text" className="input-field" placeholder="e.g. Clinic Reception"
              value={titleInput} onChange={e => setTitleInput(e.target.value)} />
          </div>
          <div className="md:col-span-2">
            <label className="label">Description</label>
            <input type="text" className="input-field" placeholder="Short description"
              value={descInput} onChange={e => setDescInput(e.target.value)} />
          </div>
        </div>
        {urlInput && (
          <div className="mb-4">
            <p className="text-xs text-gray-400 mb-2">Preview:</p>
            <img src={normalizeImageUrl(urlInput)} alt="Preview" className="w-32 h-24 object-cover rounded-xl border border-gray-200"
              onError={e => { e.target.style.display = 'none'; }} />
          </div>
        )}
        <button onClick={handleAddByUrl} disabled={uploading} className="btn-primary">
          {uploading ? <><Spinner size="sm" /> Adding…</> : <><Upload className="w-4 h-4" /> Add to Gallery</>}
        </button>
      </div>

      {/* Gallery grid */}
      {loading ? (
        <div className="flex justify-center py-16"><Spinner size="lg" /></div>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
          {images.map(img => (
            <div key={img.image_id} className={`relative group rounded-2xl overflow-hidden border-2 transition-all ${
              img.is_active === 'true' ? 'border-transparent' : 'border-gray-200 opacity-60'
            }`}>
              <img src={normalizeImageUrl(img.image_url)} alt={img.image_title}
                className="w-full aspect-square object-cover" />
              <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity flex flex-col items-center justify-center gap-2">
                <p className="text-white text-xs font-medium text-center px-2">{img.image_title}</p>
                <div className="flex gap-2">
                  <button onClick={() => toggleActive(img)}
                    className="p-1.5 bg-white/20 hover:bg-white/30 rounded-lg text-white transition-colors" title={img.is_active === 'true' ? 'Hide' : 'Show'}>
                    {img.is_active === 'true' ? <Eye className="w-4 h-4" /> : <EyeOff className="w-4 h-4" />}
                  </button>
                  <button onClick={() => setDeleting(img.image_id)}
                    className="p-1.5 bg-red-500/80 hover:bg-red-600 rounded-lg text-white transition-colors">
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
              {img.is_active !== 'true' && (
                <div className="absolute top-2 right-2 bg-gray-800/70 text-white text-xs px-2 py-0.5 rounded-full">Hidden</div>
              )}
            </div>
          ))}
          {images.length === 0 && (
            <div className="col-span-4 text-center py-16 text-gray-400">No images in gallery yet.</div>
          )}
        </div>
      )}
    </div>
  );
}
