import { useEffect, useState } from 'react';
import StatCard from '../components/StatCard';
import { getInventoryStats } from '../modules/inventory/inventoryApi';
import { formatPrice } from '../utils/format';

function DashboardPage() {
  const [inventory, setInventory] = useState(null);

  useEffect(() => {
    getInventoryStats().then(setInventory);
  }, []);

  if (!inventory) {
    return <p className="muted">Duke u ngarkuar...</p>;
  }

  return (
    <div>
      <div className="page-header">
        <div>
          <h1>Paneli</h1>
          <p className="muted">Pasqyre e pergjithshme e sallonit</p>
        </div>
      </div>

      <div className="stats-grid">
        <StatCard label="Automjete ne dispozicion" value={inventory.available} hint={`${inventory.total} gjithsej`} />
        <StatCard label="Vlera e stokut" value={formatPrice(inventory.stockValue)} />
      </div>
    </div>
  );
}

export default DashboardPage;
