import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Save, Server, Shield, Database } from 'lucide-react';

export const SystemSettings = () => {
  const [activeTab, setActiveTab] = useState('general');

  const tabs = [
    { id: 'general', label: 'General', icon: Server },
    { id: 'security', label: 'Security', icon: Shield },
    { id: 'database', label: 'Database', icon: Database },
  ];

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="max-w-4xl space-y-6"
    >
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-gray-100">System Settings</h1>
          <p className="text-gray-400">Configure global platform parameters and integrations.</p>
        </div>
        <button className="flex items-center space-x-2 px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-500 transition-colors shadow-lg shadow-purple-600/20">
          <Save className="w-4 h-4" />
          <span>Save Changes</span>
        </button>
      </div>

      <div className="flex space-x-4 border-b border-purple-900/30 mb-6">
        {tabs.map(tab => {
          const Icon = tab.icon;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`flex items-center space-x-2 px-4 py-3 border-b-2 transition-colors ${
                activeTab === tab.id
                  ? 'border-purple-500 text-purple-400'
                  : 'border-transparent text-gray-400 hover:text-gray-200'
              }`}
            >
              <Icon className="w-4 h-4" />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      <div className="glass-panel p-8 rounded-xl border border-purple-900/30">
        {activeTab === 'general' && (
          <div className="space-y-6">
            <h3 className="text-xl font-semibold text-gray-200 mb-4">API Configurations</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">OpenAI API Key</label>
                <input
                  type="password"
                  defaultValue="sk-........................"
                  className="block w-full px-3 py-2 border border-purple-900/30 rounded-lg bg-black/40 text-gray-100 focus:outline-none focus:ring-2 focus:ring-purple-500"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">OpenAI Model Name</label>
                <select className="block w-full px-3 py-2 border border-purple-900/30 rounded-lg bg-black/40 text-gray-100 focus:outline-none focus:ring-2 focus:ring-purple-500">
                  <option>gpt-4o</option>
                  <option>gpt-4-turbo</option>
                  <option>gpt-3.5-turbo</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">MediaPipe Confidence Threshold</label>
                <input
                  type="number"
                  step="0.1"
                  defaultValue="0.75"
                  className="block w-full px-3 py-2 border border-purple-900/30 rounded-lg bg-black/40 text-gray-100 focus:outline-none focus:ring-2 focus:ring-purple-500"
                />
              </div>
            </div>
          </div>
        )}

        {activeTab === 'security' && (
          <div className="space-y-6">
            <h3 className="text-xl font-semibold text-gray-200 mb-4">Authentication Settings</h3>
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-gray-300 font-medium">Require Email Verification</p>
                  <p className="text-sm text-gray-500">Users must verify their email before using AI features.</p>
                </div>
                <button className="w-12 h-6 rounded-full bg-purple-600 relative transition-colors">
                  <div className="absolute top-1 left-1 w-4 h-4 rounded-full bg-white transform translate-x-6"></div>
                </button>
              </div>
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-gray-300 font-medium">Session Timeout</p>
                  <p className="text-sm text-gray-500">Log users out after 24 hours of inactivity.</p>
                </div>
                <button className="w-12 h-6 rounded-full bg-gray-600 relative transition-colors">
                  <div className="absolute top-1 left-1 w-4 h-4 rounded-full bg-white"></div>
                </button>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'database' && (
          <div className="space-y-6 text-center py-12">
            <Database className="w-16 h-16 text-purple-900/50 mx-auto mb-4" />
            <h3 className="text-xl font-semibold text-gray-200">Database Operations</h3>
            <p className="text-gray-400 max-w-md mx-auto">Perform manual backups, clear cache, and manage database connection pooling.</p>
            <div className="flex justify-center space-x-4 mt-6">
              <button className="px-4 py-2 bg-indigo-900/40 text-indigo-300 rounded border border-indigo-500/30 hover:bg-indigo-900/60">
                Run Backup
              </button>
              <button className="px-4 py-2 bg-rose-900/40 text-rose-300 rounded border border-rose-500/30 hover:bg-rose-900/60">
                Clear Redis Cache
              </button>
            </div>
          </div>
        )}
      </div>
    </motion.div>
  );
};
