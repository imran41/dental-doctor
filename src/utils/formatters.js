// ============================================================
// Formatters — INR, display helpers
// ============================================================

/** Format number as Indian Rupees */
export function formatINR(amount) {
  if (!amount && amount !== 0) return '—';
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(amount);
}

/** Capitalize first letter */
export function capitalize(str) {
  if (!str) return '';
  return str.charAt(0).toUpperCase() + str.slice(1);
}

/** Truncate text */
export function truncate(str, max = 100) {
  if (!str) return '';
  return str.length <= max ? str : str.slice(0, max) + '…';
}

/** Status badge colour classes */
export function statusClass(status) {
  switch ((status || '').toUpperCase()) {
    case 'CONFIRMED': return 'bg-green-100 text-green-700';
    case 'PENDING':   return 'bg-yellow-100 text-yellow-700';
    case 'CANCELLED': return 'bg-red-100 text-red-700';
    case 'COMPLETED': return 'bg-blue-100 text-blue-700';
    default:          return 'bg-gray-100 text-gray-700';
  }
}

/** WhatsApp URL */
export function whatsappUrl(phone, message = '') {
  const num = phone.replace(/\D/g, '');
  return `https://wa.me/${num}${message ? '?text=' + encodeURIComponent(message) : ''}`;
}

/** Google Maps URL from address string */
export function mapsUrl(address) {
  return `https://maps.google.com/?q=${encodeURIComponent(address)}`;
}

/** Convert Google Drive share links to a direct embeddable image URL */
export function normalizeImageUrl(url) {
  if (!url || typeof url !== 'string') return '';
  const trimmed = url.trim();
  const fileMatch = trimmed.match(/drive\.google\.com\/file\/d\/([a-zA-Z0-9_-]+)/);
  if (fileMatch) {
    return `https://drive.google.com/thumbnail?id=${fileMatch[1]}&sz=w1200`;
  }
  const idMatch = trimmed.match(/drive\.google\.com\/(?:open|uc)\?[^#]*[?&]?id=([a-zA-Z0-9_-]+)/);
  if (idMatch) {
    return `https://drive.google.com/thumbnail?id=${idMatch[1]}&sz=w1200`;
  }
  return trimmed;
}
