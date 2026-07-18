import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { FileText, Hand, Layers, Sparkles, Search, Eye, Loader2 } from 'lucide-react';
import api from '../../utils/api';

export const AdminReadings = () => {
  const [readings, setReadings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [typeFilter, setTypeFilter] = useState('all');
  const [selectedReading, setSelectedReading] = useState(null);

  const fetchReadings = async () => {
    try {
      setLoading(true);
      const res = await api.get('/admin/readings/');
      setReadings(res.data);
    } catch (err) {
      console.error('Failed to fetch readings:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchReadings();
  }, []);

  const getTypeIcon = (type) => {
    switch (type) {
      case 'Palmistry': return <Hand className="w-4 h-4 text-purple-400" />;
      case 'Tarot': return <Layers className="w-4 h-4 text-emerald-400" />;
      case 'Synthesized': return <Sparkles className="w-4 h-4 text-amber-400" />;
      default: return <FileText className="w-4 h-4 text-gray-400" />;
    }
  };

  const getTypeClass = (type) => {
    switch (type) {
      case 'Palmistry': return 'bg-purple-900/30 text-purple-400 border-purple-500/20';
      case 'Tarot': return 'bg-emerald-900/30 text-emerald-400 border-emerald-500/20';
      case 'Synthesized': return 'bg-amber-900/30 text-amber-400 border-amber-500/20';
      default: return 'bg-gray-900/30 text-gray-400 border-gray-500/20';
    }
  };

  const filtered = readings.filter(r => {
    const matchesSearch = !searchTerm ||
      r.user_email?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      r.id?.includes(searchTerm);
    const matchesType = typeFilter === 'all' || r.reading_type === typeFilter;
    return matchesSearch && matchesType;
  });

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="space-y-6"
    >
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-gray-100">Reading Management</h1>
          <p className="text-gray-400">Monitor all user reading sessions across the platform.</p>
        </div>
        <div className="text-sm text-gray-500 glass-panel px-4 py-2 rounded-lg border border-purple-900/30">
          {readings.length} total readings
        </div>
      </div>

      {/* Filters */}
      <div className="glass-panel p-4 rounded-xl border border-purple-900/30 flex flex-col md:flex-row gap-4">
        <div className="relative flex-1">
          <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
            <Search className="h-4 w-4 text-gray-500" />
          </div>
          <input
            type="text"
            value={searchTerm}
            onChange={e => setSearchTerm(e.target.value)}
            className="block w-full pl-9 pr-3 py-2 border border-purple-900/30 rounded-lg bg-black/40 text-gray-100 text-sm focus:outline-none focus:ring-2 focus:ring-purple-500"
            placeholder="Search by email or ID..."
          />
        </div>
        <div className="flex gap-2">
          {['all', 'Palmistry', 'Tarot', 'Synthesized'].map(t => (
            <button
              key={t}
              onClick={() => setTypeFilter(t)}
              className={`px-3 py-2 rounded-lg text-xs font-medium capitalize transition-all ${
                typeFilter === t
                  ? 'bg-purple-600 text-white shadow-lg shadow-purple-600/20'
                  : 'bg-purple-900/20 text-gray-400 hover:bg-purple-900/40 hover:text-gray-200'
              }`}
            >
              {t}
            </button>
          ))}
        </div>
      </div>

      {/* Table */}
      <div className="glass-panel rounded-xl border border-purple-900/30 overflow-hidden">
        {loading ? (
          <div className="p-8 text-center text-gray-400">
            <Loader2 className="w-6 h-6 animate-spin mx-auto mb-2" />
            Loading readings...
          </div>
        ) : filtered.length === 0 ? (
          <div className="p-8 text-center text-gray-500">No readings found.</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm text-gray-400">
              <thead className="bg-purple-900/20 text-xs text-gray-500 uppercase tracking-wider">
                <tr>
                  <th className="px-4 py-3">Type</th>
                  <th className="px-4 py-3">User</th>
                  <th className="px-4 py-3">Session ID</th>
                  <th className="px-4 py-3">Date</th>
                  <th className="px-4 py-3 text-right">Details</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map(r => (
                  <tr key={r.id} className="border-b border-purple-900/20 hover:bg-purple-900/10 transition-colors">
                    <td className="px-4 py-3">
                      <span className={`inline-flex items-center gap-1.5 px-2 py-1 rounded-full text-xs font-medium border ${getTypeClass(r.reading_type)}`}>
                        {getTypeIcon(r.reading_type)}
                        {r.reading_type}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-gray-200 font-medium">{r.user_email || '—'}</td>
                    <td className="px-4 py-3 font-mono text-xs text-gray-500">{r.id?.substring(0, 8)}...</td>
                    <td className="px-4 py-3">{new Date(r.created_at).toLocaleDateString()}</td>
                    <td className="px-4 py-3 text-right">
                      <button
                        onClick={() => setSelectedReading(r)}
                        className="text-purple-400 hover:text-purple-200 transition-colors flex items-center gap-1 ml-auto"
                      >
                        <Eye className="w-4 h-4" />
                        <span>View</span>
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Detail Modal */}
      {selectedReading && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <motion.div
            initial={{ scale: 0.95, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className="bg-gray-900 border border-purple-900/50 p-6 rounded-2xl shadow-2xl w-full max-w-2xl max-h-[80vh] overflow-y-auto"
          >
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-lg font-bold text-gray-100">Reading Detail</h2>
              <button onClick={() => setSelectedReading(null)} className="text-gray-400 hover:text-gray-200">✕</button>
            </div>
            <div className="space-y-3 text-sm">
              <div className="flex justify-between">
                <span className="text-gray-500">Session ID:</span>
                <span className="text-gray-300 font-mono">{selectedReading.id}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-500">User:</span>
                <span className="text-gray-300">{selectedReading.user_email}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-500">Type:</span>
                <span className="text-gray-300">{selectedReading.reading_type}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-500">Date:</span>
                <span className="text-gray-300">{new Date(selectedReading.created_at).toLocaleString()}</span>
              </div>
              {selectedReading.palm_data && (
                <div>
                  <p className="text-gray-500 mb-1">Palm Data:</p>
                  <pre className="bg-black/40 p-3 rounded-lg text-xs text-gray-400 overflow-x-auto">
                    {JSON.stringify(selectedReading.palm_data, null, 2)}
                  </pre>
                </div>
              )}
              {selectedReading.tarot_data && (
                <div>
                  <p className="text-gray-500 mb-1">Tarot Data:</p>
                  <pre className="bg-black/40 p-3 rounded-lg text-xs text-gray-400 overflow-x-auto">
                    {JSON.stringify(selectedReading.tarot_data, null, 2)}
                  </pre>
                </div>
              )}
            </div>
          </motion.div>
        </div>
      )}
    </motion.div>
  );
};
