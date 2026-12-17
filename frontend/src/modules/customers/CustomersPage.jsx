import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import Modal from '../../components/Modal';
import StatusBadge from '../../components/StatusBadge';
import CustomerForm from './CustomerForm';
import { addCustomer, getCustomers } from './customersApi';
import { formatPrice } from '../../utils/format';

function CustomersPage() {
  const navigate = useNavigate();
  const [customers, setCustomers] = useState([]);
  const [search, setSearch] = useState('');
  const [showForm, setShowForm] = useState(false);

  useEffect(() => {
    getCustomers(search).then(setCustomers);
  }, [search]);

  async function handleSave(data) {
    const created = await addCustomer(data);
    setShowForm(false);
    navigate(`/klientet/${created.id}`);
  }

  return (
    <div>
      <div className="page-header">
        <div>
          <h1>Klientet</h1>
          <p className="muted">Te dhenat e klienteve dhe kontaktet me ta</p>
        </div>
        <button className="btn btn-primary" onClick={() => setShowForm(true)}>
          Shto klient
        </button>
      </div>

      <div className="toolbar">
        <input
          className="search"
          placeholder="Kerko sipas emrit, telefonit ose numrit personal..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </div>

      <div className="card">
        <table>
          <thead>
            <tr>
              <th>Klienti</th>
              <th>Telefoni</th>
              <th>Qyteti</th>
              <th>Blerje</th>
              <th>Shpenzuar</th>
              <th>Kategoria</th>
            </tr>
          </thead>
          <tbody>
            {customers.map((c) => (
              <tr key={c.id}>
                <td>
                  <Link to={`/klientet/${c.id}`}>
                    <strong>{c.fullName}</strong>
                  </Link>
                  <div className="muted small">{c.email || 'Pa email'}</div>
                </td>
                <td>{c.phone}</td>
                <td>{c.city}</td>
                <td>{c.purchasesCount}</td>
                <td>{formatPrice(c.totalSpent)}</td>
                <td>
                  <StatusBadge status={c.category} />
                </td>
              </tr>
            ))}
            {customers.length === 0 && (
              <tr>
                <td colSpan="6" className="empty">
                  Nuk u gjet asnje klient
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {showForm && (
        <Modal title="Klient i ri" onClose={() => setShowForm(false)}>
          <CustomerForm onSave={handleSave} onCancel={() => setShowForm(false)} />
        </Modal>
      )}
    </div>
  );
}

export default CustomersPage;
