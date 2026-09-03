import { useEffect, useState } from 'react';
import Sidebar from '../components/Sidebar';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';

const ROLES = ['admin', 'manager', 'employee'];

export default function Team() {
  const { user } = useAuth();
  const [members, setMembers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const load = () => {
    setLoading(true);
    api
      .get('/users')
      .then((res) => setMembers(res.data.data))
      .catch((err) => setError(err.response?.data?.message || 'Could not load team'))
      .finally(() => setLoading(false));
  };

  useEffect(load, []);

  const changeRole = async (id, role) => {
    try {
      const res = await api.put(`/users/${id}`, { role });
      setMembers((prev) => prev.map((m) => (m._id === id ? res.data.data : m)));
    } catch (err) {
      setError(err.response?.data?.message || 'Could not update role');
    }
  };

  const toggleActive = async (id, isActive) => {
    try {
      const res = await api.put(`/users/${id}`, { isActive: !isActive });
      setMembers((prev) => prev.map((m) => (m._id === id ? res.data.data : m)));
    } catch (err) {
      setError(err.response?.data?.message || 'Could not update user');
    }
  };

  return (
    <div className="app-shell">
      <Sidebar />
      <main className="main-content">
        <header className="content-header">
          <div>
            <h1>Team</h1>
            <p className="content-subtitle">
              {user?.role === 'admin' ? 'Everyone in the workspace' : 'People who report to you'}
            </p>
          </div>
        </header>

        {error && <p className="form-error">{error}</p>}

        {loading ? (
          <div className="page-loading">Loading team…</div>
        ) : (
          <div className="table-card">
            <table>
              <thead>
                <tr>
                  <th>Name</th>
                  <th>Email</th>
                  <th>Role</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {members.map((m) => (
                  <tr key={m._id}>
                    <td>{m.name}</td>
                    <td>{m.email}</td>
                    <td>
                      {user?.role === 'admin' ? (
                        <select value={m.role} onChange={(e) => changeRole(m._id, e.target.value)}>
                          {ROLES.map((r) => (
                            <option key={r} value={r}>
                              {r}
                            </option>
                          ))}
                        </select>
                      ) : (
                        <span className={`role-tag role-${m.role}`}>{m.role}</span>
                      )}
                    </td>
                    <td>
                      {user?.role === 'admin' ? (
                        <button
                          className="btn-ghost"
                          onClick={() => toggleActive(m._id, m.isActive)}
                        >
                          {m.isActive ? 'Deactivate' : 'Activate'}
                        </button>
                      ) : (
                        <span className={m.isActive ? 'status-active' : 'status-inactive'}>
                          {m.isActive ? 'Active' : 'Inactive'}
                        </span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </main>
    </div>
  );
}
