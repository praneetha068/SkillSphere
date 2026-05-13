// Leaderboard Page
import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { useAuth } from '../context/AuthContext';
import { getLeaderboard } from '../firebase/firestoreService';
import StarRating from '../components/common/StarRating';
import { MOCK_USERS } from '../utils/mockData';

const BADGES = [
  { threshold: 50, name: 'Legend', icon: '👑', color: 'from-yellow-400 to-orange-500' },
  { threshold: 30, name: 'Expert', icon: '🏆', color: 'from-purple-500 to-violet-600' },
  { threshold: 20, name: 'Pro', icon: '🥇', color: 'from-blue-500 to-cyan-500' },
  { threshold: 10, name: 'Rising Star', icon: '⭐', color: 'from-emerald-500 to-green-600' },
  { threshold: 0, name: 'Newcomer', icon: '🌱', color: 'from-gray-500 to-slate-600' },
];

const getBadge = (sessions: number) =>
  BADGES.find(b => sessions >= b.threshold) || BADGES[BADGES.length - 1];

const LeaderboardPage = () => {
  const { currentUser } = useAuth();
  const [leaders, setLeaders] = useState<any[]>([]);
  const [filter, setFilter] = useState<'all' | 'mentors' | 'learners'>('all');
  const [period, setPeriod] = useState<'week' | 'month' | 'all'>('month');

  useEffect(() => {
    const load = async () => {
      try {
        const data = await getLeaderboard();
        setLeaders(data.length >= 3 ? data : MOCK_USERS);
      } catch {
        setLeaders(MOCK_USERS as any[]);
      }
    };
    load();
  }, []);

  const ranked = [...leaders].sort((a, b) => (b.sessionsCompleted || 0) - (a.sessionsCompleted || 0));

  const top3 = ranked.slice(0, 3);
  const rest = ranked.slice(3);

  const MEDAL_COLORS = [
    'from-yellow-400 to-yellow-600 shadow-yellow-500/30',
    'from-gray-300 to-gray-500 shadow-gray-400/30',
    'from-orange-400 to-orange-600 shadow-orange-500/30',
  ];
  const MEDAL_ICONS = ['🥇', '🥈', '🥉'];
  const POSITION_SIZE = ['w-32 h-32', 'w-28 h-28', 'w-24 h-24'];
  const PODIUM_HEIGHT = ['h-40', 'h-28', 'h-20'];

  return (
    <div className="page-container bg-gray-50 dark:bg-dark-900">
      <div className="content-container max-w-4xl">
        {/* Header */}
        <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} className="text-center mb-10">
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-yellow-500/15 border border-yellow-500/30 text-yellow-400 text-sm font-medium mb-4">
            🔥 Live Rankings
          </div>
          <h1 className="text-4xl font-black text-gray-900 dark:text-white mb-3">
            🏆 Leaderboard
          </h1>
          <p className="text-gray-500 dark:text-gray-400 max-w-xl mx-auto">
            Top students making a difference through peer learning. Climb the ranks by teaching, learning, and earning reviews!
          </p>
        </motion.div>

        {/* Period Filter */}
        <div className="flex justify-center gap-2 mb-8">
          <div className="glass-card p-1 flex gap-1">
            {[
              { key: 'week', label: 'This Week' },
              { key: 'month', label: 'This Month' },
              { key: 'all', label: 'All Time' },
            ].map(p => (
              <button key={p.key} onClick={() => setPeriod(p.key as any)}
                className={`px-5 py-2 rounded-xl text-sm font-medium transition-all ${period === p.key ? 'bg-gradient-to-r from-primary-500 to-violet-500 text-white' : 'text-gray-500 dark:text-gray-400 hover:text-gray-800 dark:hover:text-white'}`}>
                {p.label}
              </button>
            ))}
          </div>
        </div>

        {/* Podium - Top 3 */}
        {top3.length >= 3 && (
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}
            className="flex items-end justify-center gap-4 mb-10">
            {/* 2nd Place */}
            <div className="flex flex-col items-center">
              <div className="relative mb-3">
                <img src={top3[1].photoURL || `https://api.dicebear.com/7.x/avataaars/svg?seed=${top3[1].uid}`}
                  alt={top3[1].name}
                  className="w-20 h-20 rounded-2xl border-4 border-gray-300 dark:border-gray-600 object-cover shadow-lg" />
                <span className="absolute -top-2 -right-2 text-2xl">🥈</span>
              </div>
              <p className="font-bold text-sm text-gray-900 dark:text-white text-center mb-1">{top3[1].name?.split(' ')[0]}</p>
              <p className="text-xs text-gray-500 mb-2">{top3[1].sessionsCompleted || 0} sessions</p>
              <div className={`w-24 ${PODIUM_HEIGHT[1]} bg-gradient-to-b from-gray-300 to-gray-400 dark:from-gray-600 dark:to-gray-700 rounded-t-xl flex items-center justify-center`}>
                <span className="text-2xl font-black text-white">2</span>
              </div>
            </div>

            {/* 1st Place */}
            <div className="flex flex-col items-center">
              <motion.div animate={{ y: [0, -5, 0] }} transition={{ duration: 2, repeat: Infinity }}
                className="relative mb-3">
                <div className="absolute -inset-1 rounded-2xl bg-gradient-to-br from-yellow-400 to-orange-500 blur-sm opacity-60" />
                <img src={top3[0].photoURL || `https://api.dicebear.com/7.x/avataaars/svg?seed=${top3[0].uid}`}
                  alt={top3[0].name}
                  className="relative w-24 h-24 rounded-2xl border-4 border-yellow-400 object-cover shadow-2xl" />
                <span className="absolute -top-3 -right-2 text-3xl">👑</span>
              </motion.div>
              <p className="font-black text-base text-gray-900 dark:text-white text-center mb-1">{top3[0].name?.split(' ')[0]}</p>
              <p className="text-xs text-primary-500 font-semibold mb-2">{top3[0].sessionsCompleted || 0} sessions</p>
              <div className={`w-28 ${PODIUM_HEIGHT[0]} bg-gradient-to-b from-yellow-400 to-yellow-600 rounded-t-xl flex items-center justify-center shadow-glow-primary`}>
                <span className="text-3xl font-black text-white">1</span>
              </div>
            </div>

            {/* 3rd Place */}
            <div className="flex flex-col items-center">
              <div className="relative mb-3">
                <img src={top3[2].photoURL || `https://api.dicebear.com/7.x/avataaars/svg?seed=${top3[2].uid}`}
                  alt={top3[2].name}
                  className="w-18 h-18 rounded-2xl border-4 border-orange-400 object-cover shadow-lg w-16 h-16" />
                <span className="absolute -top-2 -right-2 text-xl">🥉</span>
              </div>
              <p className="font-bold text-sm text-gray-900 dark:text-white text-center mb-1">{top3[2].name?.split(' ')[0]}</p>
              <p className="text-xs text-gray-500 mb-2">{top3[2].sessionsCompleted || 0} sessions</p>
              <div className={`w-20 ${PODIUM_HEIGHT[2]} bg-gradient-to-b from-orange-400 to-orange-600 rounded-t-xl flex items-center justify-center`}>
                <span className="text-xl font-black text-white">3</span>
              </div>
            </div>
          </motion.div>
        )}

        {/* Full Rankings Table */}
        <div className="glass-card overflow-hidden">
          <div className="p-5 border-b border-gray-100 dark:border-white/10">
            <h2 className="font-bold text-lg text-gray-900 dark:text-white">Full Rankings</h2>
          </div>
          <div className="divide-y divide-gray-100 dark:divide-white/10">
            {ranked.map((user, i) => {
              const badge = getBadge(user.sessionsCompleted || 0);
              const isCurrentUser = user.uid === currentUser?.uid;
              return (
                <motion.div
                  key={user.id || i}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: i * 0.05 }}
                  className={`flex items-center gap-4 px-5 py-4 hover:bg-gray-50 dark:hover:bg-white/5 transition-colors ${isCurrentUser ? 'bg-primary-500/10 border-l-4 border-primary-500' : ''}`}
                >
                  {/* Rank */}
                  <div className={`w-9 h-9 rounded-xl flex items-center justify-center font-black text-sm flex-shrink-0 ${
                    i === 0 ? 'bg-yellow-500/20 text-yellow-500' :
                    i === 1 ? 'bg-gray-400/20 text-gray-400' :
                    i === 2 ? 'bg-orange-500/20 text-orange-500' :
                    'bg-gray-100 dark:bg-white/10 text-gray-500 dark:text-gray-400'
                  }`}>
                    {i < 3 ? MEDAL_ICONS[i] : `#${i + 1}`}
                  </div>

                  {/* Avatar */}
                  <img
                    src={user.photoURL || `https://api.dicebear.com/7.x/avataaars/svg?seed=${user.uid}`}
                    alt={user.name}
                    className="w-11 h-11 rounded-xl flex-shrink-0 object-cover"
                  />

                  {/* Info */}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <Link to={`/profile/${user.uid || user.id}`}
                        className="font-bold text-gray-900 dark:text-white hover:text-primary-500 transition-colors truncate">
                        {user.name}
                        {isCurrentUser && <span className="ml-1 text-xs text-primary-500">(You)</span>}
                      </Link>
                      <span className={`badge text-xs bg-gradient-to-r ${badge.color} text-white border-0`}>
                        {badge.icon} {badge.name}
                      </span>
                    </div>
                    <p className="text-xs text-gray-500 truncate">{user.college} • {user.branch}</p>
                  </div>

                  {/* Stats */}
                  <div className="hidden sm:flex items-center gap-6 flex-shrink-0">
                    <div className="text-center">
                      <p className="font-black text-gray-900 dark:text-white">{user.sessionsCompleted || 0}</p>
                      <p className="text-xs text-gray-500">Sessions</p>
                    </div>
                    <div className="text-center">
                      <div className="flex items-center gap-1">
                        <span className="text-yellow-400 text-sm">★</span>
                        <p className="font-bold text-gray-900 dark:text-white">{user.rating?.toFixed(1) || '0.0'}</p>
                      </div>
                      <p className="text-xs text-gray-500">Rating</p>
                    </div>
                    <div className="text-center">
                      <p className="font-black text-gray-900 dark:text-white">{user.streak || 0}</p>
                      <p className="text-xs text-gray-500">🔥 Streak</p>
                    </div>
                  </div>

                  <Link to={`/booking/${user.uid || user.id}`} className="btn-primary text-xs px-3 py-2 flex-shrink-0">
                    Book
                  </Link>
                </motion.div>
              );
            })}
          </div>
        </div>

        {/* Your Stats Highlight */}
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.4 }}
          className="mt-6 glass-card p-6 bg-gradient-to-r from-primary-500/10 to-violet-500/10 border-primary-500/20">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="font-bold text-gray-900 dark:text-white mb-1">Your Current Rank</h3>
              <p className="text-gray-500 text-sm">Keep learning and teaching to climb the leaderboard!</p>
            </div>
            <div className="text-right">
              <p className="text-3xl font-black gradient-text">#7</p>
              <p className="text-xs text-gray-500">out of {ranked.length} students</p>
            </div>
          </div>
          <div className="mt-4 grid grid-cols-3 gap-4">
            {[
              { label: 'Sessions', val: 0, needed: 5, icon: '📅' },
              { label: 'Rating', val: 0, max: 5, icon: '⭐' },
              { label: 'Streak', val: 0, icon: '🔥' },
            ].map(s => (
              <div key={s.label} className="text-center p-3 rounded-xl bg-white/50 dark:bg-white/5">
                <span className="text-xl">{s.icon}</span>
                <p className="text-xl font-black text-gray-900 dark:text-white">{s.val}</p>
                <p className="text-xs text-gray-500">{s.label}</p>
              </div>
            ))}
          </div>
        </motion.div>
      </div>
    </div>
  );
};

export default LeaderboardPage;
