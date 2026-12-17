import { useEffect, useState } from 'react';
import Modal from '../../components/Modal';
import StatusBadge from '../../components/StatusBadge';
import VehicleForm from './VehicleForm';
import {
  addVehicle,
  deleteVehicle,
  getVehicles,
  releaseVehicle,
  reserveVehicle,
  updateVehicle,
} from './inventoryApi';
import { formatKm, formatPrice } from '../../utils/format';

function InventoryPage() {
  const [vehicles, setVehicles] = useState([]);
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState('');
  const [editing, setEditing] = useState(null);
  const [showForm, setShowForm] = useState(false);
  const [error, setError] = useState('');

  function loadVehicles() {
    getVehicles({ search, status }).then(setVehicles);
  }

  useEffect(() => {
    loadVehicles();
  }, [search, status]);

  function openNew() {
    setEditing(null);
    setShowForm(true);
  }

  function openEdit(vehicle) {
    setEditing(vehicle);
    setShowForm(true);
  }

  async function handleSave(data) {
    if (editing) {
      await updateVehicle(editing.id, data);
    } else {
      await addVehicle(data);
    }
    setShowForm(false);
    loadVehicles();
  }

  async function runAction(action) {
    setError('');
    try {
      await action();
      loadVehicles();
    } catch (err) {
      setError(err.message);
    }
  }

  function handleDelete(vehicle) {
    if (window.confirm(`Ta fshij ${vehicle.make} ${vehicle.model}?`)) {
      runAction(() => deleteVehicle(vehicle.id));
    }
  }

  return (
    <div>
      <div className="page-header">
        <div>
          <h1>Inventari</h1>
          <p className="muted">Automjetet ne stok dhe statusi i tyre</p>
        </div>
        <button className="btn btn-primary" onClick={openNew}>
          Shto automjet
        </button>
      </div>

      <div className="toolbar">
        <input
          className="search"
          placeholder="Kerko sipas markes, modelit ose VIN..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
        <select value={status} onChange={(e) => setStatus(e.target.value)}>
          <option value="">Te gjitha statuset</option>
          <option value="available">Ne dispozicion</option>
          <option value="reserved">Te rezervuara</option>
          <option value="in_service">Ne servis</option>
          <option value="sold">Te shitura</option>
        </select>
      </div>

      {error && <div className="alert">{error}</div>}

      <div className="card">
        <table>
          <thead>
            <tr>
              <th>Automjeti</th>
              <th>VIN</th>
              <th>Kilometrazha</th>
              <th>Gjendja</th>
              <th>Cmimi</th>
              <th>Statusi</th>
              <th></th>
            </tr>
          </thead>
          <tbody>
            {vehicles.map((v) => (
              <tr key={v.id}>
                <td>
                  <strong>
                    {v.make} {v.model}
                  </strong>
                  <div className="muted small">
                    {v.year} · {v.fuelType} · {v.transmission}
                  </div>
                </td>
                <td className="mono">{v.vin}</td>
                <td>{formatKm(v.mileage)}</td>
                <td>{v.condition === 'new' ? 'E re' : 'E perdorur'}</td>
                <td>{formatPrice(v.price)}</td>
                <td>
                  <StatusBadge status={v.status} />
                </td>
                <td className="actions">
                  {v.status === 'available' && (
                    <>
                      <button className="btn-link" onClick={() => runAction(() => reserveVehicle(v.id))}>
                        Rezervo
                      </button>
                      <button className="btn-link" onClick={() => openEdit(v)}>
                        Ndrysho
                      </button>
                      <button className="btn-link danger" onClick={() => handleDelete(v)}>
                        Fshij
                      </button>
                    </>
                  )}
                  {v.status === 'reserved' && (
                    <button className="btn-link" onClick={() => runAction(() => releaseVehicle(v.id))}>
                      Liro
                    </button>
                  )}
                </td>
              </tr>
            ))}
            {vehicles.length === 0 && (
              <tr>
                <td colSpan="7" className="empty">
                  Nuk u gjet asnje automjet
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {showForm && (
        <Modal title={editing ? 'Ndrysho automjetin' : 'Automjet i ri'} onClose={() => setShowForm(false)}>
          <VehicleForm vehicle={editing} onSave={handleSave} onCancel={() => setShowForm(false)} />
        </Modal>
      )}
    </div>
  );
}

export default InventoryPage;
