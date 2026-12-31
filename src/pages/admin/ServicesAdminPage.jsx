import { useState, useEffect } from 'react';
import { Plus, Pencil, Trash2, ToggleLeft, ToggleRight, Save, X } from 'lucide-react';
import { api } from '../../services/api';
import { ToastContainer } from '../../components/ui/Toast';
import { useToast } from '../../hooks/useToast';
import { Modal } from '../../components/ui/Modal';
import { ConfirmDialog } from '../../components/ui/ConfirmDialog';
import { Spinner } from '../../components/ui/Spinner';
import { formatINR } from '../../utils/formatters';
import { Badge } from '../../components/ui/Badge';

const DEMO_SERVICES = [
  { service_id: 's1', service_name: 'Root Canal Treatment (RCT)',   description: 'Painless single and multi-sitting root canal therapy.', is_active: 'true' },
  { service_id: 's2', service_name: 'Zirconia Jackets & Crowns',    description: 'High-strength, natural-looking Zirconia dental caps.', is_active: 'true' },
  { service_id: 's3', service_name: 'Tooth & 3rd Molar Extraction', description: 'Safe tooth and impacted wisdom tooth extraction.', is_active: 'true' },
  { service_id: 's4', service_name: 'Dental Bridge Work',           description: 'Permanent fixed bridges to replace missing teeth.', is_active: 'true' },
  { service_id: 's5', service_name: 'Fixed Orthodontic Treatment',  description: 'Metal and ceramic braces for teeth alignment.', is_active: 'true' },
  { service_id: 's6', service_name: 'Dental Check-up & Scaling',    description: 'Oral examination, ultrasonic scaling, and polishing.', is_active: 'true' },
];

const EMPTY_FORM = { service_name: '', description: '', price: '', is_active: 'true' };

export function ServicesAdminPage() {
  const toast = useToast();
  const [services, setServices] = useState([]);
  const [loading,  setLoading]  = useState(true);
  const [modal,    setModal]    = useState(null); // null | { mode: 'add'|'edit', data }
  const [deleting, setDeleting] = useState(null); // service_id
  const [form,     setForm]     = useState(EMPTY_FORM);
  const [saving,   setSaving]   = useState(false);

  const hasBackend = import.meta.env.VITE_APPS_SCRIPT_URL && !import.meta.env.VITE_APPS_SCRIPT_URL.includes('YOUR_SCRIPT');

  useEffect(() => {
    if (!hasBackend) { setServices(DEMO_SERVICES); setLoading(false); return; }
    api.getServices().then(d => { setServices(d.services); setLoading(false); }).catch(() => { setServices(DEMO_SERVICES); setLoading(false); });
  }, []);

  const openAdd  = () => { setForm(EMPTY_FORM); setModal({ mode: 'add' }); };
  const openEdit = (svc) => { setForm({ ...svc }); setModal({ mode: 'edit', id: svc.service_id }); };
  const closeModal = () => setModal(null);

  const handleSave = async () => {
    if (!form.service_name.trim()) { toast.error('Service name is required'); return; }
    setSaving(true);
    if (!hasBackend) {
      await new Promise(r => setTimeout(r, 500));
      if (modal.mode === 'add') {
        setServices(prev => [...prev, { ...form, service_id: 's' + Date.now() }]);
        toast.success('Service added!');
      } else {
        setServices(prev => prev.map(s => s.service_id === modal.id ? { ...form, service_id: modal.id } : s));
        toast.success('Service updated!');
      }
      setSaving(false); closeModal(); return;
    }
    try {
      if (modal.mode === 'add') {
        const res = await api.admin.addService(form);
        setServices(prev => [...prev, { ...form, service_id: res.serviceId }]);
        toast.success('Service added!');
      } else {
        await api.admin.updateService({ ...form, service_id: modal.id });
        setServices(prev => prev.map(s => s.service_id === modal.id ? { ...form, service_id: modal.id } : s));
        toast.success('Service updated!');
      }
    } catch { toast.error('Operation failed.'); }
    setSaving(false); closeModal();
  };

  const handleDelete = async () => {
    if (!hasBackend) {
      setServices(prev => prev.filter(s => s.service_id !== deleting));
      toast.success('Service deleted.'); setDeleting(null); return;
    }
    try {
      await api.admin.deleteService(deleting);
      setServices(prev => prev.filter(s => s.service_id !== deleting));
      toast.success('Service deleted.');
    } catch { toast.error('Delete failed.'); }
    setDeleting(null);
  };

  const toggleActive = async (svc) => {
    const updated = { ...svc, is_active: svc.is_active === 'true' ? 'false' : 'true' };
    setServices(prev => prev.map(s => s.service_id === svc.service_id ? updated : s));
    if (hasBackend) await api.admin.updateService(updated).catch(() => {});
  };

  return (
    <div className="p-6 max-w-5xl mx-auto space-y-6">
      <ToastContainer toasts={toast.toasts} onRemove={toast.removeToast} />
      <ConfirmDialog isOpen={!!deleting} danger title="Delete Service"
        message="This service will be permanently deleted."
        confirmLabel="Delete" onConfirm={handleDelete} onCancel={() => setDeleting(null)} />

      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Services</h1>
          <p className="text-gray-500 text-sm mt-1">Manage services displayed on your website</p>
        </div>
        <button onClick={openAdd} className="btn-primary">
          <Plus className="w-4 h-4" /> Add Service
        </button>
      </div>

      {loading ? (
        <div className="flex justify-center py-16"><Spinner size="lg" /></div>
      ) : (
        <div className="card overflow-hidden">
          <table className="w-full text-sm">
            <thead>
              <tr className="bg-gray-50 border-b border-gray-100">
                <th className="px-5 py-3 text-left font-semibold text-gray-600">Service</th>
                <th className="px-5 py-3 text-left font-semibold text-gray-600 hidden md:table-cell">Description</th>
                <th className="px-5 py-3 text-left font-semibold text-gray-600">Status</th>
                <th className="px-5 py-3 text-left font-semibold text-gray-600">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {services.map(svc => (
                <tr key={svc.service_id} className="hover:bg-gray-50">
                  <td className="px-5 py-3 font-medium text-gray-800">{svc.service_name}</td>
                  <td className="px-5 py-3 text-gray-500 hidden md:table-cell max-w-xs truncate">{svc.description}</td>
                  <td className="px-5 py-3">
                    <Badge variant={svc.is_active === 'true' ? 'success' : 'default'}>
                      {svc.is_active === 'true' ? 'Active' : 'Inactive'}
                    </Badge>
                  </td>
                  <td className="px-5 py-3">
                    <div className="flex items-center gap-2">
                      <button onClick={() => toggleActive(svc)} className="text-gray-400 hover:text-primary-600 transition-colors">
                        {svc.is_active === 'true' ? <ToggleRight className="w-5 h-5 text-green-500" /> : <ToggleLeft className="w-5 h-5" />}
                      </button>
                      <button onClick={() => openEdit(svc)} className="text-gray-400 hover:text-primary-600 transition-colors"><Pencil className="w-4 h-4" /></button>
                      <button onClick={() => setDeleting(svc.service_id)} className="text-gray-400 hover:text-red-500 transition-colors"><Trash2 className="w-4 h-4" /></button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {services.length === 0 && (
            <div className="text-center py-12 text-gray-400">No services yet. Add your first service.</div>
          )}
        </div>
      )}

      {/* Add/Edit Modal */}
      <Modal isOpen={!!modal} onClose={closeModal} title={modal?.mode === 'add' ? 'Add Service' : 'Edit Service'}>
        <div className="space-y-4">
          <div>
            <label className="label">Service Name *</label>
            <input type="text" className="input-field" value={form.service_name}
              onChange={e => setForm(f => ({ ...f, service_name: e.target.value }))} />
          </div>
          <div>
            <label className="label">Description</label>
            <textarea className="input-field resize-none" rows={3} value={form.description}
              onChange={e => setForm(f => ({ ...f, description: e.target.value }))} />
          </div>
          <div className="flex items-center gap-3">
            <input type="checkbox" id="svc_active" checked={form.is_active === 'true'}
              onChange={e => setForm(f => ({ ...f, is_active: e.target.checked ? 'true' : 'false' }))}
              className="w-4 h-4 accent-primary-600" />
            <label htmlFor="svc_active" className="text-sm font-medium text-gray-700">Active (visible on website)</label>
          </div>
          <div className="flex justify-end gap-3 pt-2">
            <button onClick={closeModal} className="btn-secondary px-5 py-2.5 text-sm">Cancel</button>
            <button onClick={handleSave} disabled={saving} className="btn-primary">
              {saving ? <><Spinner size="sm" /> Saving…</> : <><Save className="w-4 h-4" /> Save</>}
            </button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
