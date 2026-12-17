import { useState } from 'react';

const emptyCustomer = { firstName: '', lastName: '', personalNumber: '', phone: '', email: '', city: '' };

function CustomerForm({ customer, onSave, onCancel }) {
  const [form, setForm] = useState(customer || emptyCustomer);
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

      <div className="form-row">
        <label>
          Emri
          <input name="firstName" value={form.firstName} onChange={handleChange} />
        </label>
        <label>
          Mbiemri
          <input name="lastName" value={form.lastName} onChange={handleChange} />
        </label>
      </div>

      <label>
        Numri personal
        <input name="personalNumber" value={form.personalNumber} onChange={handleChange} maxLength={10} />
      </label>

      <div className="form-row">
        <label>
          Telefoni
          <input name="phone" value={form.phone} onChange={handleChange} />
        </label>
        <label>
          Email
          <input name="email" value={form.email} onChange={handleChange} />
        </label>
      </div>

      <label>
        Qyteti
        <input name="city" value={form.city} onChange={handleChange} />
      </label>

      <div className="form-actions">
        <button type="button" className="btn btn-ghost" onClick={onCancel}>
          Anulo
        </button>
        <button className="btn btn-primary">Ruaj</button>
      </div>
    </form>
  );
}

export default CustomerForm;
