
import React, { useState, useEffect } from 'react';
import api from '../api/api';
import { HiOutlineSearch, HiOutlineUserRemove, HiOutlineUserAdd } from 'react-icons/hi';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { useNavigate } from 'react-router-dom';

const roleColor = (role) =>
  role === 1
    ? 'bg-yellow-400/20 text-yellow-700 dark:bg-yellow-400/10 dark:text-yellow-300'
    : 'bg-blue-400/20 text-blue-700 dark:bg-blue-400/10 dark:text-blue-300';

const AdminDashboard = () => {
  const { user } = useAuth();
  const { theme } = useTheme();
  const [users, setUsers] = useState([]);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all'); // all | active | banned
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [banAction, setBanAction] = useState({});
  const [page, setPage] = useState(1);
  const [pageSize] = useState(10);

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

  // Filter, sort, and paginate users
  let filteredUsers = users.filter((u) =>
    (!search || u.name.toLowerCase().includes(search.toLowerCase()) || u.username.toLowerCase().includes(search.toLowerCase()))
  );
  if (statusFilter === 'active') filteredUsers = filteredUsers.filter(u => !u.is_banned);
  if (statusFilter === 'banned') filteredUsers = filteredUsers.filter(u => u.is_banned);
  filteredUsers = filteredUsers.sort((a, b) => a.id - b.id);
  const totalPages = Math.ceil(filteredUsers.length / pageSize);
  const paginatedUsers = filteredUsers.slice((page - 1) * pageSize, page * pageSize);

  // Import useNavigate at the top
  const navigate = useNavigate();

  useEffect(() => {
    if (!user || user.role !== 1) {
      navigate('/'); // Redirect to home/landing page
    }
  }, [user, navigate]);

  return (
  <div className={`min-h-screen w-full max-w-5xl mx-auto px-4 py-8 mt-24 transition-colors duration-300 ${theme === 'dark' ? 'bg-black' : 'bg-gray-50'}`}>
      <div className="mb-8">
        <h1 className={`text-3xl font-bold tracking-tight mb-4 ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`}>Admin Dashboard</h1>
        <div className="flex flex-col md:flex-row gap-3 mb-6 w-full">
          <form
            className="relative flex-grow flex"
            onSubmit={e => { e.preventDefault(); }}
          >
            <span className={`absolute left-3 top-2.5 ${theme === 'dark' ? 'text-gray-400' : 'text-gray-500'}`}>
              <HiOutlineSearch size={20} />
            </span>
            <input
              type="text"
              placeholder="Search users by name or username"
              value={search}
              onChange={(e) => { setSearch(e.target.value); setPage(1); }}
              className={`pl-10 pr-4 py-2 w-full rounded-l-lg border focus:outline-none focus:ring-2 shadow-sm transition ${
                theme === 'dark'
                  ? 'border-gray-700 bg-gray-800 text-white focus:ring-yellow-400/40'
                  : 'border-gray-300 bg-white text-gray-900 focus:ring-yellow-400/60'
              }`}
            />
            <button
              type="submit"
              className={`px-4 py-2 rounded-r-lg bg-yellow-500 hover:bg-yellow-600 font-semibold border-t border-b border-r transition ${
                theme === 'dark'
                  ? 'text-gray-900 border-gray-700'
                  : 'text-gray-900 border-gray-300'
              }`}
              title="Search"
            >
              Search
            </button>
          </form>
          <select
            value={statusFilter}
            onChange={e => { setStatusFilter(e.target.value); setPage(1); }}
            className={`px-3 py-2 rounded-lg border focus:outline-none focus:ring-2 shadow-sm transition md:w-48 ${
              theme === 'dark'
                ? 'border-gray-700 bg-gray-800 text-white focus:ring-yellow-400/40'
                : 'border-gray-300 bg-white text-gray-900 focus:ring-yellow-400/60'
            }`}
          >
            <option value="all">All Status</option>
            <option value="active">Active</option>
            <option value="banned">Banned</option>
          </select>
        </div>
      </div>

      <div className={`rounded-2xl shadow-lg p-0 md:p-6 border transition-colors duration-300 ${
        theme === 'dark'
          ? 'bg-gray-800/80 border-gray-700'
          : 'bg-white border-gray-200'
      }`}>
        <h2 className={`text-xl font-semibold mb-4 ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`}>All Users</h2>
        {loading ? (
          <div className={`py-10 text-center ${theme === 'dark' ? 'text-gray-500' : 'text-gray-400'}`}>Loading users...</div>
        ) : error ? (
          <div className="py-10 text-center text-red-500">{error}</div>
        ) : (
          <>
            <div className="overflow-x-auto">
              <table className="min-w-full text-sm">
                <thead>
                  <tr className={`${theme === 'dark' ? 'bg-gray-900/50 text-gray-200' : 'bg-gray-100 text-gray-900'}`}>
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
                  {paginatedUsers.length === 0 ? (
                    <tr>
                      <td colSpan={7} className={`py-8 text-center ${theme === 'dark' ? 'text-gray-400' : 'text-gray-500'}`}>No users found.</td>
                    </tr>
                  ) : paginatedUsers.map((u) => (
                    <tr key={u.id} className={`border-b transition ${
                      theme === 'dark'
                        ? 'border-gray-700/40 hover:bg-gray-700/30'
                        : 'border-gray-200 hover:bg-gray-50'
                    }`}>
                      <td className={`py-2 px-4 font-mono text-xs ${theme === 'dark' ? 'text-gray-400' : 'text-gray-500'}`}>{u.id}</td>
                      <td className={`py-2 px-4 font-medium ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`}>{u.name}</td>
                      <td className={`py-2 px-4 ${theme === 'dark' ? 'text-gray-300' : 'text-gray-700'}`}>{u.username}</td>
                      <td className={`py-2 px-4 ${theme === 'dark' ? 'text-gray-300' : 'text-gray-700'}`}>{u.email}</td>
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
                          <span className={`${theme === 'dark' ? 'text-gray-400' : 'text-gray-500'}`}>N/A</span>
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
            {/* Pagination */}
            {totalPages > 1 && (
              <div className="flex justify-center items-center gap-2 mt-6">
                <button
                  className={`px-3 py-1 rounded font-semibold disabled:opacity-50 transition ${
                    theme === 'dark'
                      ? 'bg-gray-700 text-gray-200 hover:bg-gray-600'
                      : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
                  }`}
                  onClick={() => setPage(page - 1)}
                  disabled={page === 1}
                >
                  Prev
                </button>
                {Array.from({ length: totalPages }).map((_, idx) => (
                  <button
                    key={idx}
                    className={`px-3 py-1 rounded font-semibold ${
                      page === idx + 1
                        ? 'bg-yellow-500 text-gray-900'
                        : theme === 'dark'
                          ? 'bg-gray-700 text-gray-200 hover:bg-gray-600'
                          : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
                    }`}
                    onClick={() => setPage(idx + 1)}
                  >
                    {idx + 1}
                  </button>
                ))}
                <button
                  className={`px-3 py-1 rounded font-semibold disabled:opacity-50 transition ${
                    theme === 'dark'
                      ? 'bg-gray-700 text-gray-200 hover:bg-gray-600'
                      : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
                  }`}
                  onClick={() => setPage(page + 1)}
                  disabled={page === totalPages}
                >
                  Next
                </button>
              </div>
            )}
          </>
        )}
      </div>

      {/* Banned users box removed as requested */}

    {/* Admin Management Section */}
    <AdminManagementSection />
  </div>
);
}

// AdminManagementSection: List admins, search users, promote to admin
import { useCallback } from 'react';
import { usersApi } from '../api/usersApi';

function AdminManagementSection() {
  const [admins, setAdmins] = useState([]);
  const [search, setSearch] = useState('');
  const [searchResult, setSearchResult] = useState(null);
  const [searchError, setSearchError] = useState('');
  const [promoteMsg, setPromoteMsg] = useState('');
  const [loadingAdmins, setLoadingAdmins] = useState(true);
  const [promoting, setPromoting] = useState(false);

  // Fetch all admins
  const fetchAdmins = useCallback(async () => {
    setLoadingAdmins(true);
    try {
      const res = await api.get('/admin/users');
      setAdmins(res.data.users.filter(u => u.role === 1));
    } catch (err) {
      setAdmins([]);
    } finally {
      setLoadingAdmins(false);
    }
  }, []);

  useEffect(() => {
    fetchAdmins();
  }, [fetchAdmins]);

  // Search user in the admin users list directly
  const handleSearch = async (e) => {
    e.preventDefault();
    setSearchError('');
    setSearchResult(null);
    setPromoteMsg('');
    if (!search.trim()) return;
    
    try {
      // Use the same admin API that's used to load the main users list
      const res = await api.get('/admin/users');
      const allUsers = res.data.users;
      
      // Find matching user with the entered search string (case insensitive)
      const searchTerm = search.trim().toLowerCase();
      const matchedUser = allUsers.find(u => 
        (u.name && u.name.toLowerCase().includes(searchTerm)) || 
        (u.username && u.username.toLowerCase().includes(searchTerm))
      );
      
      if (!matchedUser) {
        setSearchError('User not found');
      } else if (matchedUser.role === 1) {
        setSearchError('User is already an admin');
      } else {
        setSearchResult(matchedUser);
      }
    } catch (err) {
      console.error(err);
      setSearchError('Search failed');
    }
  };

  // Promote user to admin
  const handlePromote = async (userId) => {
    setPromoting(true);
    setPromoteMsg('');
    try {
      await api.post('/change-role', { user_id: userId, role: 1 });
      setPromoteMsg('User promoted to admin!');
      setSearchResult(null);
      fetchAdmins();
    } catch (err) {
      setPromoteMsg('Failed to promote user');
    } finally {
      setPromoting(false);
    }
  };

  return (
    <div className="mt-12 p-6 bg-gray-100 dark:bg-gray-800 rounded-lg shadow-xl">
      <h2 className="text-2xl font-bold mb-4 text-gray-900 dark:text-white">Admin Management</h2>
      <div className="mb-6">
        <h3 className="text-lg font-semibold mb-2 text-gray-800 dark:text-gray-200">Current Admins:</h3>
        {loadingAdmins ? (
          <div className="text-gray-500 dark:text-gray-400">Loading admins...</div>
        ) : (
          <ul className="list-disc pl-6">
            {admins.map(admin => (
              <li key={admin.id} className="mb-1 text-gray-700 dark:text-gray-300">
                {admin.name} <span className="text-xs text-gray-500 dark:text-gray-400">(@{admin.username})</span>
              </li>
            ))}
          </ul>
        )}
      </div>
      <form onSubmit={handleSearch} className="flex flex-col sm:flex-row gap-2 mb-4">
        <input
          type="text"
          placeholder="Search user by username or email"
          value={search}
          onChange={e => setSearch(e.target.value)}
          className="px-4 py-2 rounded-lg border border-gray-400 dark:border-gray-600 bg-white dark:bg-gray-900 text-gray-900 dark:text-white flex-1"
        />
        <button
          type="submit"
          className="px-4 py-2 rounded-lg bg-yellow-500 hover:bg-yellow-600 text-gray-900 font-semibold"
        >
          Search
        </button>
      </form>
      {searchError && <div className="text-red-500 mb-2">{searchError}</div>}
      {searchResult && (
        <div className="mb-2 p-4 bg-gray-200 dark:bg-gray-700 rounded-lg flex flex-col sm:flex-row items-center justify-between">
          <div>
            <span className="font-semibold text-gray-800 dark:text-white">{searchResult.name}</span> 
            <span className="text-xs text-gray-600 dark:text-gray-300 ml-1">(@{searchResult.username})</span> 
            <span className="text-xs text-gray-500 dark:text-gray-400 ml-1">{searchResult.email}</span>
          </div>
          <button
            className="mt-2 sm:mt-0 px-4 py-2 rounded-lg bg-blue-600 hover:bg-blue-700 text-white font-semibold"
            onClick={() => handlePromote(searchResult.id)}
            disabled={promoting}
          >
            {promoting ? 'Promoting...' : 'Make Admin'}
          </button>
        </div>
      )}
      {promoteMsg && <div className="text-green-600 dark:text-green-400 font-semibold mt-2">{promoteMsg}</div>}
    </div>
  );
}

export default AdminDashboard;
