import React, { useEffect, useState } from 'react';
import api from '../api';
import Loader from '../components/Loader';

const emptyForm = { name: '', username: '', password: '', role: 'operator' };

export default function Users() {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [form, setForm] = useState(emptyForm);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const load = async () => {
    setLoading(true);
    try {
      const { data } = await api.get('/auth/users');
      setUsers(data);
    } catch (err) {
      setError(err.response?.data?.message || 'उपयोगकर्ता लोड नहीं हो सके');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, []);

  const change = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const submit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    setSaving(true);
    try {
      await api.post('/auth/users', form);
      setSuccess(`उपयोगकर्ता "${form.username}" बन गया`);
      setForm(emptyForm);
      load();
    } catch (err) {
      setError(err.response?.data?.message || 'उपयोगकर्ता बनाने में त्रुटि');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div>
      <h3 className="section-title mb-3">उपयोगकर्ता प्रबंधन (Users)</h3>

      <div className="row g-3">
        {/* Create user form */}
        <div className="col-lg-4">
          <div className="card shadow-sm p-3">
            <h6 className="fw-bold text-maroon mb-3">नया उपयोगकर्ता जोड़ें</h6>
            {error && <div className="alert alert-danger py-2">{error}</div>}
            {success && <div className="alert alert-success py-2">{success}</div>}
            <form onSubmit={submit}>
              <div className="mb-3">
                <label className="form-label fw-semibold">नाम (Name)</label>
                <input
                  className="form-control form-control-lg"
                  name="name"
                  value={form.name}
                  onChange={change}
                  required
                />
              </div>
              <div className="mb-3">
                <label className="form-label fw-semibold">यूज़रनेम (Username)</label>
                <input
                  className="form-control form-control-lg"
                  name="username"
                  value={form.username}
                  onChange={change}
                  autoCapitalize="none"
                  required
                />
              </div>
              <div className="mb-3">
                <label className="form-label fw-semibold">पासवर्ड (Password)</label>
                <input
                  type="text"
                  className="form-control form-control-lg"
                  name="password"
                  value={form.password}
                  onChange={change}
                  minLength={4}
                  required
                />
              </div>
              <div className="mb-3">
                <label className="form-label fw-semibold">भूमिका (Role)</label>
                <select
                  className="form-select form-select-lg"
                  name="role"
                  value={form.role}
                  onChange={change}
                >
                  <option value="operator">ऑपरेटर (Operator)</option>
                  <option value="admin">एडमिन (Admin)</option>
                </select>
              </div>
              <button className="btn btn-maroon btn-lg-app w-100" disabled={saving}>
                {saving ? 'सहेजा जा रहा है...' : '+ उपयोगकर्ता बनाएं'}
              </button>
            </form>
          </div>
        </div>

        {/* Users list */}
        <div className="col-lg-8">
          <div className="card shadow-sm p-3">
            <h6 className="fw-bold text-maroon mb-3">सभी उपयोगकर्ता</h6>
            <div className="table-responsive">
              <table className="table table-hover align-middle">
                <thead className="table-light">
                  <tr>
                    <th>#</th>
                    <th>नाम</th>
                    <th>यूज़रनेम</th>
                    <th>भूमिका</th>
                    <th>बनाया गया</th>
                  </tr>
                </thead>
                <tbody>
                  {loading ? (
                    <tr><td colSpan="5"><Loader text="उपयोगकर्ता लोड हो रहे हैं..." /></td></tr>
                  ) : users.length === 0 ? (
                    <tr><td colSpan="5" className="text-center text-muted py-3">कोई उपयोगकर्ता नहीं</td></tr>
                  ) : (
                    users.map((u) => (
                      <tr key={u.id}>
                        <td>{u.id}</td>
                        <td className="fw-semibold">{u.name}</td>
                        <td>{u.username}</td>
                        <td>
                          <span className={`badge ${u.role === 'admin' ? 'bg-maroon' : 'bg-secondary'}`}>
                            {u.role}
                          </span>
                        </td>
                        <td>{(u.createdAt || '').slice(0, 10)}</td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
