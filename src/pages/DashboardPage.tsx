// Dashboard Page - Main user dashboard with stats, sessions, activity
import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { useAuth } from '../context/AuthContext';
import { getSessionsByUser } from '../firebase/firestoreService';
import StarRating from '../components/common/StarRating';
import { MOCK_USERS, MOCK_SKILLS } from '../utils/mockData';

const DashboardPage = () => {
  const { currentUser, userProfile } = useAuth();
  const [sessions, setSessions] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<'overview' | 'sessions' | 'skills'>('overview');

  const displayName = userProfile?.name || currentUser?.displayName || 'Student';
  const photoURL = userProfile?.photoURL || currentUser?.photoURL || `https://api.dicebear.com/7.x/avataaars/svg?seed=${currentUser?.uid}`;

  useEffect(() => {
    const load = async () => {
      if (!currentUser) return;
      try {
        const s = await getSessionsByUser(currentUser.uid);
        setSessions(s);
      } catch { /* use empty array */ }
      setLoading(false);
    };
    load();
  }, [currentUser]);

  // Mock stats
  const stats = [
    { label: 'Sessions Done', value: userProfile?.sessionsCompleted || 0, icon: '📅', color: 'from-primary-500 to-violet-500', change: '+3 this week' },
    { label: 'As Mentor', value: userProfile?.sessionsAsMentor || 0, icon: '🎓', color: 'from-blue-500 to-cyan-500', change: '+2 this week' },
    { label: 'As Learner', value: userProfile?.sessionsAsLearner || 0, icon: '📚', color: 'from-emerald-500 to-green-500', change: '+1 this week' },
    { label: 'Avg Rating', value: userProfile?.rating?.toFixed(1) || '0.0', icon: '⭐', color: 'from-yellow-500 to-orange-500', change: `${userProfile?.totalRatings || 0} reviews` },
  ];

  const quickActions = [
    { label: 'Explore Skills', to: '/explore', icon: '🔍', color: 'from-primary-500 to-violet-500' },
    { label: 'Book a Session', to: '/booking', icon: '📅', color: 'from-blue-500 to-cyan-500' },
    { label: 'Open Chat', to: '/chat', icon: '💬', color: 'from-emerald-500 to-green-600' },
    { label: 'Leaderboard', to: '/leaderboard', icon: '🏆', color: 'from-yellow-500 to-orange-500' },
  ];

  const mockSessions = [
    { id: '1', skillTitle: 'React.js Advanced Hooks', mentorName: 'Aryan Sharma', mentorPhoto: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Aryan', date: '2024-01-20', time: '04:00 PM', status: 'upcoming' },
    { id: '2', skillTitle: 'UI/UX with Figma', mentorName: 'Priya Patel', mentorPhoto: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Priya', date: '2024-01-18', time: '11:00 AM', status: 'completed' },
    { id: '3', skillTitle: 'DSA Interview Prep', mentorName: 'Rahul Gupta', mentorPhoto: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Rahul', date: '2024-01-22', time: '03:00 PM', status: 'pending' },
  ];

  const getStatusBadge = (status: string) => {
    const map: Record<string, string> = {
      upcoming: 'badge-blue',
      completed: 'badge-green',
      pending: 'badge-orange',
      rejected: 'badge-red',
      cancelled: 'badge-red',
    };
    return map[status] || 'badge-primary';
  };

  const getHourGreeting = () => {
    const h = new Date().getHours();
    return h < 12 ? 'Good morning' : h < 17 ? 'Good afternoon' : 'Good evening';
  };

  return (
    <div className="page-container bg-gray-50 dark:bg-dark-900">
      <div className="content-container">
        {/* ── Header ── */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-8"
        >
          <div className="flex items-center gap-4">
            <div className="relative">
              <img
                src={photoURL}
                alt={displayName}
                className="w-14 h-14 rounded-2xl border-2 border-primary-500/50 object-cover"
              />
              <span className="absolute -bottom-1 -right-1 w-4 h-4 rounded-full bg-accent-green border-2 border-white dark:border-dark-900" />
            </div>
            <div>
              <p className="text-sm text-gray-500 dark:text-gray-400">{getHourGreeting()},</p>
              <h1 className="text-2xl font-bold text-gray-900 dark:text-white">{displayName} 👋</h1>
              <p className="text-sm text-gray-500 dark:text-gray-400">{userProfile?.college || 'Set up your profile'}</p>
            </div>
          </div>
          <div className="flex gap-3">
            <Link to="/profile" className="btn-secondary text-sm">✏️ Edit Profile</Link>
            <Link to="/explore" className="btn-primary text-sm">🔍 Find Skills</Link>
          </div>
        </motion.div>

        {/* ── Streak Banner ── */}
        {(userProfile?.streak || 0) > 0 && (
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="bg-gradient-to-r from-orange-500/20 to-yellow-500/20 border border-orange-500/30 rounded-2xl p-4 mb-6 flex items-center gap-3"
          >
            <span className="text-3xl">🔥</span>
            <div>
              <p className="font-semibold text-orange-400">
                {userProfile?.streak || 0}-Day Streak!
              </p>
              <p className="text-sm text-gray-400">Keep it up — you're on fire! Complete a session today to maintain your streak.</p>
            </div>
          </motion.div>
        )}

        {/* ── Stats Grid ── */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
          {stats.map((stat, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.1 }}
              className="stat-card group hover:shadow-card-hover hover:-translate-y-1 transition-all duration-300"
            >
              <div className={`w-12 h-12 rounded-xl bg-gradient-to-br ${stat.color} flex items-center justify-center text-2xl shadow-lg mb-3 group-hover:scale-110 transition-transform duration-300`}>
                {stat.icon}
              </div>
              <div className="text-3xl font-black text-gray-900 dark:text-white">{stat.value}</div>
              <div className="text-sm font-medium text-gray-600 dark:text-gray-300">{stat.label}</div>
              <div className="text-xs text-accent-green mt-1">{stat.change}</div>
            </motion.div>
          ))}
        </div>

        <div className="grid lg:grid-cols-3 gap-6">
          {/* ── Left Column ── */}
          <div className="lg:col-span-2 space-y-6">
            {/* Tabs */}
            <div className="glass-card p-1 flex gap-1">
              {(['overview', 'sessions', 'skills'] as const).map(tab => (
                <button
                  key={tab}
                  onClick={() => setActiveTab(tab)}
                  className={`flex-1 py-2.5 px-4 rounded-xl text-sm font-medium capitalize transition-all duration-200 ${
                    activeTab === tab
                      ? 'bg-gradient-to-r from-primary-500 to-violet-500 text-white shadow-sm'
                      : 'text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-200'
                  }`}
                >
                  {tab === 'overview' ? '📊 Overview' : tab === 'sessions' ? '📅 Sessions' : '🎯 My Skills'}
                </button>
              ))}
            </div>

            {/* Overview Tab */}
            {activeTab === 'overview' && (
              <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-5">
                {/* Recent Sessions */}
                <div className="glass-card p-6">
                  <div className="flex items-center justify-between mb-5">
                    <h2 className="text-lg font-bold text-gray-900 dark:text-white">Recent Sessions</h2>
                    <Link to="/booking" className="text-sm text-primary-500 hover:text-primary-400">View all →</Link>
                  </div>
                  <div className="space-y-4">
                    {mockSessions.map(session => (
                      <div key={session.id} className="flex items-center gap-4 p-3 rounded-xl bg-gray-50 dark:bg-white/5 hover:bg-gray-100 dark:hover:bg-white/10 transition-colors">
                        <img src={session.mentorPhoto} alt={session.mentorName} className="w-10 h-10 rounded-xl" />
                        <div className="flex-1 min-w-0">
                          <p className="font-semibold text-sm text-gray-900 dark:text-white truncate">{session.skillTitle}</p>
                          <p className="text-xs text-gray-500">with {session.mentorName} • {session.date} {session.time}</p>
                        </div>
                        <span className={`badge ${getStatusBadge(session.status)} capitalize`}>{session.status}</span>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Progress Overview */}
                <div className="glass-card p-6">
                  <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-5">Learning Progress</h2>
                  <div className="space-y-4">
                    {[
                      { skill: 'React.js', progress: 75, color: 'bg-blue-500' },
                      { skill: 'UI/UX Design', progress: 45, color: 'bg-pink-500' },
                      { skill: 'DSA', progress: 60, color: 'bg-primary-500' },
                      { skill: 'Python', progress: 30, color: 'bg-yellow-500' },
                    ].map(item => (
                      <div key={item.skill}>
                        <div className="flex justify-between text-sm mb-1.5">
                          <span className="font-medium text-gray-700 dark:text-gray-300">{item.skill}</span>
                          <span className="text-gray-500">{item.progress}%</span>
                        </div>
                        <div className="h-2 bg-gray-100 dark:bg-white/10 rounded-full overflow-hidden">
                          <motion.div
                            initial={{ width: 0 }}
                            animate={{ width: `${item.progress}%` }}
                            transition={{ duration: 1, delay: 0.5, ease: 'easeOut' }}
                            className={`h-full ${item.color} rounded-full`}
                          />
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </motion.div>
            )}

            {/* Sessions Tab */}
            {activeTab === 'sessions' && (
              <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="glass-card p-6">
                <div className="flex items-center justify-between mb-5">
                  <h2 className="text-lg font-bold text-gray-900 dark:text-white">All Sessions</h2>
                  <Link to="/booking" className="btn-primary text-xs">+ Book New</Link>
                </div>
                <div className="space-y-3">
                  {mockSessions.map(session => (
                    <div key={session.id} className="flex items-center gap-4 p-4 rounded-xl border border-gray-100 dark:border-white/10 hover:border-primary-500/30 transition-colors">
                      <img src={session.mentorPhoto} alt={session.mentorName} className="w-12 h-12 rounded-xl" />
                      <div className="flex-1">
                        <p className="font-semibold text-gray-900 dark:text-white">{session.skillTitle}</p>
                        <p className="text-sm text-gray-500">with {session.mentorName}</p>
                        <p className="text-xs text-gray-400 mt-1">📅 {session.date} at {session.time}</p>
                      </div>
                      <div className="flex flex-col items-end gap-2">
                        <span className={`badge ${getStatusBadge(session.status)} capitalize`}>{session.status}</span>
                        {session.status === 'upcoming' && (
                          <button className="text-xs text-primary-500 hover:underline">Join →</button>
                        )}
                        {session.status === 'completed' && (
                          <button className="text-xs text-yellow-500 hover:underline">⭐ Rate</button>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </motion.div>
            )}

            {/* Skills Tab */}
            {activeTab === 'skills' && (
              <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-4">
                <div className="glass-card p-6">
                  <div className="flex items-center justify-between mb-4">
                    <h2 className="text-lg font-bold text-gray-900 dark:text-white">Skills I Teach</h2>
                    <Link to="/profile" className="btn-primary text-xs">+ Add Skill</Link>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {(userProfile?.skillsTeach || ['React', 'Node.js', 'DSA']).map(skill => (
                      <span key={skill} className="badge-primary">{skill}</span>
                    ))}
                    {(userProfile?.skillsTeach || []).length === 0 && (
                      <p className="text-gray-500 text-sm">No skills added yet. <Link to="/profile" className="text-primary-500">Add your first skill →</Link></p>
                    )}
                  </div>
                </div>
                <div className="glass-card p-6">
                  <div className="flex items-center justify-between mb-4">
                    <h2 className="text-lg font-bold text-gray-900 dark:text-white">Skills I Want to Learn</h2>
                    <Link to="/explore" className="btn-secondary text-xs">Explore →</Link>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {(userProfile?.skillsLearn || ['UI/UX', 'Machine Learning']).map(skill => (
                      <span key={skill} className="badge-blue">{skill}</span>
                    ))}
                  </div>
                </div>
              </motion.div>
            )}
          </div>

          {/* ── Right Column ── */}
          <div className="space-y-6">
            {/* Quick Actions */}
            <div className="glass-card p-5">
              <h2 className="text-base font-bold text-gray-900 dark:text-white mb-4">Quick Actions</h2>
              <div className="grid grid-cols-2 gap-3">
                {quickActions.map((action, i) => (
                  <Link
                    key={i}
                    to={action.to}
                    className="flex flex-col items-center gap-2 p-4 rounded-xl bg-gray-50 dark:bg-white/5 hover:bg-gray-100 dark:hover:bg-white/10 transition-all duration-200 hover:-translate-y-0.5 group"
                  >
                    <div className={`w-10 h-10 rounded-xl bg-gradient-to-br ${action.color} flex items-center justify-center text-xl shadow-sm group-hover:scale-110 transition-transform duration-200`}>
                      {action.icon}
                    </div>
                    <span className="text-xs font-medium text-gray-700 dark:text-gray-300 text-center">{action.label}</span>
                  </Link>
                ))}
              </div>
            </div>

            {/* Achievements */}
            <div className="glass-card p-5">
              <h2 className="text-base font-bold text-gray-900 dark:text-white mb-4">🏅 Achievements</h2>
              <div className="space-y-3">
                {[
                  { icon: '🎯', name: 'First Session', desc: 'Completed your first session', earned: true },
                  { icon: '🔥', name: 'Hot Streak', desc: '7-day learning streak', earned: true },
                  { icon: '⭐', name: 'Top Rated', desc: 'Maintain 4.8+ rating', earned: false },
                  { icon: '🏆', name: 'Mentor Pro', desc: 'Complete 25 mentor sessions', earned: false },
                ].map((badge, i) => (
                  <div key={i} className={`flex items-center gap-3 p-3 rounded-xl transition-colors ${badge.earned ? 'bg-primary-500/10 border border-primary-500/20' : 'bg-gray-50 dark:bg-white/5 opacity-50'}`}>
                    <span className="text-2xl">{badge.icon}</span>
                    <div>
                      <p className="text-sm font-semibold text-gray-900 dark:text-white">{badge.name}</p>
                      <p className="text-xs text-gray-500">{badge.desc}</p>
                    </div>
                    {badge.earned && <span className="ml-auto text-accent-green text-xs font-bold">✓</span>}
                  </div>
                ))}
              </div>
            </div>

            {/* Recommended Mentors */}
            <div className="glass-card p-5">
              <h2 className="text-base font-bold text-gray-900 dark:text-white mb-4">🌟 Recommended</h2>
              <div className="space-y-3">
                {MOCK_USERS.slice(0, 3).map(user => (
                  <div key={user.id} className="flex items-center gap-3">
                    <img src={user.photoURL} alt={user.name} className="w-10 h-10 rounded-xl" />
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-semibold text-gray-900 dark:text-white truncate">{user.name}</p>
                      <p className="text-xs text-gray-500 truncate">{(user.skillsTeach || []).slice(0, 2).join(', ')}</p>
                    </div>
                    <Link to={`/booking/${user.id}`} className="btn-primary text-xs px-2.5 py-1.5 rounded-lg">Book</Link>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default DashboardPage;
