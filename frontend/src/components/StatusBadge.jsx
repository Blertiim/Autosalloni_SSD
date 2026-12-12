const labels = {
  available: 'Ne dispozicion',
  reserved: 'E rezervuar',
  sold: 'E shitur',
  in_service: 'Ne servis',
  completed: 'E perfunduar',
  cancelled: 'E anuluar',
  open: 'E hapur',
  in_progress: 'Ne punim',
  VIP: 'VIP',
  Regular: 'I rregullt',
  New: 'I ri',
};

function StatusBadge({ status }) {
  return <span className={`badge badge-${status}`}>{labels[status] || status}</span>;
}

export default StatusBadge;
