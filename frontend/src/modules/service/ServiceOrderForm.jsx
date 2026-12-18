import { useEffect, useState } from 'react';
import { getVehicles } from '../inventory/inventoryApi';
import { getMechanics } from './serviceApi';

const typeLabels = {
  maintenance: 'Mirembajtje',
  repair: 'Riparim',
  inspection: 'Kontroll teknik',
  preparation: 'Pergatitje per shitje',
};

function ServiceOrderForm({ order, onSave, onCancel }) {
  const [vehicles, setVehicles] = useState([]);
  const [mechanics, setMechanics] = useState([]);
  const [form, setForm] = useState(
    order || { vehicleId: '', type: 'maintenance', description: '', mechanic: '', laborCost: 0, partsCost: 0 }
  );
  const [error, setError] = useState('');

  useEffect(() => {
    if (!order) {
      getVehicles().then((list) => setVehicles(list.filter((v) => ['available', 'sold'].includes(v.status))));
    }
    getMechanics().then(setMechanics);
  }, []);

  function handleChange(e) {
    setForm({ ...form, [e.target.name]: e.target.value });
  }

  async function handleSubmit(e) {
    e.preventDefault();
    try {
      await onSave(form);
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <form onSubmit={handleSubmit}>
      {error && <div className="alert">{error}</div>}

      {!order && (
        <>
          <label>
            Automjeti
            <select name="vehicleId" value={form.vehicleId} onChange={handleChange}>
              <option value="">Zgjidh automjetin...</option>
              <optgroup label="Ne stok">
                {vehicles
                  .filter((v) => v.status === 'available')
                  .map((v) => (
                    <option key={v.id} value={v.id}>
                      {v.make} {v.model} ({v.year})
                    </option>
                  ))}
              </optgroup>
              <optgroup label="Te shitura (te klientet)">
                {vehicles
                  .filter((v) => v.status === 'sold')
                  .map((v) => (
                    <option key={v.id} value={v.id}>
                      {v.make} {v.model} ({v.year}) - {v.vin}
                    </option>
                  ))}
              </optgroup>
            </select>
          </label>

          <div className="form-row">
            <label>
              Lloji
              <select name="type" value={form.type} onChange={handleChange}>
                {Object.entries(typeLabels).map(([key, label]) => (
                  <option key={key} value={key}>
                    {label}
                  </option>
                ))}
              </select>
            </label>
            <label>
              Mekaniku
              <select name="mechanic" value={form.mechanic} onChange={handleChange}>
                <option value="">Zgjidh...</option>
                {mechanics.map((m) => (
                  <option key={m}>{m}</option>
                ))}
              </select>
            </label>
          </div>
        </>
      )}

      <label>
        Pershkrimi i punes
        <textarea rows="3" name="description" value={form.description} onChange={handleChange} />
      </label>

      <div className="form-row">
        <label>
          Puna (EUR)
          <input type="number" name="laborCost" value={form.laborCost} onChange={handleChange} />
        </label>
        <label>
          Pjeset (EUR)
          <input type="number" name="partsCost" value={form.partsCost} onChange={handleChange} />
        </label>
      </div>

      <div className="form-actions">
        <button type="button" className="btn btn-ghost" onClick={onCancel}>
          Anulo
        </button>
        <button className="btn btn-primary">Ruaj</button>
      </div>
    </form>
  );
}

export { typeLabels };
export default ServiceOrderForm;
