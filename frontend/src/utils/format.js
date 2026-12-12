export function formatPrice(value) {
  return new Intl.NumberFormat('de-DE', { style: 'currency', currency: 'EUR', maximumFractionDigits: 0 }).format(
    value || 0
  );
}

export function formatMoney(value) {
  return new Intl.NumberFormat('de-DE', { style: 'currency', currency: 'EUR' }).format(value || 0);
}

export function formatDate(value) {
  if (!value) return '-';
  return new Date(value).toLocaleDateString('de-DE');
}

export function formatKm(value) {
  return new Intl.NumberFormat('de-DE').format(value || 0) + ' km';
}
