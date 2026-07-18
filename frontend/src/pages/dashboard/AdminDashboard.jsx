import React, { useState, useEffect } from 'react';
import api from '../../utils/api';
import { motion } from 'framer-motion';
import { 
  Users, Activity, Sparkles, UserX, UserCheck, 
  ShieldAlert, Settings, RefreshCw 
} from 'lucide-react';

export const AdminDashboard = () => {
  const [users, setUsers] = useState([]);
  const [metrics, setMetrics] = useState(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const fetchData = async () => {
    try {
      const [usersRes, metricsRes] = await Promise.all([
        api.get('/admin/users'),
        api.get('/admin/metrics')
      ]);
      setUsers(usersRes.data);
      setMetrics(metricsRes.data);
    } catch (err) {
      console.error("Error loading admin datasets:", err);
    }
    setLoading(false);
    setRefreshing(false);
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleToggleStatus = async (userId, currentStatus) => {
    try {
      const newStatus = !currentStatus;
      await api.patch(`/admin/users/${userId}/status?active=${newStatus}`);
      
      // Update local state list
      setUsers(users.map(u => u.id === userId ? { ...u, is_active: newStatus } : u));
    } catch (err) {
      console.error("Failed to alter user status:", err);
    }
  };

  const triggerRefresh = () => {
    setRefreshing(true);
    fetchData();
  };

  if (loading) {
    return (
      <div className="min-h-[calc(screen-80px)] flex items-center justify-center">
        <div className="w-12 h-12 border-4 border-cosmic-purple border-t-cosmic-gold rounded-full animate-spin"></div>
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto px-6 py-12 flex flex-col gap-8">
      {/* Header bar */}
      <div className="flex items-center justify-between border-b border-cosmic-purple/30 pb-6">
        <div>
          <h1 className="text-3xl font-black mb-1">Administrative Console</h1>
          <p className="text-cosmic-dust text-sm">Monitor platform health, throughput metrics, and handle user credentials.</p>
        </div>
        <button 
          onClick={triggerRefresh}
          className="flex items-center gap-1.5 bg-cosmic-purple/30 hover:bg-cosmic-purple/40 border border-cosmic-purple/20 px-4 py-2 rounded-xl transition-all duration-200"
        >
          <RefreshCw className={`w-4 h-4 ${refreshing ? 'animate-spin' : ''}`} />
          <span>Reload</span>
        </button>
      </div>

      {/* Metrics overview widgets */}
      {metrics && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="glass-card p-6 flex items-center gap-4">
            <div className="p-3 bg-cosmic-purple/30 rounded-xl">
              <Users className="w-8 h-8 text-cosmic-gold" />
            </div>
            <div>
              <span className="text-xs text-cosmic-dust block uppercase font-bold">Total Users</span>
              <span className="text-2xl font-black text-white">{metrics.total_users}</span>
            </div>
          </div>

          <div className="glass-card p-6 flex items-center gap-4">
            <div className="p-3 bg-emerald-950/40 rounded-xl">
              <UserCheck className="w-8 h-8 text-emerald-400" />
            </div>
            <div>
              <span className="text-xs text-cosmic-dust block uppercase font-bold">Active Users</span>
              <span className="text-2xl font-black text-white">{metrics.active_users}</span>
            </div>
          </div>

          <div className="glass-card p-6 flex items-center gap-4">
            <div className="p-3 bg-red-950/40 rounded-xl">
              <UserX className="w-8 h-8 text-red-400" />
            </div>
            <div>
              <span className="text-xs text-cosmic-dust block uppercase font-bold">Blocked Users</span>
              <span className="text-2xl font-black text-white">{metrics.blocked_users}</span>
            </div>
          </div>

          <div className="glass-card p-6 flex items-center gap-4">
            <div className="p-3 bg-cosmic-violet/20 rounded-xl">
              <Sparkles className="w-8 h-8 text-cosmic-gold" />
            </div>
            <div>
              <span className="text-xs text-cosmic-dust block uppercase font-bold">Palm Readings</span>
              <span className="text-2xl font-black text-white">{metrics.palm_readings}</span>
            </div>
          </div>
          
          <div className="glass-card p-6 flex items-center gap-4">
            <div className="p-3 bg-cosmic-violet/20 rounded-xl">
              <Sparkles className="w-8 h-8 text-cosmic-gold" />
            </div>
            <div>
              <span className="text-xs text-cosmic-dust block uppercase font-bold">Tarot Readings</span>
              <span className="text-2xl font-black text-white">{metrics.tarot_readings}</span>
            </div>
          </div>
          
          <div className="glass-card p-6 flex items-center gap-4">
            <div className="p-3 bg-cosmic-violet/20 rounded-xl">
              <Sparkles className="w-8 h-8 text-cosmic-gold" />
            </div>
            <div>
              <span className="text-xs text-cosmic-dust block uppercase font-bold">Combined Readings</span>
              <span className="text-2xl font-black text-white">{metrics.combined_readings}</span>
            </div>
          </div>

          <div className="glass-card p-6 flex items-center gap-4">
            <div className="p-3 bg-blue-900/30 rounded-xl">
              <Activity className="w-8 h-8 text-blue-400" />
            </div>
            <div>
              <span className="text-xs text-cosmic-dust block uppercase font-bold">Reports Generated</span>
              <span className="text-2xl font-black text-white">{metrics.reports_generated}</span>
            </div>
          </div>

          <div className="glass-card p-6 flex items-center gap-4">
            <div className="p-3 bg-purple-900/30 rounded-xl">
              <Users className="w-8 h-8 text-purple-400" />
            </div>
            <div>
              <span className="text-xs text-cosmic-dust block uppercase font-bold">Today's Users</span>
              <span className="text-2xl font-black text-white">{metrics.todays_users}</span>
            </div>
          </div>

          <div className="glass-card p-6 flex items-center gap-4">
            <div className="p-3 bg-fuchsia-900/30 rounded-xl">
              <Users className="w-8 h-8 text-fuchsia-400" />
            </div>
            <div>
              <span className="text-xs text-cosmic-dust block uppercase font-bold">Monthly Users</span>
              <span className="text-2xl font-black text-white">{metrics.monthly_users}</span>
            </div>
          </div>
        </div>
      )}

      {/* Users management table */}
      <div className="glass-card p-6">
        <h3 className="text-xl font-bold mb-6 flex items-center gap-2">
          <Users className="w-5 h-5 text-cosmic-gold" />
          <span>User Registry</span>
        </h3>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm text-cosmic-dust">
            <thead>
              <tr className="border-b border-cosmic-purple/30 pb-3 text-cosmic-gold uppercase tracking-wider text-xs font-bold">
                <th className="py-3 px-4">User ID</th>
                <th className="py-3 px-4">Email</th>
                <th className="py-3 px-4">Role</th>
                <th className="py-3 px-4">Created Date</th>
                <th className="py-3 px-4">Status</th>
                <th className="py-3 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {users.map((u) => (
                <tr key={u.id} className="border-b border-cosmic-purple/20 hover:bg-cosmic-purple/5 transition-colors">
                  <td className="py-4 px-4 font-mono text-xs">{u.id}</td>
                  <td className="py-4 px-4 text-white font-medium">{u.email}</td>
                  <td className="py-4 px-4">
                    <span className={`px-2 py-0.5 rounded text-xs ${(u.role === 'ADMIN') ? 'bg-cosmic-gold/20 text-cosmic-gold border border-cosmic-gold/30' : 'bg-cosmic-purple/30 border border-cosmic-purple/20'}`}>
                      {u.role}
                    </span>
                  </td>
                  <td className="py-4 px-4">{new Date(u.created_at).toLocaleDateString()}</td>
                  <td className="py-4 px-4">
                    <span className={`px-2 py-0.5 rounded text-xs ${u.is_active ? 'bg-emerald-950/30 text-emerald-400 border border-emerald-900/30' : 'bg-red-950/30 text-red-400 border border-red-900/30'}`}>
                      {u.is_active ? "Active" : "Suspended"}
                    </span>
                  </td>
                  <td className="py-4 px-4 text-right">
                    {(u.role !== 'ADMIN') && (
                      <button
                        onClick={() => handleToggleStatus(u.id, u.is_active)}
                        className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${u.is_active ? 'bg-red-950/40 text-red-400 hover:bg-red-900/40 border border-red-900/30' : 'bg-emerald-950/40 text-emerald-400 hover:bg-emerald-900/40 border border-emerald-900/30'}`}
                      >
                        {u.is_active ? "Suspend" : "Activate"}
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
