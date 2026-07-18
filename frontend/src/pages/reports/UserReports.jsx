import React from 'react';
import { motion } from 'framer-motion';
import { ChartWrapper } from '../../components/common/ChartWrapper';
import { Radar, RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, ResponsiveContainer } from 'recharts';
import { Download, Loader2, FileText, Sparkles } from 'lucide-react';
import { useState, useEffect } from 'react';
import api from '../../utils/api';

export const UserReports = () => {
  const [readings, setReadings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [downloading, setDownloading] = useState(false);
  const [downloadError, setDownloadError] = useState('');

  useEffect(() => {
    const fetchHistory = async () => {
      try {
        const res = await api.get('/readings/history');
        setReadings(res.data);
      } catch (err) {
        console.error('Failed to load readings for report:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchHistory();
  }, []);

  // Build radar chart data from real reading scores
  const buildChartData = () => {
    if (readings.length === 0) {
      return [
        { subject: 'Career', A: 70, fullMark: 100 },
        { subject: 'Love', A: 65, fullMark: 100 },
        { subject: 'Health', A: 75, fullMark: 100 },
        { subject: 'Wealth', A: 60, fullMark: 100 },
        { subject: 'Spirituality', A: 80, fullMark: 100 },
      ];
    }

    let palm = 0, tarot = 0, personality = 0, context = 0, consistency = 0;
    let count = 0;

    readings.forEach(r => {
      const scoring = r.generated_insights?.scoring;
      if (scoring) {
        palm += (scoring.palm_confidence || 0.75) * 100;
        tarot += (scoring.tarot_relevance || 0.75) * 100;
        personality += (scoring.personality_alignment || 0.75) * 100;
        context += (scoring.context_relevance || 0.75) * 100;
        consistency += (scoring.consistency || 0.75) * 100;
        count++;
      }
    });

    if (count === 0) {
      return [
        { subject: 'Career', A: 70, fullMark: 100 },
        { subject: 'Love', A: 65, fullMark: 100 },
        { subject: 'Health', A: 75, fullMark: 100 },
        { subject: 'Wealth', A: 60, fullMark: 100 },
        { subject: 'Spirituality', A: 80, fullMark: 100 },
      ];
    }

    return [
      { subject: 'Palm Clarity', A: Math.round(palm / count), fullMark: 100 },
      { subject: 'Tarot Alignment', A: Math.round(tarot / count), fullMark: 100 },
      { subject: 'Personality', A: Math.round(personality / count), fullMark: 100 },
      { subject: 'Life Context', A: Math.round(context / count), fullMark: 100 },
      { subject: 'Consistency', A: Math.round(consistency / count), fullMark: 100 },
    ];
  };

  const handleDownload = async () => {
    setDownloading(true);
    setDownloadError('');
    try {
      const response = await api.get('/users/reports/download', {
        responseType: 'blob',
      });

      const url = window.URL.createObjectURL(new Blob([response.data], { type: 'application/pdf' }));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', 'spiritual_report.pdf');
      document.body.appendChild(link);
      link.click();
      link.parentNode.removeChild(link);
      window.URL.revokeObjectURL(url);
    } catch (err) {
      console.error('Download failed', err);
      setDownloadError('Failed to generate PDF. Please try again.');
    } finally {
      setDownloading(false);
    }
  };

  const chartData = buildChartData();

  const palmCount = readings.filter(r => r.reading_type === 'Palmistry').length;
  const tarotCount = readings.filter(r => r.reading_type === 'Tarot').length;
  const combinedCount = readings.filter(r => r.reading_type === 'Synthesized').length;

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="space-y-6"
    >
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-gray-100">Spiritual Reports</h1>
          <p className="text-gray-400">Aggregated insights from your readings over time.</p>
        </div>
        <button
          onClick={handleDownload}
          disabled={downloading}
          className="flex items-center space-x-2 px-4 py-2 bg-purple-900/40 text-purple-200 rounded-lg border border-purple-500/30 hover:bg-purple-800/40 transition-colors disabled:opacity-60"
        >
          {downloading ? (
            <Loader2 className="w-4 h-4 animate-spin" />
          ) : (
            <Download className="w-4 h-4" />
          )}
          <span>{downloading ? 'Generating...' : 'Export PDF'}</span>
        </button>
      </div>

      {downloadError && (
        <div className="p-3 rounded-lg bg-rose-900/30 border border-rose-500/30 text-rose-400 text-sm">
          {downloadError}
        </div>
      )}

      {/* Stats Summary */}
      <div className="grid grid-cols-3 gap-4">
        {[
          { label: 'Palm Readings', count: palmCount, color: 'purple' },
          { label: 'Tarot Readings', count: tarotCount, color: 'emerald' },
          { label: 'Combined Readings', count: combinedCount, color: 'amber' },
        ].map(({ label, count, color }) => (
          <div key={label} className={`glass-panel p-4 rounded-xl border border-${color}-900/30 text-center`}>
            <p className="text-2xl font-bold text-gray-100">{count}</p>
            <p className="text-sm text-gray-400 mt-1">{label}</p>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <ChartWrapper title="Aura & Energy Balance">
          {loading ? (
            <div className="flex items-center justify-center h-full text-gray-500">
              <Loader2 className="w-6 h-6 animate-spin mr-2" /> Loading chart data...
            </div>
          ) : (
            <RadarChart cx="50%" cy="50%" outerRadius="80%" data={chartData}>
              <PolarGrid stroke="#4c1d95" />
              <PolarAngleAxis dataKey="subject" tick={{ fill: '#9ca3af', fontSize: 11 }} />
              <PolarRadiusAxis angle={30} domain={[0, 100]} tick={false} axisLine={false} />
              <Radar name="User" dataKey="A" stroke="#a78bfa" fill="#8b5cf6" fillOpacity={0.4} />
            </RadarChart>
          )}
        </ChartWrapper>

        <div className="glass-panel p-6 rounded-xl border border-purple-900/30 flex flex-col justify-center">
          <h3 className="text-xl font-bold text-gray-200 mb-4 flex items-center gap-2">
            <Sparkles className="w-5 h-5 text-amber-400" />
            Insights Summary
          </h3>
          {readings.length === 0 ? (
            <div className="text-center text-gray-500 py-8">
              <FileText className="w-10 h-10 mx-auto mb-3 opacity-40" />
              <p>Complete a reading to generate your personalized insights summary.</p>
            </div>
          ) : (
            <ul className="space-y-4 text-gray-400">
              <li className="flex items-start">
                <span className="w-2 h-2 rounded-full bg-purple-500 mt-2 mr-3 flex-shrink-0"></span>
                <p>You have completed <strong className="text-gray-200">{readings.length} reading{readings.length !== 1 ? 's' : ''}</strong> in total — {palmCount} palm, {tarotCount} tarot, and {combinedCount} combined sessions.</p>
              </li>
              {combinedCount > 0 && (
                <li className="flex items-start">
                  <span className="w-2 h-2 rounded-full bg-emerald-500 mt-2 mr-3 flex-shrink-0"></span>
                  <p>Your combined readings show a strong alignment between your palmistry indicators and tarot card draws, suggesting clear and consistent inner guidance.</p>
                </li>
              )}
              <li className="flex items-start">
                <span className="w-2 h-2 rounded-full bg-amber-500 mt-2 mr-3 flex-shrink-0"></span>
                <p>Download your PDF report above for a full printable summary of all your reading sessions and spiritual journey progress.</p>
              </li>
            </ul>
          )}
        </div>
      </div>
    </motion.div>
  );
};
