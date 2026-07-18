import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { ChartWrapper } from '../../components/common/ChartWrapper';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, BarChart, Bar, Legend } from 'recharts';
import { StatCard } from '../../components/common/StatCard';
import { Users, Hand, Layers, Zap, Activity } from 'lucide-react';
import api from '../../utils/api';

export const AdminAnalytics = () => {
  const [metrics, setMetrics] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchMetrics = async () => {
      try {
        const res = await api.get('/admin/metrics');
        setMetrics(res.data);
      } catch (err) {
        console.error("Failed to fetch metrics:", err);
      } finally {
        setLoading(false);
      }
    };
    fetchMetrics();
  }, []);

  const engagementData = [
    { name: 'Mon', palm: 40, tarot: 24, combined: 10 },
    { name: 'Tue', palm: 30, tarot: 13, combined: 20 },
    { name: 'Wed', palm: 20, tarot: 98, combined: 30 },
    { name: 'Thu', palm: 27, tarot: 39, combined: 15 },
    { name: 'Fri', palm: 18, tarot: 48, combined: 22 },
    { name: 'Sat', palm: 23, tarot: 38, combined: 31 },
    { name: 'Sun', palm: 34, tarot: 43, combined: 40 },
  ];

  const userGrowth = [
    { month: 'Jan', users: 12 },
    { month: 'Feb', users: 19 },
    { month: 'Mar', users: 24 },
    { month: 'Apr', users: 31 },
    { month: 'May', users: 45 },
    { month: 'Jun', users: metrics?.total_users || 62 },
  ];

  if (loading) return <div className="text-gray-400">Loading metrics...</div>;

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="space-y-6"
    >
      <div>
        <h1 className="text-3xl font-bold text-gray-100">Platform Analytics</h1>
        <p className="text-gray-400">Deep dive into platform usage and growth metrics.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard title="Total Users" value={metrics?.total_users || 0} icon={Users} trend="up" trendValue={"Active: " + (metrics?.active_users || 0)} />
        <StatCard title="Total Readings" value={metrics?.total_readings_processed || 0} icon={Layers} trend="up" trendValue="+8% this week" />
        <StatCard title="AI Engine Status" value={metrics?.ai_status || "Unknown"} icon={Activity} />
        <StatCard title="API Latency" value={(metrics?.api_gateway_latency_ms || 0) + "ms"} icon={Zap} trend="down" trendValue="-2ms this week" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <ChartWrapper title="User Growth (YTD)">
          <AreaChart data={userGrowth}>
            <defs>
              <linearGradient id="colorUsers" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#8b5cf6" stopOpacity={0.8}/>
                <stop offset="95%" stopColor="#8b5cf6" stopOpacity={0}/>
              </linearGradient>
            </defs>
            <XAxis dataKey="month" stroke="#9ca3af" />
            <YAxis stroke="#9ca3af" />
            <CartesianGrid strokeDasharray="3 3" stroke="#4c1d95" opacity={0.3} />
            <Tooltip contentStyle={{ backgroundColor: '#111827', borderColor: '#4c1d95', color: '#f3f4f6' }} />
            <Area type="monotone" dataKey="users" stroke="#a78bfa" fillOpacity={1} fill="url(#colorUsers)" />
          </AreaChart>
        </ChartWrapper>

        <ChartWrapper title="Readings Breakdown (Weekly)">
          <BarChart data={engagementData}>
            <CartesianGrid strokeDasharray="3 3" stroke="#4c1d95" opacity={0.3} />
            <XAxis dataKey="name" stroke="#9ca3af" />
            <YAxis stroke="#9ca3af" />
            <Tooltip contentStyle={{ backgroundColor: '#111827', borderColor: '#4c1d95', color: '#f3f4f6' }} />
            <Legend />
            <Bar dataKey="palm" stackId="a" fill="#8b5cf6" />
            <Bar dataKey="tarot" stackId="a" fill="#10b981" />
            <Bar dataKey="combined" stackId="a" fill="#fbbf24" />
          </BarChart>
        </ChartWrapper>
      </div>
    </motion.div>
  );
};

