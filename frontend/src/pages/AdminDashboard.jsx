
import React, { useState, useEffect } from 'react';
import api from '../api/api';
import { HiOutlineSearch, HiOutlineUserRemove, HiOutlineUserAdd } from 'react-icons/hi';
import { useAuth } from '../context/AuthContext';

const roleColor = (role) =>
  role === 1
    ? 'bg-yellow-400/20 text-yellow-700 dark:bg-yellow-400/10 dark:text-yellow-300'
    : 'bg-blue-400/20 text-blue-700 dark:bg-blue-400/10 dark:text-blue-300';

const AdminDashboard = () => {
  const { user } = useAuth();
  const [users, setUsers] = useState([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [banAction, setBanAction] = useState({});

  useEffect(() => {
    fetchUsers();
    // eslint-disable-next-line
  }, []);

  const fetchUsers = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await api.get('/admin/users');
      setUsers(res.data.users);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to fetch users');
    } finally {
      setLoading(false);
    }
  };

  const handleBanToggle = async (userId, isBanned) => {
    setBanAction({ [userId]: true });
    try {
      await api.post('/ban-user', { user_id: userId, is_banned: !isBanned });
      setUsers((prev) => prev.map((u) => u.id === userId ? { ...u, is_banned: !isBanned } : u));
    } catch (err) {
      alert(err.response?.data?.message || 'Action failed');
    } finally {
      setBanAction({});
    }
  };

  const filteredUsers = users.filter((u) =>
    (!search || u.name.toLowerCase().includes(search.toLowerCase()) || u.username.toLowerCase().includes(search.toLowerCase()))
  );
  const bannedUsers = users.filter((u) => u.is_banned);

  if (!user || user.role !== 1) {
    return <div className="text-center mt-10 text-red-500">Access denied. Admins only.</div>;
  }

  return (
    <div className="max-w-5xl mx-auto px-4 py-8">
      <div className="mb-8 flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <h1 className="text-3xl font-bold text-gray-900 dark:text-white tracking-tight">Admin Dashboard</h1>
        <div className="relative w-full md:w-80">
          <span className="absolute left-3 top-2.5 text-gray-400 dark:text-gray-500">
            <HiOutlineSearch size={20} />
          </span>
          <input
            type="text"
            placeholder="Search users by name or username"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-10 pr-4 py-2 w-full rounded-lg border border-gray-200 dark:border-white/10 bg-white dark:bg-black/40 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-yellow-400/40 shadow-sm transition"
          />
        </div>
      </div>

      <div className="bg-white dark:bg-black/40 rounded-2xl shadow-lg p-0 md:p-6 border border-gray-200 dark:border-white/10">
        <h2 className="text-xl font-semibold text-gray-900 dark:text-white mb-4">All Users</h2>
        {loading ? (
          <div className="py-10 text-center text-gray-500 dark:text-gray-400">Loading users...</div>
        ) : error ? (
          <div className="py-10 text-center text-red-500">{error}</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="min-w-full text-sm">
              <thead>
                <tr className="bg-gray-50 dark:bg-white/5 text-gray-700 dark:text-gray-200">
                  <th className="py-3 px-4 text-left font-semibold">ID</th>
                  <th className="py-3 px-4 text-left font-semibold">Name</th>
                  <th className="py-3 px-4 text-left font-semibold">Username</th>
                  <th className="py-3 px-4 text-left font-semibold">Email</th>
                  <th className="py-3 px-4 text-left font-semibold">Role</th>
                  <th className="py-3 px-4 text-left font-semibold">Status</th>
                  <th className="py-3 px-4 text-left font-semibold">Action</th>
                </tr>
              </thead>
              <tbody>
                {filteredUsers.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="py-8 text-center text-gray-400 dark:text-gray-500">No users found.</td>
                  </tr>
                ) : filteredUsers.map((u) => (
                  <tr key={u.id} className="border-b border-gray-100 dark:border-white/5 hover:bg-yellow-50/40 dark:hover:bg-yellow-400/5 transition">
                    <td className="py-2 px-4 font-mono text-xs text-gray-500 dark:text-gray-400">{u.id}</td>
                    <td className="py-2 px-4 font-medium text-gray-900 dark:text-white">{u.name}</td>
                    <td className="py-2 px-4 text-gray-700 dark:text-gray-300">{u.username}</td>
                    <td className="py-2 px-4 text-gray-700 dark:text-gray-300">{u.email}</td>
                    <td className="py-2 px-4">
                      <span className={`px-2 py-1 rounded text-xs font-semibold ${roleColor(u.role)}`}>{u.role === 1 ? 'Admin' : 'User'}</span>
                    </td>
                    <td className="py-2 px-4">
                      {u.is_banned ? (
                        <span className="px-2 py-1 rounded text-xs font-semibold bg-red-500/20 text-red-700 dark:bg-red-500/10 dark:text-red-400">Banned</span>
                      ) : (
                        <span className="px-2 py-1 rounded text-xs font-semibold bg-green-500/20 text-green-700 dark:bg-green-500/10 dark:text-green-400">Active</span>
                      )}
                    </td>
                    <td className="py-2 px-4">
                      {u.role === 1 ? (
                        <span className="text-gray-400 dark:text-gray-600">N/A</span>
                      ) : (
                        <button
                          className={`flex items-center gap-1 px-3 py-1.5 rounded-lg font-semibold text-xs shadow-sm transition disabled:opacity-50 ${u.is_banned ? 'bg-green-500/90 hover:bg-green-600 text-white' : 'bg-red-500/90 hover:bg-red-600 text-white'}`}
                          onClick={() => handleBanToggle(u.id, u.is_banned)}
                          disabled={banAction[u.id]}
                          title={u.is_banned ? 'Unban user' : 'Ban user'}
                        >
                          {u.is_banned ? <HiOutlineUserAdd size={16} /> : <HiOutlineUserRemove size={16} />}
                          {u.is_banned ? 'Unban' : 'Ban'}
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <div className="mt-10 bg-white dark:bg-black/40 rounded-2xl shadow-lg p-0 md:p-6 border border-gray-200 dark:border-white/10">
        <h2 className="text-xl font-semibold text-gray-900 dark:text-white mb-4">Banned Users</h2>
        {bannedUsers.length === 0 ? (
          <div className="py-6 text-center text-gray-400 dark:text-gray-500">No banned users.</div>
        ) : (
          <ul className="divide-y divide-gray-100 dark:divide-white/10">
            {bannedUsers.map((u) => (
              <li key={u.id} className="py-3 flex items-center gap-3">
                <span className="font-medium text-gray-900 dark:text-white">{u.name}</span>
                <span className="text-gray-500 dark:text-gray-400">({u.username})</span>
                <span className="text-gray-500 dark:text-gray-400">- {u.email}</span>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
};

export default AdminDashboard;
