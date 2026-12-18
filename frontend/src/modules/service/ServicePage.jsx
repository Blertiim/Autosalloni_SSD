import { useEffect, useState } from 'react';
import Modal from '../../components/Modal';
import StatCard from '../../components/StatCard';
import StatusBadge from '../../components/StatusBadge';
import ServiceOrderForm, { typeLabels } from './ServiceOrderForm';
import {
  changeServiceStatus,
  createServiceOrder,
  getServiceOrders,
  getServiceStats,
  updateServiceOrder,
} from './serviceApi';
import { formatDate, formatPrice } from '../../utils/format';

function ServicePage() {
  const [orders, setOrders] = useState([]);
  const [stats, setStats] = useState(null);
  const [status, setStatus] = useState('');
  const [showForm, setShowForm] = useState(false);
  const [editing, setEditing] = useState(null);
  const [error, setError] = useState('');

  function loadData() {
    getServiceOrders(status).then(setOrders);
    getServiceStats().then(setStats);
  }

  useEffect(() => {
    loadData();
  }, [status]);

  async function handleCreate(data) {
    await createServiceOrder(data);
    setShowForm(false);
    loadData();
  }

  async function handleUpdate(data) {
    await updateServiceOrder(editing.id, data);
    setEditing(null);
    loadData();
  }

  async function moveTo(order, newStatus) {
    setError('');
    try {
      await changeServiceStatus(order.id, newStatus);
      loadData();
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <div>
      <div className="page-header">
        <div>
          <h1>Servisi</h1>
          <p className="muted">Porosite e punes per automjetet ne stok dhe te klienteve</p>
        </div>
        <button className="btn btn-primary" onClick={() => setShowForm(true)}>
          Porosi e re
        </button>
      </div>

      {stats && (
        <div className="stats-grid">
          <StatCard label="Te hapura" value={stats.open} />
          <StatCard label="Ne punim" value={stats.inProgress} />
          <StatCard label="Te ardhura nga servisi" value={formatPrice(stats.income)} hint={`${stats.completed} te perfunduara`} />
          <StatCard label="Kosto e garancise" value={formatPrice(stats.warrantyCost)} />
        </div>
      )}

      <div className="toolbar">
        <select value={status} onChange={(e) => setStatus(e.target.value)}>
          <option value="">Te gjitha</option>
          <option value="open">Te hapura</option>
          <option value="in_progress">Ne punim</option>
          <option value="completed">Te perfunduara</option>
          <option value="cancelled">Te anuluara</option>
        </select>
      </div>

      {error && <div className="alert">{error}</div>}

      <div className="card">
        <table>
          <thead>
            <tr>
              <th>Nr.</th>
              <th>Automjeti</th>
              <th>Lloji</th>
              <th>Klienti</th>
              <th>Mekaniku</th>
              <th>Kosto</th>
              <th>Statusi</th>
              <th></th>
            </tr>
          </thead>
          <tbody>
            {orders.map((o) => (
              <tr key={o.id}>
                <td className="mono">{o.orderNumber}</td>
                <td>
                  {o.vehicleLabel}
                  <div className="muted small">{formatDate(o.createdAt)}</div>
                </td>
                <td>
                  {typeLabels[o.type]}
                  <div className="muted small">{o.description}</div>
                </td>
                <td>
                  {o.customerName || <span className="muted">Brendshme</span>}
                  {o.underWarranty && <div className="tag">Ne garanci</div>}
                </td>
                <td>{o.mechanic}</td>
                <td>
                  {formatPrice(o.customerPrice)}
                  {o.customerPrice !== o.totalCost && (
                    <div className="muted small">kosto reale {formatPrice(o.totalCost)}</div>
                  )}
                </td>
                <td>
                  <StatusBadge status={o.status} />
                </td>
                <td className="actions">
                  {o.status === 'open' && (
                    <button className="btn-link" onClick={() => moveTo(o, 'in_progress')}>
                      Fillo
                    </button>
                  )}
                  {o.status === 'in_progress' && (
                    <button className="btn-link" onClick={() => moveTo(o, 'completed')}>
                      Perfundo
                    </button>
                  )}
                  {['open', 'in_progress'].includes(o.status) && (
                    <>
                      <button className="btn-link" onClick={() => setEditing(o)}>
                        Kostot
                      </button>
                      <button className="btn-link danger" onClick={() => moveTo(o, 'cancelled')}>
                        Anulo
                      </button>
                    </>
                  )}
                </td>
              </tr>
            ))}
            {orders.length === 0 && (
              <tr>
                <td colSpan="8" className="empty">
                  Nuk ka porosi
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {showForm && (
        <Modal title="Porosi e re servisi" onClose={() => setShowForm(false)}>
          <ServiceOrderForm onSave={handleCreate} onCancel={() => setShowForm(false)} />
        </Modal>
      )}

      {editing && (
        <Modal title={`Porosia ${editing.orderNumber}`} onClose={() => setEditing(null)}>
          <ServiceOrderForm order={editing} onSave={handleUpdate} onCancel={() => setEditing(null)} />
        </Modal>
      )}
    </div>
  );
}

export default ServicePage;
