import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Bell, Star, AlertCircle, CheckCircle2, Trash2, BellOff } from 'lucide-react';
import api from '../../utils/api';

export const UserNotifications = () => {
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [deletingId, setDeletingId] = useState(null);

  const fetchNotifications = async () => {
    try {
      const res = await api.get('/users/profile/notifications');
      setNotifications(res.data);
    } catch (err) {
      console.error('Failed to load notifications', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchNotifications();
  }, []);

  const handleMarkAllRead = async () => {
    try {
      await api.patch('/users/profile/notifications/read-all');
      setNotifications(notifications.map(n => ({ ...n, is_read: true })));
    } catch (err) {
      console.error('Failed to mark all as read', err);
    }
  };

  const handleDelete = async (notifId) => {
    setDeletingId(notifId);
    try {
      await api.delete(`/users/profile/notifications/${notifId}`);
      setNotifications(prev => prev.filter(n => n.id !== notifId));
    } catch (err) {
      console.error('Failed to delete notification', err);
    } finally {
      setDeletingId(null);
    }
  };

  const getIcon = (type) => {
    switch (type) {
      case 'System': return Bell;
      case 'ReadingReady': return CheckCircle2;
      case 'Security': return AlertCircle;
      case 'Recommendation': return Star;
      default: return Bell;
    }
  };

  const getIconColor = (type) => {
    switch (type) {
      case 'System': return 'text-blue-400';
      case 'ReadingReady': return 'text-emerald-400';
      case 'Security': return 'text-rose-400';
      case 'Recommendation': return 'text-yellow-400';
      default: return 'text-purple-400';
    }
  };

  const unreadCount = notifications.filter(n => !n.is_read).length;

  if (loading) {
    return <div className="text-gray-400">Loading notifications...</div>;
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="max-w-3xl space-y-6"
    >
      <div className="flex justify-between items-center border-b border-purple-900/30 pb-4">
        <div>
          <h1 className="text-3xl font-bold text-gray-100">Notifications</h1>
          {unreadCount > 0 && (
            <p className="text-sm text-purple-400 mt-1">{unreadCount} unread notification{unreadCount !== 1 ? 's' : ''}</p>
          )}
        </div>
        <button
          onClick={handleMarkAllRead}
          disabled={unreadCount === 0}
          className="text-sm text-purple-400 hover:text-purple-300 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
        >
          Mark all as read
        </button>
      </div>

      <div className="space-y-4">
        {notifications.length === 0 ? (
          <div className="p-12 text-center text-gray-500">
            <BellOff className="w-12 h-12 mx-auto mb-3 opacity-40" />
            <p className="font-medium">No notifications yet.</p>
            <p className="text-sm mt-1">You'll see system updates and reading alerts here.</p>
          </div>
        ) : (
          notifications.map((notif, index) => {
            const Icon = getIcon(notif.type);
            return (
              <motion.div
                key={notif.id}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: index * 0.05 }}
                className={`p-4 rounded-xl border flex items-start space-x-4 transition-colors group ${
                  notif.is_read
                    ? 'glass-panel border-purple-900/20'
                    : 'bg-purple-900/20 border-purple-500/30'
                }`}
              >
                <div className={`p-2 rounded-full bg-black/30 ${getIconColor(notif.type)} flex-shrink-0`}>
                  <Icon className="w-5 h-5" />
                </div>
                <div className="flex-1 min-w-0">
                  <h4 className={`font-medium ${notif.is_read ? 'text-gray-300' : 'text-gray-100'}`}>
                    {notif.title}
                  </h4>
                  <p className="text-sm text-gray-400 mt-1 leading-relaxed">{notif.message}</p>
                  <span className="text-xs text-gray-500 mt-2 block">
                    {new Date(notif.created_at).toLocaleString()}
                  </span>
                </div>
                <div className="flex items-center gap-2 flex-shrink-0">
                  {!notif.is_read && (
                    <div className="w-2 h-2 rounded-full bg-purple-500"></div>
                  )}
                  <button
                    onClick={() => handleDelete(notif.id)}
                    disabled={deletingId === notif.id}
                    className="opacity-0 group-hover:opacity-100 text-gray-600 hover:text-rose-400 transition-all duration-200"
                    title="Delete notification"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </motion.div>
            );
          })
        )}
      </div>
    </motion.div>
  );
};
