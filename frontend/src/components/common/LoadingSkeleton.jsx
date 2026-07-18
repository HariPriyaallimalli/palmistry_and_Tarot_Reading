import React from 'react';

export const LoadingSkeleton = ({ type = 'card', count = 1, className = '' }) => {
  const renderSkeleton = (index) => {
    switch (type) {
      case 'card':
        return (
          <div key={index} className={`glass-panel p-6 rounded-xl animate-pulse ${className}`}>
            <div className="h-4 bg-purple-900/30 rounded w-1/3 mb-4"></div>
            <div className="h-8 bg-purple-900/30 rounded w-1/2 mb-4"></div>
            <div className="h-4 bg-purple-900/30 rounded w-1/4"></div>
          </div>
        );
      case 'table-row':
        return (
          <div key={index} className={`flex space-x-4 animate-pulse p-4 border-b border-purple-900/20 ${className}`}>
            <div className="h-4 bg-purple-900/30 rounded w-1/4"></div>
            <div className="h-4 bg-purple-900/30 rounded w-1/4"></div>
            <div className="h-4 bg-purple-900/30 rounded w-1/4"></div>
            <div className="h-4 bg-purple-900/30 rounded w-1/4"></div>
          </div>
        );
      case 'text':
      default:
        return (
          <div key={index} className={`h-4 bg-purple-900/30 rounded w-full animate-pulse mb-2 ${className}`}></div>
        );
    }
  };

  return (
    <>
      {Array.from({ length: count }).map((_, i) => renderSkeleton(i))}
    </>
  );
};
