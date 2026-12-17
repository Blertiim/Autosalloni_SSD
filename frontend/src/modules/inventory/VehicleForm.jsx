import { useState } from 'react';

const emptyVehicle = {
  vin: '',
  make: '',
  model: '',
  year: new Date().getFullYear(),
  mileage: 0,
  color: '',
  fuelType: 'Benzine',
  transmission: 'Manual',
  purchasePrice: '',
  price: '',
};

function VehicleForm({ vehicle, onSave, onCancel }) {
  const [form, setForm] = useState(vehicle || emptyVehicle);
  const [error, setError] = useState('');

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

      <label>
        VIN (numri i shasise)
        <input name="vin" value={form.vin} onChange={handleChange} maxLength={17} />
      </label>

      <div className="form-row">
        <label>
          Marka
          <input name="make" value={form.make} onChange={handleChange} />
        </label>
        <label>
          Modeli
          <input name="model" value={form.model} onChange={handleChange} />
        </label>
      </div>

      <div className="form-row">
        <label>
          Viti
          <input type="number" name="year" value={form.year} onChange={handleChange} />
        </label>
        <label>
          Kilometrazha
          <input type="number" name="mileage" value={form.mileage} onChange={handleChange} />
        </label>
        <label>
          Ngjyra
          <input name="color" value={form.color} onChange={handleChange} />
        </label>
      </div>

      <div className="form-row">
        <label>
          Karburanti
          <select name="fuelType" value={form.fuelType} onChange={handleChange}>
            <option>Benzine</option>
            <option>Dizel</option>
            <option>Hibrid</option>
            <option>Elektrik</option>
          </select>
        </label>
        <label>
          Transmisioni
          <select name="transmission" value={form.transmission} onChange={handleChange}>
            <option>Manual</option>
            <option>Automatik</option>
          </select>
        </label>
      </div>

      <div className="form-row">
        <label>
          Cmimi i blerjes (EUR)
          <input type="number" name="purchasePrice" value={form.purchasePrice} onChange={handleChange} />
        </label>
        <label>
          Cmimi i shitjes (EUR)
          <input type="number" name="price" value={form.price} onChange={handleChange} />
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

export default VehicleForm;
