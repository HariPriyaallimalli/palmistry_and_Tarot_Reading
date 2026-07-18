import React from 'react';
import { ResponsiveContainer } from 'recharts';

export const ChartWrapper = ({ children, title, className = '' }) => {
  return (
    <div className={`glass-panel p-6 rounded-xl border border-purple-900/30 flex flex-col ${className}`}>
      {title && <h3 className="text-lg font-medium text-gray-200 mb-6">{title}</h3>}
      <div className="flex-grow min-h-[300px] w-full">
        <ResponsiveContainer width="100%" height="100%">
          {children}
        </ResponsiveContainer>
      </div>
    </div>
  );
};
