import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { DataTable } from '../../components/common/DataTable';
import { Eye, Hand, Layers, Trash2 } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import api from '../../utils/api';

export const ReadingHistory = () => {
  const navigate = useNavigate();
  const [activeSection, setActiveSection] = useState('Palmistry');
  const [searchQuery, setSearchQuery] = useState('');
  const [readings, setReadings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [downloadingId, setDownloadingId] = useState(null);

  useEffect(() => {
    fetchHistory();
  }, []);

  const fetchHistory = async () => {
    try {
      setLoading(true);
      const res = await api.get('/readings/history');
      setReadings(res.data);
    } catch (err) {
      console.error("Failed to fetch history:", err);
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this reading?')) return;
    try {
      await api.delete(`/readings/${id}`);
      setReadings(readings.filter(r => r.id !== id));
    } catch (err) {
      console.error("Failed to delete reading:", err);
    }
  };

  const handleDownloadPdf = async (id) => {
    setDownloadingId(id);
    try {
      const response = await api.get(`/readings/${id}/pdf?lang=en`, {
        responseType: 'blob'
      });
      const url = window.URL.createObjectURL(new Blob([response.data], { type: 'application/pdf' }));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', `reading_report_${id}.pdf`);
      document.body.appendChild(link);
      link.click();
      link.parentNode.removeChild(link);
      window.URL.revokeObjectURL(url);
    } catch (err) {
      console.error("Failed to download PDF:", err);
      alert("Failed to download the reading report. Please make sure the session is complete.");
    } finally {
      setDownloadingId(null);
    }
  };

  const filteredReadings = readings.filter(r => {
    const matchesSection = r.reading_type === activeSection;
    const searchLower = searchQuery.toLowerCase();
    const dateStr = new Date(r.created_at).toLocaleDateString().toLowerCase();
    const typeStr = r.reading_type.toLowerCase();
    return matchesSection && (typeStr.includes(searchLower) || dateStr.includes(searchLower));
  });

  const columns = [
    {
      header: 'Type',
      render: (row) => (
        <div className="flex items-center space-x-2">
          {row.reading_type === 'Palmistry' ? <Hand className="w-4 h-4 text-purple-400" /> : row.reading_type === 'Tarot' ? <Layers className="w-4 h-4 text-emerald-400" /> : <Eye className="w-4 h-4 text-gold-400" />}
          <span>{row.reading_type}</span>
        </div>
      )
    },
    { 
      header: 'Date', 
      render: (row) => new Date(row.created_at).toLocaleDateString()
    },
    { 
      header: 'Summary', 
      render: (row) => (
        <span className="truncate max-w-[200px] inline-block">
          {row.reading_type === 'Palmistry' ? 'Palm analysis insights' : row.reading_type === 'Tarot' ? 'Tarot card spread' : 'Synthesized spiritual guidance'}
        </span>
      )
    },
    {
      header: 'Status',
      render: (row) => (
        <span className="px-2 py-1 rounded-full text-xs font-medium bg-emerald-900/30 text-emerald-400 border border-emerald-500/20">
          Completed
        </span>
      )
    },
    {
      header: 'Action',
      render: (row) => (
        <div className="flex space-x-3">
          <button 
            onClick={() => navigate(`/readings/${row.id}`)}
            className="text-purple-400 hover:text-purple-300 transition-colors text-sm font-medium"
          >
            View
          </button>
          {row.reading_type === 'Synthesized' && (
            <button 
              onClick={() => handleDownloadPdf(row.id)}
              disabled={downloadingId === row.id}
              className="text-emerald-400 hover:text-emerald-300 transition-colors text-sm font-medium disabled:opacity-50"
            >
              {downloadingId === row.id ? 'Downloading...' : 'Download PDF'}
            </button>
          )}
          <button 
            onClick={() => handleDelete(row.id)}
            className="text-rose-400 hover:text-rose-300 transition-colors"
            title="Delete"
          >
            <Trash2 className="w-4 h-4" />
          </button>
        </div>
      )
    }
  ];

  if (loading) return <div className="text-gray-400">Loading history...</div>;

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="space-y-6"
    >
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="text-3xl font-bold text-gray-100">Reading History</h1>
          <p className="text-gray-400">Review, search, and download your past consultations.</p>
        </div>
        
        <input 
          type="text"
          placeholder="Search by date..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="glass-input w-full md:w-64"
        />
      </div>

      <div className="flex space-x-2 border-b border-purple-900/30 pb-2">
        {['Palmistry', 'Tarot', 'Synthesized'].map((section) => (
          <button
            key={section}
            onClick={() => setActiveSection(section)}
            className={`px-6 py-2 rounded-t-lg font-medium transition-all ${
              activeSection === section 
                ? 'bg-purple-900/40 text-purple-200 border-b-2 border-purple-500' 
                : 'text-gray-400 hover:text-gray-200 hover:bg-purple-900/20'
            }`}
          >
            {section === 'Synthesized' ? 'Combined Consultation' : `${section} History`}
          </button>
        ))}
      </div>

      <div className="glass-panel rounded-xl rounded-tl-none border border-purple-900/30 overflow-hidden">
        {filteredReadings.length > 0 ? (
          <DataTable columns={columns} data={filteredReadings} />
        ) : (
          <div className="p-8 text-center text-gray-400">
            {searchQuery ? "No readings match your search." : `No ${activeSection} history found.`}
          </div>
        )}
      </div>
    </motion.div>
  );
};
