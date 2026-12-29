export function cx(...values) {
  return values.filter(Boolean).join(' ');
}

export function cn(value) {
  return String(value ?? '');
}

export function whatsappUrl(message, phone = whatsappE164) {
  return `https://wa.me/${phone}?text=${encodeURIComponent(message)}`;
}

export const whatsappE164 = '918736066349';

export function mailtoEmail(subject, body) {
  return `mailto:karmicascension@neelabhshivam.com?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
}

export function todayISODate() {
  return new Date().toISOString().slice(0, 10);
}

export function formatDate(value) {
  if (!value) return 'Not provided';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;
  return new Intl.DateTimeFormat('en-GB', { day: '2-digit', month: 'short', year: 'numeric' }).format(date);
}

export function statusTone(status) {
  const value = String(status || 'new').toLowerCase();
  if (['paid', 'scheduled'].includes(value)) return 'gold';
  if (['contacted'].includes(value)) return 'blue';
  if (['closed'].includes(value)) return 'muted';
  return 'red';
}

export function initials(name) {
  return String(name || '')
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() || '')
    .join('') || 'NA';
}