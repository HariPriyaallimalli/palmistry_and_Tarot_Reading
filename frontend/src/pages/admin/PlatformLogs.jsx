import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { AlertTriangle, CheckCircle, Info, Shield, Search, RefreshCw, Loader2 } from 'lucide-react';
import api from '../../utils/api';

export const PlatformLogs = () => {
  const [logs, setLogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [filter, setFilter] = useState('all');
  const [refreshing, setRefreshing] = useState(false);

  const fetchLogs = async () => {
    try {
      const res = await api.get('/admin/activity-logs?limit=200');
      setLogs(res.data);
    } catch (err) {
      console.error('Failed to load activity logs:', err);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    fetchLogs();
  }, []);

  const handleRefresh = () => {
    setRefreshing(true);
    fetchLogs();
  };

  const getActionCategory = (action) => {
    if (!action) return 'INFO';
    const a = action.toLowerCase();
    if (a.includes('delete') || a.includes('error') || a.includes('block')) return 'WARNING';
    if (a.includes('admin') || a.includes('reset') || a.includes('password')) return 'SECURITY';
    if (a.includes('create') || a.includes('generate') || a.includes('report')) return 'SUCCESS';
    return 'INFO';
  };

  const getCategoryStyle = (cat) => {
    switch (cat) {
      case 'WARNING': return 'text-amber-400 bg-amber-900/20 border-amber-500/20';
      case 'SECURITY': return 'text-rose-400 bg-rose-900/20 border-rose-500/20';
      case 'SUCCESS': return 'text-emerald-400 bg-emerald-900/20 border-emerald-500/20';
      default: return 'text-blue-400 bg-blue-900/20 border-blue-500/20';
    }
  };

  const getCategoryIcon = (cat) => {
    switch (cat) {
      case 'WARNING': return <AlertTriangle className="w-4 h-4" />;
      case 'SECURITY': return <Shield className="w-4 h-4" />;
      case 'SUCCESS': return <CheckCircle className="w-4 h-4" />;
      default: return <Info className="w-4 h-4" />;
    }
  };

  const filteredLogs = logs.filter(log => {
    const cat = getActionCategory(log.action);
    const matchesFilter = filter === 'all' || cat.toLowerCase() === filter.toLowerCase();
    const matchesSearch = !searchTerm ||
      log.details?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      log.action?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      log.actor_email?.toLowerCase().includes(searchTerm.toLowerCase());
    return matchesFilter && matchesSearch;
  });

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="space-y-6"
    >
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-gray-100">Activity Logs</h1>
          <p className="text-gray-400">Real-time platform activity and administrative actions.</p>
        </div>
        <button
          onClick={handleRefresh}
          disabled={refreshing}
          className="flex items-center gap-1.5 bg-purple-900/30 hover:bg-purple-900/50 border border-purple-900/30 px-4 py-2 rounded-lg text-gray-300 transition-colors text-sm"
        >
          <RefreshCw className={`w-4 h-4 ${refreshing ? 'animate-spin' : ''}`} />
          Refresh
        </button>
      </div>

      <div className="glass-panel p-4 rounded-xl border border-purple-900/30 flex flex-col md:flex-row justify-between items-center gap-4">
        <div className="relative w-full md:w-96">
          <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
            <Search className="h-4 w-4 text-gray-500" />
          </div>
          <input
            type="text"
            value={searchTerm}
            onChange={e => setSearchTerm(e.target.value)}
            className="block w-full pl-9 pr-3 py-2 border border-purple-900/30 rounded-lg bg-black/40 text-gray-100 text-sm focus:outline-none focus:ring-2 focus:ring-purple-500"
            placeholder="Search logs..."
          />
        </div>

        <div className="flex space-x-2">
          {['all', 'info', 'success', 'warning', 'security'].map(f => (
            <button
              key={f}
              onClick={() => setFilter(f)}
              className={`px-3 py-1.5 rounded text-xs font-medium uppercase transition-colors border ${
                filter === f
                  ? 'bg-purple-600/50 text-white border-purple-500'
                  : 'bg-black/40 text-gray-400 border-purple-900/30 hover:bg-purple-900/40'
              }`}
            >
              {f}
            </button>
          ))}
        </div>
      </div>

      <div className="glass-panel rounded-xl border border-purple-900/30 overflow-hidden">
        {loading ? (
          <div className="p-8 text-center text-gray-400">
            <Loader2 className="w-6 h-6 animate-spin mx-auto mb-2" />
            Loading activity logs...
          </div>
        ) : filteredLogs.length === 0 ? (
          <div className="p-8 text-center text-gray-500">
            <Info className="w-10 h-10 mx-auto mb-3 opacity-40" />
            <p>No activity logs found{searchTerm ? ' matching your search' : ''}.</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm font-mono">
              <thead className="bg-purple-900/20 text-gray-500 text-xs uppercase tracking-wider border-b border-purple-900/30">
                <tr>
                  <th className="px-4 py-3">Level</th>
                  <th className="px-4 py-3">Timestamp</th>
                  <th className="px-4 py-3">Actor</th>
                  <th className="px-4 py-3">Action</th>
                  <th className="px-4 py-3">Details</th>
                </tr>
              </thead>
              <tbody>
                {filteredLogs.map(log => {
                  const cat = getActionCategory(log.action);
                  return (
                    <tr key={log.id} className="border-b border-purple-900/10 hover:bg-purple-900/5 transition-colors">
                      <td className="px-4 py-3">
                        <span className={`inline-flex items-center gap-1.5 px-2 py-1 rounded-md border text-xs w-fit ${getCategoryStyle(cat)}`}>
                          {getCategoryIcon(cat)}
                          <span>{cat}</span>
                        </span>
                      </td>
                      <td className="px-4 py-3 text-gray-500 text-xs">
                        {log.created_at ? new Date(log.created_at).toLocaleString() : '—'}
                      </td>
                      <td className="px-4 py-3 text-purple-400 text-xs">
                        {log.actor_email || 'System'}
                      </td>
                      <td className="px-4 py-3 text-gray-300 text-xs">{log.action}</td>
                      <td className="px-4 py-3 text-gray-400 text-xs max-w-xs truncate" title={log.details}>
                        {log.details || '—'}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </motion.div>
  );
};
