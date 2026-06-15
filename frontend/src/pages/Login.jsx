import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function Login() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      await login(username, password);
      navigate('/');
    } catch (err) {
      setError(err.response?.data?.message || 'लॉगिन विफल');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="d-flex align-items-center justify-content-center" style={{ minHeight: '100vh' }}>
      <div className="card shadow p-4" style={{ maxWidth: 400, width: '100%' }}>
        <div className="text-center mb-3">
          <div style={{ fontSize: '2.5rem' }}>🐄</div>
          <h4 className="text-maroon fw-bold mb-0">पीर बाबा रामदेव गौशाला</h4>
          <small className="text-muted">दान रसीद प्रबंधन प्रणाली</small>
        </div>
        {error && <div className="alert alert-danger py-2">{error}</div>}
        <form onSubmit={submit}>
          <div className="mb-3">
            <label className="form-label fw-semibold">यूज़रनेम</label>
            <input
              className="form-control form-control-lg"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              autoFocus
              required
            />
          </div>
          <div className="mb-3">
            <label className="form-label fw-semibold">पासवर्ड</label>
            <input
              type="password"
              className="form-control form-control-lg"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
          </div>
          <button className="btn btn-maroon btn-lg-app w-100" disabled={loading}>
            {loading ? 'कृपया प्रतीक्षा करें...' : 'लॉगिन'}
          </button>
        </form>
        <p className="text-muted text-center mt-3 mb-0" style={{ fontSize: '0.8rem' }}>
          डिफ़ॉल्ट: admin / admin123
        </p>
      </div>
    </div>
  );
}
