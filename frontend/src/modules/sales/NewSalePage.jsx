import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { getVehicles } from '../inventory/inventoryApi';
import { getCustomers } from '../customers/customersApi';
import { calculateOffer, createSale } from './salesApi';
import { formatMoney, formatPrice } from '../../utils/format';

const monthOptions = {
  financing: [12, 24, 36, 48, 60, 72, 84],
  leasing: [24, 36, 48],
};

function NewSalePage() {
  const navigate = useNavigate();
  const [vehicles, setVehicles] = useState([]);
  const [customers, setCustomers] = useState([]);
  const [form, setForm] = useState({
    vehicleId: '',
    customerId: '',
    paymentMethod: 'cash',
    discount: 0,
    downPayment: 0,
    months: 36,
  });
  const [offer, setOffer] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    getVehicles().then((list) => setVehicles(list.filter((v) => ['available', 'reserved'].includes(v.status))));
    getCustomers().then(setCustomers);
  }, []);

  function handleChange(e) {
    setForm({ ...form, [e.target.name]: e.target.value });
    setOffer(null);
  }

  async function handleCalculate() {
    setError('');
    try {
      setOffer(await calculateOffer(form));
    } catch (err) {
      setError(err.message);
    }
  }

  async function handleConfirm() {
    setError('');
    try {
      await createSale(form);
      navigate('/shitjet');
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <div>
      <div className="page-header">
        <div>
          <h1>Shitje e re</h1>
          <p className="muted">Zgjidhni automjetin, klientin dhe menyren e pageses</p>
        </div>
      </div>

      {error && <div className="alert">{error}</div>}

      <div className="grid-2">
        <div className="card padded">
          <label>
            Automjeti
            <select name="vehicleId" value={form.vehicleId} onChange={handleChange}>
              <option value="">Zgjidh automjetin...</option>
              {vehicles.map((v) => (
                <option key={v.id} value={v.id}>
                  {v.make} {v.model} ({v.year}) - {formatPrice(v.price)}
                  {v.status === 'reserved' ? ' [e rezervuar]' : ''}
                </option>
              ))}
            </select>
          </label>

          <label>
            Klienti
            <select name="customerId" value={form.customerId} onChange={handleChange}>
              <option value="">Zgjidh klientin...</option>
              {customers.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.fullName} ({c.category})
                </option>
              ))}
            </select>
          </label>

          <span className="field-label">Menyra e pageses</span>
          <div className="segmented">
            {['cash', 'financing', 'leasing'].map((method) => (
              <button
                type="button"
                key={method}
                className={form.paymentMethod === method ? 'active' : ''}
                onClick={() => handleChange({ target: { name: 'paymentMethod', value: method } })}
              >
                {method === 'cash' ? 'Cash' : method === 'financing' ? 'Kredi' : 'Lizing'}
              </button>
            ))}
          </div>

          <label>
            Zbritja (EUR)
            <input type="number" name="discount" value={form.discount} onChange={handleChange} />
          </label>

          {form.paymentMethod !== 'cash' && (
            <div className="form-row">
              <label>
                Pagesa fillestare (EUR)
                <input type="number" name="downPayment" value={form.downPayment} onChange={handleChange} />
              </label>
              <label>
                Muaj
                <select name="months" value={form.months} onChange={handleChange}>
                  {monthOptions[form.paymentMethod].map((m) => (
                    <option key={m} value={m}>
                      {m}
                    </option>
                  ))}
                </select>
              </label>
            </div>
          )}

          <button className="btn btn-primary" onClick={handleCalculate} disabled={!form.vehicleId || !form.customerId}>
            Llogarit oferten
          </button>
        </div>

        <div className="card padded">
          <h2>Oferta</h2>
          {!offer && <p className="muted">Plotesoni te dhenat dhe klikoni "Llogarit oferten".</p>}
          {offer && (
            <>
              <dl className="details">
                <dt>Automjeti</dt>
                <dd>
                  {offer.vehicle.make} {offer.vehicle.model} ({offer.vehicle.year})
                </dd>
                <dt>Klienti</dt>
                <dd>{offer.customer.fullName}</dd>
                <dt>Cmimi baze</dt>
                <dd>{formatPrice(offer.basePrice)}</dd>
                <dt>Zbritja</dt>
                <dd>
                  {formatPrice(offer.discount)} <span className="muted small">(max {formatPrice(offer.maxDiscount)})</span>
                </dd>
                <dt>Cmimi final</dt>
                <dd>
                  <strong>{formatPrice(offer.finalPrice)}</strong>
                </dd>
                {offer.months > 0 && (
                  <>
                    <dt>Pagesa fillestare</dt>
                    <dd>{formatMoney(offer.downPayment)}</dd>
                    <dt>Kesti mujor</dt>
                    <dd>
                      <strong>{formatMoney(offer.monthlyPayment)}</strong> x {offer.months} muaj
                    </dd>
                  </>
                )}
                {offer.residualValue > 0 && (
                  <>
                    <dt>Vlera e mbetur</dt>
                    <dd>{formatMoney(offer.residualValue)}</dd>
                  </>
                )}
                <dt>Totali per t'u paguar</dt>
                <dd>{formatMoney(offer.totalToPay)}</dd>
                <dt>Garancia</dt>
                <dd>{offer.vehicle.warrantyMonths} muaj</dd>
              </dl>
              <button className="btn btn-primary full" onClick={handleConfirm}>
                Konfirmo shitjen
              </button>
            </>
          )}
        </div>
      </div>
    </div>
  );
}

export default NewSalePage;
