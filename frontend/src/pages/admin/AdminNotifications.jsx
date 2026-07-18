import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Bell, Send, Users, X, CheckCircle, AlertCircle, Loader2 } from 'lucide-react';
import api from '../../utils/api';

export const AdminNotifications = () => {
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showSendModal, setShowSendModal] = useState(false);
  const [sending, setSending] = useState(false);
  const [sendStatus, setSendStatus] = useState(null); // { type: 'success'|'error', text: string }

  const [form, setForm] = useState({
    title: '',
    message: '',
    type: 'System',
    send_to_all: true,
    user_id: ''
  });

  const fetchNotifications = async () => {
    try {
      const res = await api.get('/admin/notifications/');
      setNotifications(res.data);
    } catch (err) {
      console.error('Failed to load notifications:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchNotifications();
  }, []);

  const handleSend = async (e) => {
    e.preventDefault();
    setSending(true);
    setSendStatus(null);
    try {
      await api.post('/admin/notifications/', {
        title: form.title,
        message: form.message,
        type: form.type,
        send_to_all: form.send_to_all,
        user_id: form.send_to_all ? null : form.user_id || null
      });
      setSendStatus({ type: 'success', text: 'Notification sent successfully!' });
      setForm({ title: '', message: '', type: 'System', send_to_all: true, user_id: '' });
      fetchNotifications();
      setTimeout(() => {
        setShowSendModal(false);
        setSendStatus(null);
      }, 1500);
    } catch (err) {
      setSendStatus({
        type: 'error',
        text: err.response?.data?.detail || 'Failed to send notification.'
      });
    } finally {
      setSending(false);
    }
  };

  const getTypeColor = (type) => {
    switch (type) {
      case 'System': return 'bg-blue-900/30 text-blue-400 border-blue-500/20';
      case 'ReadingReady': return 'bg-emerald-900/30 text-emerald-400 border-emerald-500/20';
      case 'Security': return 'bg-rose-900/30 text-rose-400 border-rose-500/20';
      default: return 'bg-purple-900/30 text-purple-400 border-purple-500/20';
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="space-y-6"
    >
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-gray-100">Notifications</h1>
          <p className="text-gray-400">Send and manage platform notifications to users.</p>
        </div>
        <button
          onClick={() => setShowSendModal(true)}
          className="flex items-center space-x-2 px-4 py-2 bg-purple-600 hover:bg-purple-700 text-white rounded-lg transition-colors shadow-lg shadow-purple-500/20"
        >
          <Send className="w-4 h-4" />
          <span>Send Notification</span>
        </button>
      </div>

      {/* Notification list */}
      <div className="glass-panel rounded-xl border border-purple-900/30 overflow-hidden">
        {loading ? (
          <div className="p-8 text-center text-gray-400">
            <Loader2 className="w-6 h-6 animate-spin mx-auto mb-2" />
            Loading notifications...
          </div>
        ) : notifications.length === 0 ? (
          <div className="p-8 text-center text-gray-500">
            <Bell className="w-10 h-10 mx-auto mb-3 opacity-40" />
            <p>No notifications sent yet.</p>
          </div>
        ) : (
          <div className="divide-y divide-purple-900/20">
            {notifications.map((notif) => (
              <div key={notif.id} className="flex items-start gap-4 p-4 hover:bg-purple-900/10 transition-colors">
                <div className={`px-2 py-1 rounded-full text-xs font-medium border flex-shrink-0 mt-0.5 ${getTypeColor(notif.type)}`}>
                  {notif.type}
                </div>
                <div className="flex-1 min-w-0">
                  <h4 className={`font-medium text-sm ${notif.is_read ? 'text-gray-400' : 'text-gray-100'}`}>
                    {notif.title}
                  </h4>
                  <p className="text-xs text-gray-500 mt-0.5 truncate">{notif.message}</p>
                </div>
                <div className="text-right flex-shrink-0">
                  <span className={`text-xs px-2 py-0.5 rounded-full border ${notif.is_read ? 'text-gray-500 border-gray-700' : 'text-purple-400 border-purple-500/30 bg-purple-900/20'}`}>
                    {notif.is_read ? 'Read' : 'Unread'}
                  </span>
                  <p className="text-xs text-gray-600 mt-1">
                    {new Date(notif.created_at).toLocaleDateString()}
                  </p>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Send Modal */}
      {showSendModal && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <motion.div
            initial={{ scale: 0.95, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className="bg-gray-900 border border-purple-900/50 p-6 rounded-2xl shadow-2xl w-full max-w-md"
          >
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-xl font-bold text-gray-100">Send Notification</h2>
              <button onClick={() => { setShowSendModal(false); setSendStatus(null); }} className="text-gray-400 hover:text-gray-200">
                <X className="w-5 h-5" />
              </button>
            </div>

            {sendStatus && (
              <div className={`mb-4 p-3 rounded-lg flex items-center gap-2 text-sm ${
                sendStatus.type === 'success'
                  ? 'bg-emerald-900/30 text-emerald-400 border border-emerald-500/30'
                  : 'bg-rose-900/30 text-rose-400 border border-rose-500/30'
              }`}>
                {sendStatus.type === 'success' ? <CheckCircle className="w-4 h-4" /> : <AlertCircle className="w-4 h-4" />}
                {sendStatus.text}
              </div>
            )}

            <form onSubmit={handleSend} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-1">Title</label>
                <input
                  type="text"
                  required
                  value={form.title}
                  onChange={e => setForm({ ...form, title: e.target.value })}
                  className="w-full px-3 py-2 rounded-lg bg-black/50 border border-purple-900/50 text-gray-100 text-sm focus:outline-none focus:border-purple-500"
                  placeholder="Notification title..."
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-1">Message</label>
                <textarea
                  required
                  rows={3}
                  value={form.message}
                  onChange={e => setForm({ ...form, message: e.target.value })}
                  className="w-full px-3 py-2 rounded-lg bg-black/50 border border-purple-900/50 text-gray-100 text-sm focus:outline-none focus:border-purple-500"
                  placeholder="Notification message..."
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-1">Type</label>
                <select
                  value={form.type}
                  onChange={e => setForm({ ...form, type: e.target.value })}
                  className="w-full px-3 py-2 rounded-lg bg-black/50 border border-purple-900/50 text-gray-100 text-sm focus:outline-none focus:border-purple-500"
                >
                  <option value="System">System</option>
                  <option value="ReadingReady">Reading Ready</option>
                  <option value="Security">Security</option>
                </select>
              </div>
              <div className="flex items-center gap-2">
                <input
                  type="checkbox"
                  id="send_to_all"
                  checked={form.send_to_all}
                  onChange={e => setForm({ ...form, send_to_all: e.target.checked })}
                  className="w-4 h-4 rounded border-purple-500 bg-black/50 accent-purple-500"
                />
                <label htmlFor="send_to_all" className="text-sm text-gray-300 flex items-center gap-1.5">
                  <Users className="w-4 h-4" /> Send to all active users
                </label>
              </div>
              {!form.send_to_all && (
                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-1">User ID</label>
                  <input
                    type="text"
                    value={form.user_id}
                    onChange={e => setForm({ ...form, user_id: e.target.value })}
                    className="w-full px-3 py-2 rounded-lg bg-black/50 border border-purple-900/50 text-gray-100 text-sm focus:outline-none focus:border-purple-500"
                    placeholder="UUID of specific user..."
                  />
                </div>
              )}
              <div className="flex justify-end gap-3 pt-2">
                <button type="button" onClick={() => setShowSendModal(false)} className="px-4 py-2 text-gray-400 hover:text-gray-200 text-sm">
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={sending}
                  className="flex items-center gap-2 px-4 py-2 bg-purple-600 hover:bg-purple-700 text-white rounded-lg text-sm transition-colors disabled:opacity-60"
                >
                  {sending ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
                  Send
                </button>
              </div>
            </form>
          </motion.div>
        </div>
      )}
    </motion.div>
  );
};
