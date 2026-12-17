import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import Modal from '../../components/Modal';
import StatusBadge from '../../components/StatusBadge';
import CustomerForm from './CustomerForm';
import { addInteraction, deleteCustomer, getCustomer, getInteractions, updateCustomer } from './customersApi';
import { getVehicles } from '../inventory/inventoryApi';
import { getSales } from '../sales/salesApi';
import { formatDate, formatPrice } from '../../utils/format';

const interactionLabels = {
  call: 'Telefonate',
  visit: 'Vizite ne sallon',
  test_drive: 'Test drive',
  email: 'Email',
};

function CustomerDetails() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [customer, setCustomer] = useState(null);
  const [interactions, setInteractions] = useState([]);
  const [purchases, setPurchases] = useState([]);
  const [vehicles, setVehicles] = useState([]);
  const [editing, setEditing] = useState(false);
  const [newContact, setNewContact] = useState({ type: 'call', vehicleId: '', note: '' });
  const [error, setError] = useState('');

  function loadData() {
    getCustomer(id).then(setCustomer);
    getInteractions(id).then(setInteractions);
    getSales({ customerId: id }).then(setPurchases);
  }

  useEffect(() => {
    loadData();
    getVehicles().then((list) => setVehicles(list.filter((v) => v.status !== 'sold')));
  }, [id]);

  async function handleUpdate(data) {
    await updateCustomer(id, data);
    setEditing(false);
    loadData();
  }

  async function handleDelete() {
    if (!window.confirm('Ta fshij kete klient?')) return;
    try {
      await deleteCustomer(id);
      navigate('/klientet');
    } catch (err) {
      setError(err.message);
    }
  }

  async function handleAddContact(e) {
    e.preventDefault();
    setError('');
    try {
      await addInteraction(id, newContact);
      setNewContact({ type: 'call', vehicleId: '', note: '' });
      loadData();
    } catch (err) {
      setError(err.message);
    }
  }

  if (!customer) return <p className="muted">Duke u ngarkuar...</p>;

  return (
    <div>
      <div className="page-header">
        <div>
          <h1>{customer.fullName}</h1>
          <p className="muted">
            Klient qe nga {formatDate(customer.createdAt)} · <StatusBadge status={customer.category} />
          </p>
        </div>
        <div className="header-actions">
          <button className="btn btn-ghost" onClick={() => setEditing(true)}>
            Ndrysho
          </button>
          <button className="btn btn-danger" onClick={handleDelete}>
            Fshij
          </button>
        </div>
      </div>

      {error && <div className="alert">{error}</div>}

      <div className="grid-2">
        <div className="card padded">
          <h2>Te dhenat</h2>
          <dl className="details">
            <dt>Numri personal</dt>
            <dd>{customer.personalNumber}</dd>
            <dt>Telefoni</dt>
            <dd>{customer.phone}</dd>
            <dt>Email</dt>
            <dd>{customer.email || '-'}</dd>
            <dt>Qyteti</dt>
            <dd>{customer.city || '-'}</dd>
            <dt>Blerje</dt>
            <dd>{customer.purchasesCount}</dd>
            <dt>Totali i shpenzuar</dt>
            <dd>{formatPrice(customer.totalSpent)}</dd>
          </dl>
        </div>

        <div className="card padded">
          <h2>Regjistro kontakt</h2>
          <form onSubmit={handleAddContact}>
            <div className="form-row">
              <label>
                Lloji
                <select
                  value={newContact.type}
                  onChange={(e) => setNewContact({ ...newContact, type: e.target.value })}
                >
                  {Object.entries(interactionLabels).map(([key, label]) => (
                    <option key={key} value={key}>
                      {label}
                    </option>
                  ))}
                </select>
              </label>
              {newContact.type === 'test_drive' && (
                <label>
                  Automjeti
                  <select
                    value={newContact.vehicleId}
                    onChange={(e) => setNewContact({ ...newContact, vehicleId: e.target.value })}
                  >
                    <option value="">Zgjidh...</option>
                    {vehicles.map((v) => (
                      <option key={v.id} value={v.id}>
                        {v.make} {v.model} ({v.year})
                      </option>
                    ))}
                  </select>
                </label>
              )}
            </div>
            <label>
              Shenim
              <textarea
                rows="3"
                value={newContact.note}
                onChange={(e) => setNewContact({ ...newContact, note: e.target.value })}
              />
            </label>
            <button className="btn btn-primary">Ruaj kontaktin</button>
          </form>
        </div>
      </div>

      <div className="grid-2">
        <div className="card padded">
          <h2>Historiku i kontakteve</h2>
          {interactions.length === 0 && <p className="muted">Nuk ka kontakte te regjistruara.</p>}
          <ul className="timeline">
            {interactions.map((i) => (
              <li key={i.id}>
                <strong>{interactionLabels[i.type]}</strong>
                {i.vehicleLabel && <span> · {i.vehicleLabel}</span>}
                <p>{i.note}</p>
                <small className="muted">
                  {formatDate(i.date)} · {i.employee}
                </small>
              </li>
            ))}
          </ul>
        </div>

        <div className="card padded">
          <h2>Blerjet</h2>
          {purchases.length === 0 && <p className="muted">Klienti nuk ka blere ende.</p>}
          <ul className="timeline">
            {purchases.map((s) => (
              <li key={s.id}>
                <strong>{s.vehicleLabel}</strong> <StatusBadge status={s.status} />
                <p>
                  {formatPrice(s.finalPrice)} · {s.invoiceNumber}
                </p>
                <small className="muted">{formatDate(s.date)}</small>
              </li>
            ))}
          </ul>
        </div>
      </div>

      {editing && (
        <Modal title="Ndrysho klientin" onClose={() => setEditing(false)}>
          <CustomerForm customer={customer} onSave={handleUpdate} onCancel={() => setEditing(false)} />
        </Modal>
      )}
    </div>
  );
}

export default CustomerDetails;
