import React, { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from '../api/axios';
import { toast } from 'react-toastify';
import { isAdmin } from '../utils/permissions';

const AdminUsersPage = () => {
  const navigate = useNavigate();
  const admin = isAdmin();

  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('');
  const [updatingId, setUpdatingId] = useState(null);

  const roles = ['ADMIN', 'MANAGER', 'DEVELOPER', 'TESTER', 'PRODUCTION', 'SUPPORT', 'NON_TECH', 'DEVOPS'];

  const filteredUsers = useMemo(() => {
    const q = filter.trim().toLowerCase();
    if (!q) return users;
    return users.filter((u) => {
      return (
        String(u.username || '').toLowerCase().includes(q) ||
        String(u.email || '').toLowerCase().includes(q) ||
        String(u.role || '').toLowerCase().includes(q)
      );
    });
  }, [users, filter]);

  const fetchUsers = async () => {
    setLoading(true);
    try {
      const token = localStorage.getItem('token');
      const response = await axios.get('/user/all', {
        headers: { Authorization: `Bearer ${token}` },
      });
      setUsers(Array.isArray(response.data) ? response.data : []);
    } catch (error) {
      const msg = error.response?.data?.message || 'Failed to load users.';
      toast.error(msg);
      if (error.response?.status === 401) {
        localStorage.removeItem('token');
        navigate('/login');
      }
    } finally {
      setLoading(false);
    }
  };

  const updateUserRole = async (id, role) => {
    setUpdatingId(id);
    try {
      const token = localStorage.getItem('token');
      const res = await axios.put(`/user/${id}/role`, null, {
        params: { role },
        headers: { Authorization: `Bearer ${token}` },
      });
      setUsers((prev) => prev.map((u) => (u.id === id ? { ...u, ...res.data } : u)));
      toast.success('Role updated');
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to update role.');
    } finally {
      setUpdatingId(null);
    }
  };

  const setUserActive = async (id, active) => {
    setUpdatingId(id);
    try {
      const token = localStorage.getItem('token');
      const res = await axios.put(`/user/${id}/active`, null, {
        params: { active },
        headers: { Authorization: `Bearer ${token}` },
      });
      setUsers((prev) => prev.map((u) => (u.id === id ? { ...u, ...res.data } : u)));
      toast.success('User updated');
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to update user.');
    } finally {
      setUpdatingId(null);
    }
  };

  const deleteUser = async (id, email) => {
    const ok = window.confirm(`Delete user "${email || id}"? This cannot be undone.`);
    if (!ok) return;

    setUpdatingId(id);
    try {
      const token = localStorage.getItem('token');
      await axios.delete(`/user/${id}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      setUsers((prev) => prev.filter((u) => u.id !== id));
      toast.success('User deleted');
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to delete user.');
    } finally {
      setUpdatingId(null);
    }
  };

  useEffect(() => {
    if (!admin) {
      toast.error('Access denied');
      navigate('/dashboard');
      return;
    }
    fetchUsers();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  if (!admin) return null;

  return (
    <div className="min-h-screen bg-gray-100">
      <header className="bg-white shadow">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex justify-between items-center">
          <div className="flex items-center space-x-4">
            <button
              onClick={() => navigate('/dashboard')}
              className="text-gray-600 hover:text-gray-800"
            >
              ← Back to Dashboard
            </button>
            <h1 className="text-2xl font-bold text-gray-800">User Management</h1>
          </div>
          <button
            onClick={fetchUsers}
            className="bg-gray-200 text-gray-700 px-4 py-2 rounded-md hover:bg-gray-300 transition-colors"
          >
            ↻ Refresh
          </button>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="bg-white rounded-lg shadow p-4 mb-6 flex flex-col sm:flex-row gap-3 sm:items-center sm:justify-between">
          <div className="flex-1">
            <input
              value={filter}
              onChange={(e) => setFilter(e.target.value)}
              placeholder="Search by username, email, role..."
              className="w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>
          <div className="text-sm text-gray-500">{filteredUsers.length} users</div>
        </div>

        {loading ? (
          <div className="text-center py-12 text-gray-600">Loading users...</div>
        ) : filteredUsers.length === 0 ? (
          <div className="text-center py-12 text-gray-600">No users found.</div>
        ) : (
          <div className="bg-white rounded-lg shadow overflow-hidden">
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-gray-200">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">ID</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Username</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Email</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Role</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Active</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {filteredUsers.map((u) => (
                    <tr key={u.id} className="hover:bg-gray-50">
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-700">{u.id}</td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">{u.username || '-'}</td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-700">{u.email || '-'}</td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-700">
                        <select
                          value={u.role || ''}
                          onChange={(e) => updateUserRole(u.id, e.target.value)}
                          disabled={updatingId === u.id}
                          className="px-2 py-1 border border-gray-300 rounded-md text-sm"
                        >
                          <option value="" disabled>Select</option>
                          {roles.map((r) => (
                            <option key={r} value={r}>{r}</option>
                          ))}
                        </select>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-700">
                        <button
                          type="button"
                          onClick={() => setUserActive(u.id, !u.active)}
                          disabled={updatingId === u.id}
                          className={`px-3 py-1 rounded-md text-xs font-semibold ${u.active ? 'bg-green-100 text-green-800' : 'bg-gray-100 text-gray-700'}`}
                        >
                          {u.active ? 'Active' : 'Inactive'}
                        </button>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-700">
                        <button
                          type="button"
                          onClick={() => deleteUser(u.id, u.email)}
                          disabled={updatingId === u.id}
                          className="text-red-600 hover:text-red-700 font-medium"
                        >
                          Delete
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <div className="p-4 text-xs text-gray-500">
              Changes are applied immediately. Role/active/delete actions require ADMIN permissions.
            </div>
          </div>
        )}
      </main>
    </div>
  );
};

export default AdminUsersPage;
