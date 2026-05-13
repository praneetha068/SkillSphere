// Admin Panel Page
import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { useAuth } from '../context/AuthContext';
import { getAllUsers, updateUser } from '../firebase/firestoreService';
import { MOCK_USERS } from '../utils/mockData';
import toast from 'react-hot-toast';
import { Link, Navigate } from 'react-router-dom';
import StarRating from '../components/common/StarRating';

const MOCK_REPORTS = [
  { id: 'rep1', reporterId: '2', reporterName: 'Priya Patel', targetId: '5', targetName: 'Vikram Singh', reason: 'Spam messages and fake skill listings', status: 'pending', createdAt: new Date(Date.now() - 86400000) },
  { id: 'rep2', reporterId: '3', reporterName: 'Rahul Gupta', targetId: '6', targetName: 'Ananya Krishnan', reason: 'Inappropriate behavior during session', status: 'reviewed', createdAt: new Date(Date.now() - 86400000 * 2) },
];

const ANALYTICS = [
  { label: 'Total Users', value: '12,480', icon: '👥', change: '+234 this week', color: 'from-primary-500 to-violet-500' },
  { label: 'Active Sessions', value: '1,248', icon: '📅', change: '+89 today', color: 'from-blue-500 to-cyan-500' },
  { label: 'Skills Listed', value: '840', icon: '🎯', change: '+42 this week', color: 'from-emerald-500 to-green-500' },
  { label: 'Revenue (Ads)', value: '₹24,800', icon: '💰', change: '+12% this month', color: 'from-yellow-500 to-orange-500' },
  { label: 'Reviews Given', value: '4,320', icon: '⭐', change: '+156 this week', color: 'from-pink-500 to-rose-600' },
  { label: 'Avg Rating', value: '4.7', icon: '📊', change: '↑ 0.1 this month', color: 'from-violet-500 to-purple-700' },
];

const AdminPage = () => {
  const { currentUser, userProfile } = useAuth();
  const [users, setUsers] = useState<any[]>([]);
  const [reports, setReports] = useState(MOCK_REPORTS);
  const [activeTab, setActiveTab] = useState<'analytics' | 'users' | 'reports' | 'categories'>('analytics');
  const [searchUser, setSearchUser] = useState('');
  const [loading, setLoading] = useState(true);

  // For demo: show admin for all logged-in users
  // In production: check userProfile?.isAdmin

  useEffect(() => {
    const load = async () => {
      try {
        const u = await getAllUsers();
        setUsers(u.length >= 3 ? u : MOCK_USERS as any[]);
      } catch {
        setUsers(MOCK_USERS as any[]);
      }
      setLoading(false);
    };
    load();
  }, []);

  const handleVerify = async (uid: string, isVerified: boolean) => {
    try {
      await updateUser(uid, { isVerified: !isVerified });
      setUsers(prev => prev.map(u => u.uid === uid ? { ...u, isVerified: !isVerified } : u));
      toast.success(`User ${!isVerified ? 'verified' : 'unverified'}!`);
    } catch {
      toast.error('Update failed');
    }
  };

  const handleBan = async (uid: string) => {
    try {
      await updateUser(uid, { isBanned: true });
      setUsers(prev => prev.filter(u => u.uid !== uid));
      toast.success('User removed from platform');
    } catch {
      toast.error('Action failed');
    }
  };

  const handleReportAction = (id: string, action: string) => {
    setReports(prev => prev.map(r => r.id === id ? { ...r, status: action } : r));
    toast.success(`Report ${action}!`);
  };

  const filteredUsers = users.filter(u =>
    !searchUser ||
    u.name?.toLowerCase().includes(searchUser.toLowerCase()) ||
    u.email?.toLowerCase().includes(searchUser.toLowerCase()) ||
    u.college?.toLowerCase().includes(searchUser.toLowerCase())
  );

  const CATEGORIES_MANAGE = [
    { name: 'Programming', skills: 142, active: true },
    { name: 'UI/UX', skills: 98, active: true },
    { name: 'DSA', skills: 187, active: true },
    { name: 'AI Tools', skills: 76, active: true },
    { name: 'Communication', skills: 54, active: true },
    { name: 'Web Development', skills: 203, active: true },
    { name: 'Interview Prep', skills: 89, active: true },
    { name: 'Data Science', skills: 67, active: true },
  ];

  return (
    <div className="page-container bg-gray-50 dark:bg-dark-900">
      <div className="content-container">
        {/* Header */}
        <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} className="flex items-center justify-between mb-8">
          <div>
            <div className="flex items-center gap-3 mb-1">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-red-500 to-rose-600 flex items-center justify-center text-xl shadow-lg">
                ⚙️
              </div>
              <h1 className="text-3xl font-black text-gray-900 dark:text-white">Admin Panel</h1>
            </div>
            <p className="text-gray-500 dark:text-gray-400">Manage users, content, and platform analytics</p>
          </div>
          <div className="flex items-center gap-2">
            <span className="badge-red">⚠️ Admin Access</span>
          </div>
        </motion.div>

        {/* Tabs */}
        <div className="flex gap-2 mb-6 glass-card p-1 w-fit overflow-x-auto">
          {[
            { key: 'analytics', label: '📊 Analytics' },
            { key: 'users', label: `👥 Users (${users.length})` },
            { key: 'reports', label: `🚨 Reports (${reports.filter(r => r.status === 'pending').length})` },
            { key: 'categories', label: '🏷️ Categories' },
          ].map(tab => (
            <button key={tab.key} onClick={() => setActiveTab(tab.key as any)}
              className={`flex-shrink-0 px-5 py-2.5 rounded-xl text-sm font-medium transition-all ${activeTab === tab.key ? 'bg-gradient-to-r from-primary-500 to-violet-500 text-white' : 'text-gray-500 dark:text-gray-400 hover:text-gray-800 dark:hover:text-white'}`}>
              {tab.label}
            </button>
          ))}
        </div>

        {/* ── ANALYTICS TAB ── */}
        {activeTab === 'analytics' && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-6">
            {/* Stats Grid */}
            <div className="grid grid-cols-2 lg:grid-cols-3 gap-4">
              {ANALYTICS.map((stat, i) => (
                <motion.div key={i} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.08 }}
                  className="stat-card">
                  <div className={`w-12 h-12 rounded-xl bg-gradient-to-br ${stat.color} flex items-center justify-center text-2xl shadow-lg mb-3`}>
                    {stat.icon}
                  </div>
                  <div className="text-3xl font-black text-gray-900 dark:text-white">{stat.value}</div>
                  <div className="text-sm font-medium text-gray-600 dark:text-gray-300">{stat.label}</div>
                  <div className="text-xs text-accent-green mt-1">{stat.change}</div>
                </motion.div>
              ))}
            </div>

            {/* Charts Placeholder */}
            <div className="grid lg:grid-cols-2 gap-6">
              <div className="glass-card p-6">
                <h3 className="font-bold text-gray-900 dark:text-white mb-4">📈 User Growth (Last 30 Days)</h3>
                <div className="flex items-end gap-2 h-32">
                  {[30, 45, 38, 52, 60, 48, 72, 65, 80, 78, 90, 85, 95, 88, 102].map((h, i) => (
                    <motion.div key={i}
                      initial={{ height: 0 }}
                      animate={{ height: `${(h / 102) * 100}%` }}
                      transition={{ delay: i * 0.05, duration: 0.5 }}
                      className="flex-1 bg-gradient-to-t from-primary-500 to-violet-500 rounded-t-sm opacity-80"
                    />
                  ))}
                </div>
                <div className="flex justify-between text-xs text-gray-400 mt-2">
                  <span>Jan 1</span><span>Jan 15</span><span>Jan 30</span>
                </div>
              </div>

              <div className="glass-card p-6">
                <h3 className="font-bold text-gray-900 dark:text-white mb-4">🎯 Top Categories by Sessions</h3>
                <div className="space-y-3">
                  {[
                    { cat: 'Web Development', pct: 78, sessions: 312 },
                    { cat: 'DSA', pct: 65, sessions: 260 },
                    { cat: 'UI/UX', pct: 52, sessions: 208 },
                    { cat: 'AI Tools', pct: 48, sessions: 192 },
                    { cat: 'Interview Prep', pct: 40, sessions: 160 },
                  ].map((item, i) => (
                    <div key={i}>
                      <div className="flex justify-between text-sm mb-1">
                        <span className="text-gray-700 dark:text-gray-300 font-medium">{item.cat}</span>
                        <span className="text-gray-500">{item.sessions} sessions</span>
                      </div>
                      <div className="h-2 bg-gray-100 dark:bg-white/10 rounded-full overflow-hidden">
                        <motion.div
                          initial={{ width: 0 }}
                          animate={{ width: `${item.pct}%` }}
                          transition={{ delay: i * 0.1 + 0.3, duration: 0.8 }}
                          className="h-full bg-gradient-to-r from-primary-500 to-violet-500 rounded-full"
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Recent Activity */}
            <div className="glass-card p-6">
              <h3 className="font-bold text-gray-900 dark:text-white mb-4">🕐 Recent Platform Activity</h3>
              <div className="space-y-3">
                {[
                  { action: 'New user registered', user: 'Deepak Rao', time: '2 min ago', icon: '👤', color: 'text-green-400' },
                  { action: 'Session completed', user: 'Aryan × Priya', time: '15 min ago', icon: '✅', color: 'text-blue-400' },
                  { action: 'New skill listed', user: 'Rahul Gupta', time: '1 hour ago', icon: '🎯', color: 'text-primary-400' },
                  { action: 'Review submitted', user: 'Vikram Singh', time: '2 hours ago', icon: '⭐', color: 'text-yellow-400' },
                  { action: 'Report filed', user: 'Sneha Reddy', time: '3 hours ago', icon: '🚨', color: 'text-red-400' },
                ].map((item, i) => (
                  <div key={i} className="flex items-center gap-4 p-3 rounded-xl hover:bg-gray-50 dark:hover:bg-white/5 transition-colors">
                    <span className={`text-xl ${item.color}`}>{item.icon}</span>
                    <div className="flex-1">
                      <p className="text-sm font-medium text-gray-900 dark:text-white">{item.action}</p>
                      <p className="text-xs text-gray-500">by {item.user}</p>
                    </div>
                    <span className="text-xs text-gray-400">{item.time}</span>
                  </div>
                ))}
              </div>
            </div>
          </motion.div>
        )}

        {/* ── USERS TAB ── */}
        {activeTab === 'users' && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-4">
            <div className="flex gap-4 flex-wrap">
              <div className="flex-1 relative min-w-48">
                <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400">🔍</span>
                <input value={searchUser} onChange={e => setSearchUser(e.target.value)}
                  placeholder="Search users by name, email, college..."
                  className="input-field pl-9 w-full" />
              </div>
              <select className="input-field w-40">
                <option>All Users</option>
                <option>Verified</option>
                <option>Unverified</option>
                <option>Banned</option>
              </select>
            </div>

            <div className="glass-card overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr className="border-b border-gray-100 dark:border-white/10 bg-gray-50 dark:bg-white/5">
                      {['User', 'College', 'Sessions', 'Rating', 'Verified', 'Actions'].map(h => (
                        <th key={h} className="px-5 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">
                          {h}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100 dark:divide-white/10">
                    {loading ? (
                      Array(5).fill(0).map((_, i) => (
                        <tr key={i}>
                          {Array(6).fill(0).map((_, j) => (
                            <td key={j} className="px-5 py-4">
                              <div className="h-4 bg-gray-100 dark:bg-white/10 rounded skeleton" />
                            </td>
                          ))}
                        </tr>
                      ))
                    ) : filteredUsers.map((user, i) => (
                      <tr key={user.id || i} className="hover:bg-gray-50 dark:hover:bg-white/5 transition-colors">
                        <td className="px-5 py-4">
                          <div className="flex items-center gap-3">
                            <img src={user.photoURL || `https://api.dicebear.com/7.x/avataaars/svg?seed=${user.uid}`}
                              alt={user.name} className="w-9 h-9 rounded-xl object-cover" />
                            <div>
                              <p className="font-semibold text-sm text-gray-900 dark:text-white">{user.name}</p>
                              <p className="text-xs text-gray-400 truncate max-w-[140px]">{user.email}</p>
                            </div>
                          </div>
                        </td>
                        <td className="px-5 py-4 text-sm text-gray-600 dark:text-gray-300">{user.college || '—'}</td>
                        <td className="px-5 py-4 text-sm font-semibold text-gray-900 dark:text-white">{user.sessionsCompleted || 0}</td>
                        <td className="px-5 py-4">
                          <div className="flex items-center gap-1">
                            <span className="text-yellow-400 text-sm">★</span>
                            <span className="text-sm font-semibold text-gray-900 dark:text-white">{user.rating?.toFixed(1) || '0.0'}</span>
                          </div>
                        </td>
                        <td className="px-5 py-4">
                          <button onClick={() => handleVerify(user.uid || user.id, user.isVerified)}
                            className={`badge cursor-pointer ${user.isVerified ? 'badge-green' : 'badge-orange'}`}>
                            {user.isVerified ? '✓ Verified' : 'Unverified'}
                          </button>
                        </td>
                        <td className="px-5 py-4">
                          <div className="flex items-center gap-2">
                            <Link to={`/profile/${user.uid || user.id}`}
                              className="w-8 h-8 rounded-lg flex items-center justify-center bg-primary-500/10 text-primary-500 hover:bg-primary-500/20 transition-colors text-sm">
                              👁
                            </Link>
                            <button onClick={() => handleBan(user.uid || user.id)}
                              className="w-8 h-8 rounded-lg flex items-center justify-center bg-red-500/10 text-red-500 hover:bg-red-500/20 transition-colors text-sm">
                              🚫
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </motion.div>
        )}

        {/* ── REPORTS TAB ── */}
        {activeTab === 'reports' && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-4">
            {reports.map((report, i) => (
              <motion.div key={report.id} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.1 }}
                className={`glass-card p-6 border-l-4 ${report.status === 'pending' ? 'border-red-500' : 'border-green-500'}`}>
                <div className="flex items-start justify-between gap-4">
                  <div className="flex-1">
                    <div className="flex items-center gap-3 mb-2">
                      <span className={`badge ${report.status === 'pending' ? 'badge-red' : 'badge-green'}`}>
                        {report.status === 'pending' ? '🚨 Pending Review' : '✅ Reviewed'}
                      </span>
                      <span className="text-xs text-gray-400">
                        {new Date(report.createdAt).toLocaleDateString()}
                      </span>
                    </div>
                    <p className="font-semibold text-gray-900 dark:text-white mb-1">
                      Report against: <span className="text-red-400">{report.targetName}</span>
                    </p>
                    <p className="text-sm text-gray-500">Reported by: {report.reporterName}</p>
                    <div className="mt-3 p-3 rounded-xl bg-red-500/10 border border-red-500/20">
                      <p className="text-sm text-gray-700 dark:text-gray-300">"{report.reason}"</p>
                    </div>
                  </div>
                  {report.status === 'pending' && (
                    <div className="flex flex-col gap-2 flex-shrink-0">
                      <button onClick={() => handleReportAction(report.id, 'resolved')}
                        className="btn-primary text-xs px-4 py-2">✅ Resolve</button>
                      <button onClick={() => handleReportAction(report.id, 'dismissed')}
                        className="btn-ghost text-xs text-gray-500">Dismiss</button>
                    </div>
                  )}
                </div>
              </motion.div>
            ))}

            {reports.filter(r => r.status === 'pending').length === 0 && (
              <div className="text-center py-16">
                <div className="text-5xl mb-3">🎉</div>
                <p className="text-xl font-bold text-gray-900 dark:text-white">No pending reports!</p>
                <p className="text-gray-500 text-sm mt-2">The platform is running smoothly.</p>
              </div>
            )}
          </motion.div>
        )}

        {/* ── CATEGORIES TAB ── */}
        {activeTab === 'categories' && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-4">
            <div className="flex justify-between items-center mb-2">
              <p className="text-gray-500 text-sm">{CATEGORIES_MANAGE.length} active categories</p>
              <button className="btn-primary text-sm">+ Add Category</button>
            </div>
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {CATEGORIES_MANAGE.map((cat, i) => (
                <motion.div key={cat.name} initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: i * 0.05 }}
                  className="glass-card p-5 flex items-center justify-between">
                  <div>
                    <h3 className="font-semibold text-gray-900 dark:text-white">{cat.name}</h3>
                    <p className="text-xs text-gray-500 mt-1">{cat.skills} skills listed</p>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className={`badge ${cat.active ? 'badge-green' : 'badge-red'} text-xs`}>
                      {cat.active ? 'Active' : 'Hidden'}
                    </span>
                    <button className="w-7 h-7 rounded-lg flex items-center justify-center hover:bg-gray-100 dark:hover:bg-white/10 text-gray-400 text-sm">
                      ⋮
                    </button>
                  </div>
                </motion.div>
              ))}
            </div>
          </motion.div>
        )}
      </div>
    </div>
  );
};

export default AdminPage;
