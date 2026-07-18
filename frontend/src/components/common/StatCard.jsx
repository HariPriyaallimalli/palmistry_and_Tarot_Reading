import React from 'react';
import { motion } from 'framer-motion';
import { ArrowUpRight, ArrowDownRight } from 'lucide-react';

export const StatCard = ({ title, value, icon: Icon, trend, trendValue, className = '' }) => {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className={`glass-panel p-6 rounded-xl border border-purple-900/30 ${className}`}
    >
      <div className="flex justify-between items-start">
        <div>
          <p className="text-gray-400 text-sm font-medium">{title}</p>
          <h3 className="text-2xl font-bold text-gray-100 mt-2">{value}</h3>
        </div>
        {Icon && (
          <div className="p-3 bg-purple-900/20 rounded-lg">
            <Icon className="w-6 h-6 text-purple-400" />
          </div>
        )}
      </div>
      
      {(trend || trendValue) && (
        <div className="mt-4 flex items-center">
          {trend === 'up' ? (
            <ArrowUpRight className="w-4 h-4 text-emerald-400 mr-1" />
          ) : trend === 'down' ? (
            <ArrowDownRight className="w-4 h-4 text-rose-400 mr-1" />
          ) : null}
          <span className={`text-sm ${trend === 'up' ? 'text-emerald-400' : trend === 'down' ? 'text-rose-400' : 'text-gray-400'}`}>
            {trendValue}
          </span>
        </div>
      )}
    </motion.div>
  );
};
