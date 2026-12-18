import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import StatCard from '../../components/StatCard';
import StatusBadge from '../../components/StatusBadge';
import { cancelSale, getSales, getSalesStats } from './salesApi';
import { formatDate, formatMoney, formatPrice } from '../../utils/format';

const paymentLabels = { cash: 'Cash', financing: 'Kredi', leasing: 'Lizing' };

function SalesPage() {
  const [sales, setSales] = useState([]);
  const [stats, setStats] = useState(null);
  const [status, setStatus] = useState('');
  const [error, setError] = useState('');

  function loadData() {
    getSales({ status }).then(setSales);
    getSalesStats().then(setStats);
  }

  useEffect(() => {
    loadData();
  }, [status]);

  async function handleCancel(sale) {
    const reason = window.prompt('Arsyeja e anulimit:');
    if (reason === null) return;
    setError('');
    try {
      await cancelSale(sale.id, reason);
      loadData();
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <div>
      <div className="page-header">
        <div>
          <h1>Shitjet</h1>
          <p className="muted">Faturat dhe menyrat e pageses</p>
        </div>
        <Link to="/shitjet/e-re" className="btn btn-primary">
          Shitje e re
        </Link>
      </div>

      {stats && (
        <div className="stats-grid">
          <StatCard label="Te ardhurat totale" value={formatPrice(stats.totalRevenue)} hint={`${stats.totalSales} shitje`} />
          <StatCard label="Kete muaj" value={formatPrice(stats.revenueThisMonth)} hint={`${stats.salesThisMonth} shitje`} />
          <StatCard label="Me kredi" value={stats.byPaymentMethod.financing} />
          <StatCard label="Me lizing" value={stats.byPaymentMethod.leasing} />
        </div>
      )}

      <div className="toolbar">
        <select value={status} onChange={(e) => setStatus(e.target.value)}>
          <option value="">Te gjitha</option>
          <option value="completed">Te perfunduara</option>
          <option value="cancelled">Te anuluara</option>
        </select>
      </div>

      {error && <div className="alert">{error}</div>}

      <div className="card">
        <table>
          <thead>
            <tr>
              <th>Fatura</th>
              <th>Automjeti</th>
              <th>Klienti</th>
              <th>Pagesa</th>
              <th>Cmimi final</th>
              <th>Data</th>
              <th>Statusi</th>
              <th></th>
            </tr>
          </thead>
          <tbody>
            {sales.map((s) => (
              <tr key={s.id}>
                <td className="mono">{s.invoiceNumber}</td>
                <td>{s.vehicleLabel}</td>
                <td>{s.customerName}</td>
                <td>
                  {paymentLabels[s.paymentMethod]}
                  {s.months > 0 && (
                    <div className="muted small">
                      {s.months} x {formatMoney(s.monthlyPayment)}
                    </div>
                  )}
                </td>
                <td>
                  {formatPrice(s.finalPrice)}
                  {s.discount > 0 && <div className="muted small">-{formatPrice(s.discount)} zbritje</div>}
                </td>
                <td>{formatDate(s.date)}</td>
                <td>
                  <StatusBadge status={s.status} />
                </td>
                <td className="actions">
                  {s.status === 'completed' && (
                    <button className="btn-link danger" onClick={() => handleCancel(s)}>
                      Anulo
                    </button>
                  )}
                </td>
              </tr>
            ))}
            {sales.length === 0 && (
              <tr>
                <td colSpan="8" className="empty">
                  Nuk ka shitje
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export default SalesPage;
