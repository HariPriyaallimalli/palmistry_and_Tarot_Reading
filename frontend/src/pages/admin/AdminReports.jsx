import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { FileText, Download, Calendar } from 'lucide-react';
import { DataTable } from '../../components/common/DataTable';
import api from '../../utils/api';

export const AdminReports = () => {
  const [reports, setReports] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchReports = async () => {
    try {
      const res = await api.get('/admin/reports');
      setReports(res.data);
    } catch (err) {
      console.error("Failed to fetch reports", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchReports();
  }, []);

  const handleGenerate = async () => {
    try {
      await api.post('/admin/reports/generate');
      fetchReports();
    } catch (err) {
      console.error("Failed to generate report", err);
    }
  };

  const handleDownload = async (reportId) => {
    try {
      const response = await api.get(`/admin/reports/${reportId}/download`, {
        responseType: 'blob',
      });
      
      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', `admin_report_${reportId}.pdf`);
      document.body.appendChild(link);
      link.click();
      link.parentNode.removeChild(link);
    } catch (err) {
      console.error("Download failed", err);
    }
  };

  const columns = [
    {
      header: 'Report Name',
      render: (row) => (
        <div className="flex items-center space-x-3">
          <FileText className="w-5 h-5 text-purple-400" />
          <span className="font-medium text-gray-200">{row.name}</span>
        </div>
      )
    },
    {
      header: 'Type',
      render: (row) => (
        <span className="px-2 py-1 rounded-full text-xs font-medium bg-indigo-900/30 text-indigo-400 border border-indigo-500/20">
          {row.type}
        </span>
      )
    },
    { header: 'Generated Date', accessor: 'date' },
    { header: 'Size', accessor: 'size' },
    {
      header: 'Action',
      render: (row) => (
        <button onClick={() => handleDownload(row.id)} className="flex items-center text-gray-400 hover:text-white transition-colors">
          <Download className="w-4 h-4 mr-2" />
          <span className="text-sm">Download</span>
        </button>
      )
    }
  ];

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="space-y-6"
    >
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-gray-100">System Reports</h1>
          <p className="text-gray-400">Generate and download comprehensive system reports.</p>
        </div>
        <button onClick={handleGenerate} className="flex items-center space-x-2 px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-500 transition-colors shadow-lg shadow-purple-600/20">
          <Calendar className="w-4 h-4" />
          <span>Generate New Report</span>
        </button>
      </div>

      <div className="glass-panel rounded-xl border border-purple-900/30 overflow-hidden">
        {loading ? (
          <div className="p-8 text-center text-gray-400">Loading reports...</div>
        ) : (
          <DataTable columns={columns} data={reports} />
        )}
      </div>
    </motion.div>
  );
};
