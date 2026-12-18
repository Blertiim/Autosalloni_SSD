import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import StatCard from '../components/StatCard';
import StatusBadge from '../components/StatusBadge';
import { getInventoryStats } from '../modules/inventory/inventoryApi';
import { getSales, getSalesStats } from '../modules/sales/salesApi';
import { getServiceStats } from '../modules/service/serviceApi';
import { formatDate, formatPrice } from '../utils/format';

function DashboardPage() {
  const [inventory, setInventory] = useState(null);
  const [sales, setSales] = useState(null);
  const [service, setService] = useState(null);
  const [latestSales, setLatestSales] = useState([]);

  useEffect(() => {
    getInventoryStats().then(setInventory);
    getSalesStats().then(setSales);
    getServiceStats().then(setService);
    getSales().then((list) => setLatestSales(list.slice(0, 5)));
  }, []);

  if (!inventory || !sales || !service) {
    return <p className="muted">Duke u ngarkuar...</p>;
  }

  return (
    <div>
      <div className="page-header">
        <div>
          <h1>Paneli</h1>
          <p className="muted">Pasqyre e pergjithshme e sallonit</p>
        </div>
        <Link to="/shitjet/e-re" className="btn btn-primary">
          Shitje e re
        </Link>
      </div>

      <div className="stats-grid">
        <StatCard label="Automjete ne dispozicion" value={inventory.available} hint={`${inventory.total} gjithsej`} />
        <StatCard label="Vlera e stokut" value={formatPrice(inventory.stockValue)} />
        <StatCard label="Shitjet kete muaj" value={sales.salesThisMonth} hint={formatPrice(sales.revenueThisMonth)} />
        <StatCard label="Porosi ne servis" value={service.open + service.inProgress} hint={`${service.inProgress} ne punim`} />
      </div>

      <div className="card">
        <div className="card-header">
          <h2>Shitjet e fundit</h2>
          <Link to="/shitjet">Shiko te gjitha</Link>
        </div>
        <table>
          <thead>
            <tr>
              <th>Fatura</th>
              <th>Automjeti</th>
              <th>Klienti</th>
              <th>Data</th>
              <th>Cmimi</th>
              <th>Statusi</th>
            </tr>
          </thead>
          <tbody>
            {latestSales.map((s) => (
              <tr key={s.id}>
                <td>{s.invoiceNumber}</td>
                <td>{s.vehicleLabel}</td>
                <td>{s.customerName}</td>
                <td>{formatDate(s.date)}</td>
                <td>{formatPrice(s.finalPrice)}</td>
                <td>
                  <StatusBadge status={s.status} />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export default DashboardPage;
