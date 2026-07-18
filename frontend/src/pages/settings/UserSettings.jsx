import React, { useState } from 'react';
import { motion } from 'framer-motion';

export const UserSettings = () => {
  const [settings, setSettings] = useState({
    emailNotifications: true,
    weeklyDigest: false,
    darkMode: true,
    dataSharing: false,
  });

  const toggleSetting = (key) => {
    setSettings(prev => ({ ...prev, [key]: !prev[key] }));
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="max-w-3xl space-y-6"
    >
      <div>
        <h1 className="text-3xl font-bold text-gray-100">Settings</h1>
        <p className="text-gray-400">Manage your application preferences.</p>
      </div>

      <div className="glass-panel rounded-xl border border-purple-900/30 overflow-hidden divide-y divide-purple-900/30">
        
        {/* Notifications */}
        <div className="p-6">
          <h3 className="text-lg font-medium text-gray-200 mb-4">Notifications</h3>
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-300 font-medium">Email Notifications</p>
                <p className="text-sm text-gray-500">Receive emails about your readings.</p>
              </div>
              <button 
                onClick={() => toggleSetting('emailNotifications')}
                className={`w-12 h-6 rounded-full transition-colors relative ${settings.emailNotifications ? 'bg-purple-600' : 'bg-gray-600'}`}
              >
                <div className={`absolute top-1 left-1 w-4 h-4 rounded-full bg-white transition-transform ${settings.emailNotifications ? 'translate-x-6' : ''}`}></div>
              </button>
            </div>
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-300 font-medium">Weekly Digest</p>
                <p className="text-sm text-gray-500">A summary of your spiritual week.</p>
              </div>
              <button 
                onClick={() => toggleSetting('weeklyDigest')}
                className={`w-12 h-6 rounded-full transition-colors relative ${settings.weeklyDigest ? 'bg-purple-600' : 'bg-gray-600'}`}
              >
                <div className={`absolute top-1 left-1 w-4 h-4 rounded-full bg-white transition-transform ${settings.weeklyDigest ? 'translate-x-6' : ''}`}></div>
              </button>
            </div>
          </div>
        </div>

        {/* Display */}
        <div className="p-6">
          <h3 className="text-lg font-medium text-gray-200 mb-4">Display</h3>
          <div className="flex items-center justify-between">
            <div>
              <p className="text-gray-300 font-medium">Dark Mode</p>
              <p className="text-sm text-gray-500">Enable mystic dark aesthetic.</p>
            </div>
            <button 
              onClick={() => toggleSetting('darkMode')}
              className={`w-12 h-6 rounded-full transition-colors relative ${settings.darkMode ? 'bg-purple-600' : 'bg-gray-600'}`}
            >
              <div className={`absolute top-1 left-1 w-4 h-4 rounded-full bg-white transition-transform ${settings.darkMode ? 'translate-x-6' : ''}`}></div>
            </button>
          </div>
        </div>

        {/* Privacy */}
        <div className="p-6">
          <h3 className="text-lg font-medium text-gray-200 mb-4">Privacy & Data</h3>
          <div className="flex items-center justify-between">
            <div>
              <p className="text-gray-300 font-medium">Anonymous Data Sharing</p>
              <p className="text-sm text-gray-500">Help improve AI models anonymously.</p>
            </div>
            <button 
              onClick={() => toggleSetting('dataSharing')}
              className={`w-12 h-6 rounded-full transition-colors relative ${settings.dataSharing ? 'bg-purple-600' : 'bg-gray-600'}`}
            >
              <div className={`absolute top-1 left-1 w-4 h-4 rounded-full bg-white transition-transform ${settings.dataSharing ? 'translate-x-6' : ''}`}></div>
            </button>
          </div>
          
          <div className="mt-6 pt-6 border-t border-purple-900/20">
            <button className="text-rose-400 hover:text-rose-300 font-medium text-sm transition-colors">
              Delete Account
            </button>
          </div>
        </div>

      </div>
    </motion.div>
  );
};
