// Toast notification component (standalone, no external library needed)
import { X, CheckCircle, AlertCircle, Info } from 'lucide-react';

function ToastIcon({ type }) {
  if (type === 'success') return <CheckCircle className="w-5 h-5 text-green-500 flex-shrink-0" />;
  if (type === 'error')   return <AlertCircle  className="w-5 h-5 text-red-500   flex-shrink-0" />;
  return <Info className="w-5 h-5 text-blue-500 flex-shrink-0" />;
}

export function ToastContainer({ toasts, onRemove }) {
  return (
    <div className="fixed top-4 right-4 z-[9999] flex flex-col gap-2 w-80">
      {toasts.map((t) => (
        <div
          key={t.id}
          className="flex items-start gap-3 bg-white rounded-xl shadow-lg border border-gray-100 px-4 py-3 animate-slide-up"
        >
          <ToastIcon type={t.type} />
          <span className="flex-1 text-sm text-gray-700 leading-snug">{t.message}</span>
          <button onClick={() => onRemove(t.id)} className="text-gray-400 hover:text-gray-600">
            <X className="w-4 h-4" />
          </button>
        </div>
      ))}
    </div>
  );
}
