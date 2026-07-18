import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { DataTable } from '../../components/common/DataTable';
import { UserX, UserCheck, Search, Filter, Trash2, Plus, X, KeyRound, Edit2, CheckCircle, AlertCircle } from 'lucide-react';
import api from '../../utils/api';

export const UserManagement = () => {
  const [searchTerm, setSearchTerm] = useState('');
  const [filterRole, setFilterRole] = useState('all');
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);

  // Add Admin Modal
  const [showAddAdmin, setShowAddAdmin] = useState(false);
  const [newAdminEmail, setNewAdminEmail] = useState('');
  const [newAdminPassword, setNewAdminPassword] = useState('');
  const [addAdminError, setAddAdminError] = useState('');
  const [addAdminLoading, setAddAdminLoading] = useState(false);

  // Reset Password Modal
  const [resetUser, setResetUser] = useState(null);
  const [newPassword, setNewPassword] = useState('');
  const [resetError, setResetError] = useState('');
  const [resetLoading, setResetLoading] = useState(false);
  const [resetSuccess, setResetSuccess] = useState(false);

  // Edit User Modal
  const [editUser, setEditUser] = useState(null);
  const [editEmail, setEditEmail] = useState('');
  const [editLoading, setEditLoading] = useState(false);
  const [editError, setEditError] = useState('');

  // Toast notification
  const [toast, setToast] = useState(null);

  const showToast = (message, type = 'success') => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 3000);
  };

  useEffect(() => {
    fetchUsers();
  }, []);

  const fetchUsers = async () => {
    try {
      setLoading(true);
      const res = await api.get('/admin/users');
      setUsers(res.data);
    } catch (err) {
      console.error('Failed to fetch users:', err);
    } finally {
      setLoading(false);
    }
  };

  const toggleStatus = async (id, currentStatus) => {
    try {
      await api.patch(`/admin/users/${id}/status?active=${!currentStatus}`);
      setUsers(users.map(u => u.id === id ? { ...u, is_active: !currentStatus } : u));
      showToast(`User ${!currentStatus ? 'activated' : 'blocked'} successfully.`);
    } catch (err) {
      showToast(err.response?.data?.detail || 'Failed to update status.', 'error');
    }
  };

  const handleAddAdmin = async (e) => {
    e.preventDefault();
    setAddAdminError('');
    setAddAdminLoading(true);
    try {
      await api.post('/admin/users/admin', { email: newAdminEmail, password: newAdminPassword });
      setShowAddAdmin(false);
      setNewAdminEmail('');
      setNewAdminPassword('');
      fetchUsers();
      showToast('Admin user created successfully.');
    } catch (err) {
      setAddAdminError(err.response?.data?.detail || 'Failed to create admin');
    } finally {
      setAddAdminLoading(false);
    }
  };

  const deleteUser = async (id) => {
    if (!window.confirm('Are you sure you want to permanently delete this user and all their data?')) return;
    try {
      await api.delete(`/admin/users/${id}`);
      setUsers(users.filter(u => u.id !== id));
      showToast('User deleted successfully.');
    } catch (err) {
      showToast(err.response?.data?.detail || 'Failed to delete user.', 'error');
    }
  };

  const openResetPassword = (user) => {
    setResetUser(user);
    setNewPassword('');
    setResetError('');
    setResetSuccess(false);
  };

  const handleResetPassword = async (e) => {
    e.preventDefault();
    setResetError('');
    setResetLoading(true);
    try {
      await api.post(`/admin/users/${resetUser.id}/reset-password`, { new_password: newPassword });
      setResetSuccess(true);
      setTimeout(() => {
        setResetUser(null);
        setResetSuccess(false);
      }, 1500);
    } catch (err) {
      setResetError(err.response?.data?.detail || 'Failed to reset password.');
    } finally {
      setResetLoading(false);
    }
  };

  const openEditUser = (user) => {
    setEditUser(user);
    setEditEmail(user.email);
    setEditError('');
  };

  const handleEditUser = async (e) => {
    e.preventDefault();
    setEditError('');
    setEditLoading(true);
    try {
      const res = await api.put(`/admin/users/${editUser.id}`, { email: editEmail });
      setUsers(users.map(u => u.id === editUser.id ? { ...u, email: res.data.email } : u));
      setEditUser(null);
      showToast('User updated successfully.');
    } catch (err) {
      setEditError(err.response?.data?.detail || 'Failed to update user.');
    } finally {
      setEditLoading(false);
    }
  };

  const filteredUsers = users.filter(user => {
    const matchesSearch = user.email.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesRole = filterRole === 'all' || user.role.toLowerCase() === filterRole;
    return matchesSearch && matchesRole;
  });

  const columns = [
    { header: 'Email', accessor: 'email' },
    {
      header: 'Role',
      render: (row) => (
        <span className={`px-2 py-1 rounded-full text-xs font-medium ${
          row.role === 'ADMIN' ? 'bg-amber-900/30 text-amber-400 border border-amber-500/20' : 'bg-purple-900/30 text-purple-400 border border-purple-500/20'
        }`}>
          {row.role}
        </span>
      )
    },
    {
      header: 'Status',
      render: (row) => (
        <span className={`px-2 py-1 rounded-full text-xs font-medium ${
          row.is_active ? 'bg-emerald-900/30 text-emerald-400 border border-emerald-500/20' : 'bg-rose-900/30 text-rose-400 border border-rose-500/20'
        }`}>
          {row.is_active ? 'Active' : 'Blocked'}
        </span>
      )
    },
    {
      header: 'Joined',
      render: (row) => new Date(row.created_at).toLocaleDateString()
    },
    {
      header: 'Actions',
      render: (row) => (
        <div className="flex space-x-2">
          {/* Edit */}
          <button
            onClick={() => openEditUser(row)}
            className="text-gray-400 hover:text-blue-400 transition-colors"
            title="Edit User"
          >
            <Edit2 className="w-4 h-4" />
          </button>
          {/* Reset Password */}
          <button
            onClick={() => openResetPassword(row)}
            className="text-gray-400 hover:text-amber-400 transition-colors"
            title="Reset Password"
          >
            <KeyRound className="w-4 h-4" />
          </button>
          {/* Block/Unblock */}
          {row.role !== 'ADMIN' && (
            <button
              onClick={() => toggleStatus(row.id, row.is_active)}
              className={`transition-colors ${row.is_active ? 'text-gray-400 hover:text-rose-400' : 'text-gray-400 hover:text-emerald-400'}`}
              title={row.is_active ? 'Block User' : 'Activate User'}
            >
              {row.is_active ? <UserX className="w-4 h-4" /> : <UserCheck className="w-4 h-4" />}
            </button>
          )}
          {/* Delete */}
          {row.role !== 'ADMIN' && (
            <button
              onClick={() => deleteUser(row.id)}
              className="text-gray-400 hover:text-rose-500 transition-colors"
              title="Delete User"
            >
              <Trash2 className="w-4 h-4" />
            </button>
          )}
        </div>
      )
    }
  ];

  if (loading) return <div className="text-gray-400">Loading users...</div>;

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="space-y-6"
    >
      {/* Toast */}
      {toast && (
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0 }}
          className={`fixed top-4 right-4 z-[100] flex items-center gap-2 px-4 py-3 rounded-xl shadow-xl text-sm font-medium ${
            toast.type === 'success' ? 'bg-emerald-900/80 text-emerald-300 border border-emerald-500/30' : 'bg-rose-900/80 text-rose-300 border border-rose-500/30'
          }`}
        >
          {toast.type === 'success' ? <CheckCircle className="w-4 h-4" /> : <AlertCircle className="w-4 h-4" />}
          {toast.message}
        </motion.div>
      )}

      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-gray-100">User Management</h1>
          <p className="text-gray-400">View and manage platform users and administrators.</p>
        </div>
        <button
          onClick={() => setShowAddAdmin(true)}
          className="flex items-center space-x-2 px-4 py-2 bg-purple-600 hover:bg-purple-700 text-white rounded-lg transition-colors shadow-lg shadow-purple-500/20"
        >
          <Plus className="w-5 h-5" />
          <span>Add Admin</span>
        </button>
      </div>

      <div className="glass-panel p-4 rounded-xl border border-purple-900/30 flex flex-col md:flex-row gap-4">
        <div className="relative flex-1">
          <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
            <Search className="h-5 w-5 text-gray-500" />
          </div>
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="block w-full pl-10 pr-3 py-2 border border-purple-900/30 rounded-lg bg-black/40 text-gray-100 focus:outline-none focus:ring-2 focus:ring-purple-500"
            placeholder="Search by email..."
          />
        </div>
        <div className="relative w-48">
          <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
            <Filter className="h-5 w-5 text-gray-500" />
          </div>
          <select
            value={filterRole}
            onChange={(e) => setFilterRole(e.target.value)}
            className="block w-full pl-10 pr-3 py-2 border border-purple-900/30 rounded-lg bg-black/40 text-gray-100 focus:outline-none focus:ring-2 focus:ring-purple-500 appearance-none"
          >
            <option value="all">All Roles</option>
            <option value="user">User</option>
            <option value="admin">Admin</option>
          </select>
        </div>
      </div>

      <div className="glass-panel rounded-xl border border-purple-900/30 overflow-hidden">
        {users.length > 0 ? (
          <DataTable columns={columns} data={filteredUsers} />
        ) : (
          <div className="p-8 text-center text-gray-400">No users found.</div>
        )}
      </div>

      {/* Add Admin Modal */}
      {showAddAdmin && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <motion.div initial={{ scale: 0.95, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} className="bg-gray-900 border border-purple-900/50 p-6 rounded-2xl shadow-2xl w-full max-w-md">
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-xl font-bold text-gray-100">Add New Administrator</h2>
              <button onClick={() => setShowAddAdmin(false)} className="text-gray-400 hover:text-gray-200"><X className="w-5 h-5" /></button>
            </div>
            {addAdminError && (
              <div className="mb-4 p-3 rounded bg-rose-900/30 text-rose-400 border border-rose-900/50 text-sm">{addAdminError}</div>
            )}
            <form onSubmit={handleAddAdmin} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-1">Email Address</label>
                <input type="email" required value={newAdminEmail} onChange={(e) => setNewAdminEmail(e.target.value)}
                  className="w-full px-4 py-2 rounded-lg bg-black/50 border border-purple-900/50 text-gray-100 focus:outline-none focus:border-purple-500"
                  placeholder="admin@example.com" />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-1">Password</label>
                <input type="password" required value={newAdminPassword} onChange={(e) => setNewAdminPassword(e.target.value)}
                  className="w-full px-4 py-2 rounded-lg bg-black/50 border border-purple-900/50 text-gray-100 focus:outline-none focus:border-purple-500"
                  placeholder="••••••••" />
              </div>
              <div className="pt-4 flex justify-end space-x-3">
                <button type="button" onClick={() => setShowAddAdmin(false)} className="px-4 py-2 text-gray-400 hover:text-gray-200">Cancel</button>
                <button type="submit" disabled={addAdminLoading} className="px-4 py-2 bg-purple-600 hover:bg-purple-700 text-white rounded-lg transition-colors disabled:opacity-60">
                  {addAdminLoading ? 'Creating...' : 'Create Admin'}
                </button>
              </div>
            </form>
          </motion.div>
        </div>
      )}

      {/* Reset Password Modal */}
      {resetUser && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <motion.div initial={{ scale: 0.95, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} className="bg-gray-900 border border-purple-900/50 p-6 rounded-2xl shadow-2xl w-full max-w-md">
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-xl font-bold text-gray-100">Reset Password</h2>
              <button onClick={() => setResetUser(null)} className="text-gray-400 hover:text-gray-200"><X className="w-5 h-5" /></button>
            </div>
            <p className="text-sm text-gray-400 mb-4">Setting a new password for: <strong className="text-gray-200">{resetUser.email}</strong></p>
            {resetError && <div className="mb-4 p-3 rounded bg-rose-900/30 text-rose-400 border border-rose-900/50 text-sm">{resetError}</div>}
            {resetSuccess && <div className="mb-4 p-3 rounded bg-emerald-900/30 text-emerald-400 border border-emerald-900/50 text-sm flex items-center gap-2"><CheckCircle className="w-4 h-4" /> Password reset successfully!</div>}
            <form onSubmit={handleResetPassword} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-1">New Password</label>
                <input type="password" required minLength={6} value={newPassword} onChange={(e) => setNewPassword(e.target.value)}
                  className="w-full px-4 py-2 rounded-lg bg-black/50 border border-purple-900/50 text-gray-100 focus:outline-none focus:border-amber-500"
                  placeholder="Minimum 6 characters" />
              </div>
              <div className="flex justify-end gap-3 pt-2">
                <button type="button" onClick={() => setResetUser(null)} className="px-4 py-2 text-gray-400 hover:text-gray-200">Cancel</button>
                <button type="submit" disabled={resetLoading} className="flex items-center gap-2 px-4 py-2 bg-amber-600 hover:bg-amber-700 text-white rounded-lg transition-colors disabled:opacity-60">
                  <KeyRound className="w-4 h-4" />
                  {resetLoading ? 'Resetting...' : 'Reset Password'}
                </button>
              </div>
            </form>
          </motion.div>
        </div>
      )}

      {/* Edit User Modal */}
      {editUser && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <motion.div initial={{ scale: 0.95, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} className="bg-gray-900 border border-purple-900/50 p-6 rounded-2xl shadow-2xl w-full max-w-md">
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-xl font-bold text-gray-100">Edit User</h2>
              <button onClick={() => setEditUser(null)} className="text-gray-400 hover:text-gray-200"><X className="w-5 h-5" /></button>
            </div>
            {editError && <div className="mb-4 p-3 rounded bg-rose-900/30 text-rose-400 border border-rose-900/50 text-sm">{editError}</div>}
            <form onSubmit={handleEditUser} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-1">Email Address</label>
                <input type="email" required value={editEmail} onChange={(e) => setEditEmail(e.target.value)}
                  className="w-full px-4 py-2 rounded-lg bg-black/50 border border-purple-900/50 text-gray-100 focus:outline-none focus:border-blue-500" />
              </div>
              <div className="flex justify-end gap-3 pt-2">
                <button type="button" onClick={() => setEditUser(null)} className="px-4 py-2 text-gray-400 hover:text-gray-200">Cancel</button>
                <button type="submit" disabled={editLoading} className="flex items-center gap-2 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg transition-colors disabled:opacity-60">
                  <Edit2 className="w-4 h-4" />
                  {editLoading ? 'Saving...' : 'Save Changes'}
                </button>
              </div>
            </form>
          </motion.div>
        </div>
      )}
    </motion.div>
  );
};
