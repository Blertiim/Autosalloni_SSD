import { useState } from 'react';
import { useAuth } from '../context/AuthContext';

function LoginPage() {
  const { login } = useAuth();
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      await login(username, password);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="login-page">
      <form className="login-card" onSubmit={handleSubmit}>
        <div className="logo dark">
          Auto<span>Salloni</span>
        </div>
        <p className="muted">Kyquni me llogarine e stafit</p>

        {error && <div className="alert">{error}</div>}

        <label>
          Emri i perdoruesit
          <input value={username} onChange={(e) => setUsername(e.target.value)} autoFocus />
        </label>
        <label>
          Fjalekalimi
          <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} />
        </label>

        <button className="btn btn-primary full" disabled={loading}>
          {loading ? 'Duke u kyqur...' : 'Kyqu'}
        </button>
      </form>
    </div>
  );
}

export default LoginPage;
