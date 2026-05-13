// Notifications Page
import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { useAuth } from '../context/AuthContext';
import { getNotifications, markNotificationRead } from '../firebase/firestoreService';
import { format } from 'date-fns';

const MOCK_NOTIFICATIONS = [
  { id: 'n1', type: 'session_request', title: 'New Session Request', body: 'Priya Patel wants to book a UI/UX session with you on Jan 25 at 3:00 PM.', read: false, createdAt: new Date(Date.now() - 1800000), link: '/booking' },
  { id: 'n2', type: 'session_accepted', title: 'Session Confirmed! ✅', body: 'Aryan Sharma accepted your React.js session for Jan 22 at 4:00 PM. Meeting link sent.', read: false, createdAt: new Date(Date.now() - 3600000), link: '/booking' },
  { id: 'n3', type: 'new_message', title: 'New Message', body: 'Rahul Gupta sent you a message: "Hey! About our upcoming DSA session..."', read: false, createdAt: new Date(Date.now() - 7200000), link: '/chat' },
  { id: 'n4', type: 'new_review', title: 'New Review Received ⭐', body: 'Vikram Singh left you a 5-star review: "Amazing session, learned so much!"', read: true, createdAt: new Date(Date.now() - 86400000), link: '/profile' },
  { id: 'n5', type: 'reminder', title: 'Session Reminder 🔔', body: 'Your session with Sneha Reddy starts in 30 minutes. Don\'t forget to join!', read: true, createdAt: new Date(Date.now() - 86400000 * 2), link: '/booking' },
  { id: 'n6', type: 'session_request', title: 'New Booking Request', body: 'Ananya Krishnan wants to learn Python from you. Session request for Jan 28.', read: true, createdAt: new Date(Date.now() - 86400000 * 3), link: '/booking' },
  { id: 'n7', type: 'new_review', title: 'Review from Priya ⭐', body: 'Priya Patel gave you 5 stars: "Best DSA explanation I have ever heard!"', read: true, createdAt: new Date(Date.now() - 86400000 * 4), link: '/profile' },
  { id: 'n8', type: 'session_accepted', title: 'Achievement Unlocked! 🏆', body: 'You\'ve completed 10 mentor sessions! You earned the "Rising Star" badge.', read: true, createdAt: new Date(Date.now() - 86400000 * 5), link: '/dashboard' },
];

const NOTIF_CONFIG: Record<string, { icon: string; color: string; bg: string }> = {
  session_request: { icon: '📅', color: 'text-blue-400', bg: 'bg-blue-500/15 border-blue-500/20' },
  session_accepted: { icon: '✅', color: 'text-green-400', bg: 'bg-green-500/15 border-green-500/20' },
  session_rejected: { icon: '❌', color: 'text-red-400', bg: 'bg-red-500/15 border-red-500/20' },
  new_message: { icon: '💬', color: 'text-primary-400', bg: 'bg-primary-500/15 border-primary-500/20' },
  new_review: { icon: '⭐', color: 'text-yellow-400', bg: 'bg-yellow-500/15 border-yellow-500/20' },
  reminder: { icon: '🔔', color: 'text-orange-400', bg: 'bg-orange-500/15 border-orange-500/20' },
};

const NotificationsPage = () => {
  const { currentUser } = useAuth();
  const [notifications, setNotifications] = useState(MOCK_NOTIFICATIONS);
  const [filter, setFilter] = useState<'all' | 'unread'>('all');

  const unreadCount = notifications.filter(n => !n.read).length;

  const markRead = (id: string) => {
    setNotifications(prev => prev.map(n => n.id === id ? { ...n, read: true } : n));
    markNotificationRead(id).catch(() => {});
  };

  const markAllRead = () => {
    setNotifications(prev => prev.map(n => ({ ...n, read: true })));
  };

  const formatTime = (date: Date) => {
    const diff = Date.now() - date.getTime();
    if (diff < 60000) return 'just now';
    if (diff < 3600000) return `${Math.floor(diff / 60000)}m ago`;
    if (diff < 86400000) return `${Math.floor(diff / 3600000)}h ago`;
    if (diff < 604800000) return format(date, 'EEE h:mm a');
    return format(date, 'MMM d, yyyy');
  };

  const filtered = filter === 'unread' ? notifications.filter(n => !n.read) : notifications;

  return (
    <div className="page-container bg-gray-50 dark:bg-dark-900">
      <div className="content-container max-w-3xl">
        {/* Header */}
        <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-3xl font-black text-gray-900 dark:text-white mb-1">
              🔔 Notifications
            </h1>
            <p className="text-gray-500 dark:text-gray-400">
              {unreadCount > 0 ? `${unreadCount} unread notification${unreadCount !== 1 ? 's' : ''}` : 'All caught up!'}
            </p>
          </div>
          {unreadCount > 0 && (
            <button onClick={markAllRead} className="btn-secondary text-sm">
              ✓ Mark all read
            </button>
          )}
        </motion.div>

        {/* Filter Tabs */}
        <div className="flex gap-2 mb-6 glass-card p-1 w-fit">
          {[
            { key: 'all', label: `All (${notifications.length})` },
            { key: 'unread', label: `Unread (${unreadCount})` },
          ].map(tab => (
            <button key={tab.key} onClick={() => setFilter(tab.key as any)}
              className={`px-5 py-2 rounded-xl text-sm font-medium transition-all ${filter === tab.key ? 'bg-gradient-to-r from-primary-500 to-violet-500 text-white' : 'text-gray-500 dark:text-gray-400 hover:text-gray-800 dark:hover:text-white'}`}>
              {tab.label}
            </button>
          ))}
        </div>

        {/* Notifications List */}
        <div className="space-y-3">
          <AnimatePresence>
            {filtered.length === 0 ? (
              <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="text-center py-20">
                <div className="text-6xl mb-4">🎉</div>
                <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-2">All caught up!</h3>
                <p className="text-gray-500">No unread notifications.</p>
              </motion.div>
            ) : filtered.map((notif, i) => {
              const config = NOTIF_CONFIG[notif.type] || NOTIF_CONFIG['reminder'];
              return (
                <motion.div
                  key={notif.id}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: 20 }}
                  transition={{ delay: i * 0.05 }}
                >
                  <Link
                    to={notif.link || '#'}
                    onClick={() => markRead(notif.id)}
                    className={`flex items-start gap-4 p-5 rounded-2xl border transition-all duration-200 hover:shadow-card cursor-pointer block ${
                      !notif.read
                        ? `${config.bg} border`
                        : 'bg-white dark:bg-dark-800 border-gray-100 dark:border-white/10 hover:border-primary-500/30'
                    }`}
                  >
                    {/* Icon */}
                    <div className={`w-12 h-12 rounded-2xl flex items-center justify-center text-2xl flex-shrink-0 ${!notif.read ? config.bg : 'bg-gray-100 dark:bg-white/10'} border ${!notif.read ? '' : 'border-gray-200 dark:border-white/10'}`}>
                      {config.icon}
                    </div>

                    {/* Content */}
                    <div className="flex-1 min-w-0">
                      <div className="flex items-start justify-between gap-2">
                        <h3 className={`font-semibold text-sm ${!notif.read ? 'text-gray-900 dark:text-white' : 'text-gray-700 dark:text-gray-300'}`}>
                          {notif.title}
                        </h3>
                        <div className="flex items-center gap-2 flex-shrink-0">
                          <span className="text-xs text-gray-400">{formatTime(notif.createdAt)}</span>
                          {!notif.read && (
                            <span className="w-2.5 h-2.5 rounded-full bg-primary-500 flex-shrink-0" />
                          )}
                        </div>
                      </div>
                      <p className="text-sm text-gray-500 dark:text-gray-400 mt-1 leading-relaxed line-clamp-2">
                        {notif.body}
                      </p>
                    </div>
                  </Link>
                </motion.div>
              );
            })}
          </AnimatePresence>
        </div>

        {/* Load more */}
        {filtered.length > 0 && (
          <div className="text-center mt-8">
            <button className="btn-ghost text-sm text-gray-500">Load older notifications</button>
          </div>
        )}
      </div>
    </div>
  );
};

export default NotificationsPage;
