// Landing Page - Beautiful modern homepage
import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion, useAnimation, useInView } from 'framer-motion';
import { useRef } from 'react';
import StarRating from '../components/common/StarRating';
import { MOCK_USERS, MOCK_TESTIMONIALS, TRENDING_SKILLS } from '../utils/mockData';
import { SKILL_CATEGORIES, CATEGORY_ICONS, CATEGORY_COLORS } from '../utils/types';

// ── Animated counter hook
const useCounter = (end: number, duration = 2000) => {
  const [count, setCount] = useState(0);
  const ref = useRef(false);
  useEffect(() => {
    if (ref.current) return;
    ref.current = true;
    let start = 0;
    const step = end / (duration / 16);
    const timer = setInterval(() => {
      start += step;
      if (start >= end) { setCount(end); clearInterval(timer); }
      else setCount(Math.floor(start));
    }, 16);
    return () => clearInterval(timer);
  }, [end, duration]);
  return count;
};

// ── Section animation wrapper
const FadeInSection = ({ children, delay = 0, className = '' }: any) => {
  const ref = useRef(null);
  const isInView = useInView(ref, { once: true, margin: '-80px' });
  return (
    <motion.div
      ref={ref}
      initial={{ opacity: 0, y: 40 }}
      animate={isInView ? { opacity: 1, y: 0 } : {}}
      transition={{ duration: 0.7, delay, ease: 'easeOut' }}
      className={className}
    >
      {children}
    </motion.div>
  );
};

const LandingPage = () => {
  const navigate = useNavigate();
  const [searchQuery, setSearchQuery] = useState('');
  const [activeTestimonial, setActiveTestimonial] = useState(0);

  // Auto-rotate testimonials
  useEffect(() => {
    const t = setInterval(() => setActiveTestimonial(p => (p + 1) % MOCK_TESTIMONIALS.length), 4000);
    return () => clearInterval(t);
  }, []);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    navigate(`/explore?search=${encodeURIComponent(searchQuery)}`);
  };

  const stats = [
    { label: 'Students', value: 12400, suffix: '+', icon: '👨‍🎓' },
    { label: 'Skills Listed', value: 840, suffix: '+', icon: '🎯' },
    { label: 'Sessions Done', value: 5600, suffix: '+', icon: '📅' },
    { label: 'Colleges', value: 320, suffix: '+', icon: '🏛️' },
  ];

  return (
    <div className="min-h-screen overflow-x-hidden">
      {/* ── HERO SECTION ────────────────────────────────────────────────────── */}
      <section className="relative min-h-screen flex items-center justify-center overflow-hidden bg-gradient-to-br from-dark-900 via-dark-800 to-dark-900">
        {/* Animated Background Orbs */}
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
          <motion.div
            animate={{ x: [0, 30, 0], y: [0, -20, 0] }}
            transition={{ duration: 8, repeat: Infinity, ease: 'easeInOut' }}
            className="absolute top-1/4 left-1/4 w-96 h-96 rounded-full bg-primary-500/20 blur-3xl"
          />
          <motion.div
            animate={{ x: [0, -25, 0], y: [0, 25, 0] }}
            transition={{ duration: 10, repeat: Infinity, ease: 'easeInOut', delay: 1 }}
            className="absolute bottom-1/3 right-1/4 w-80 h-80 rounded-full bg-violet-500/15 blur-3xl"
          />
          <motion.div
            animate={{ x: [0, 20, 0], y: [0, 15, 0] }}
            transition={{ duration: 12, repeat: Infinity, ease: 'easeInOut', delay: 2 }}
            className="absolute top-1/2 right-1/3 w-64 h-64 rounded-full bg-accent-blue/10 blur-3xl"
          />
          {/* Grid pattern */}
          <div
            className="absolute inset-0 opacity-5"
            style={{
              backgroundImage: 'linear-gradient(rgba(108,99,255,0.4) 1px, transparent 1px), linear-gradient(90deg, rgba(108,99,255,0.4) 1px, transparent 1px)',
              backgroundSize: '60px 60px',
            }}
          />
        </div>

        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-24 pb-16">
          <div className="grid lg:grid-cols-2 gap-12 items-center">
            {/* Left Content */}
            <div>
              {/* Badge */}
              <motion.div
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.6 }}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-primary-500/15 border border-primary-500/30 text-primary-400 text-sm font-medium mb-6"
              >
                <span className="w-2 h-2 rounded-full bg-accent-green animate-pulse" />
                🚀 The #1 Student Skill Exchange Platform
              </motion.div>

              {/* Headline */}
              <motion.h1
                initial={{ opacity: 0, y: 30 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.7, delay: 0.1 }}
                className="text-5xl sm:text-6xl lg:text-7xl font-black leading-tight text-white mb-6"
              >
                Learn from
                <span className="block gradient-text">Peers.</span>
                <span className="block text-white">Grow Together.</span>
              </motion.h1>

              {/* Subheadline */}
              <motion.p
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.7, delay: 0.2 }}
                className="text-xl text-gray-300 mb-8 max-w-lg leading-relaxed"
              >
                Connect with college students to <strong className="text-white">teach what you know</strong> and
                {' '}<strong className="text-white">learn what you need</strong>. Book sessions, chat, and grow your skills.
              </motion.p>

              {/* Search Bar */}
              <motion.form
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.7, delay: 0.3 }}
                onSubmit={handleSearch}
                className="flex gap-3 mb-8"
              >
                <div className="flex-1 relative">
                  <span className="absolute left-4 top-1/2 -translate-y-1/2 text-lg">🔍</span>
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={e => setSearchQuery(e.target.value)}
                    placeholder="Search skills — React, DSA, UI/UX..."
                    className="w-full pl-12 pr-4 py-4 rounded-2xl bg-white/10 border border-white/20 text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-primary-500 backdrop-blur-sm text-sm"
                  />
                </div>
                <button type="submit" className="btn-primary px-6 py-4 rounded-2xl text-sm whitespace-nowrap">
                  Find Skills
                </button>
              </motion.form>

              {/* CTA Buttons */}
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.7, delay: 0.4 }}
                className="flex flex-wrap gap-3 mb-10"
              >
                <Link to="/signup" className="btn-primary text-base px-8 py-4 rounded-2xl">
                  🎓 Start Learning Free
                </Link>
                <Link to="/explore" className="btn-secondary text-base px-8 py-4 rounded-2xl border-white/30 text-white hover:bg-white/10">
                  🔍 Browse Skills
                </Link>
              </motion.div>

              {/* Social proof */}
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ duration: 0.7, delay: 0.5 }}
                className="flex items-center gap-4"
              >
                <div className="flex -space-x-3">
                  {MOCK_USERS.slice(0, 4).map((u, i) => (
                    <img
                      key={i}
                      src={u.photoURL}
                      alt={u.name}
                      className="w-9 h-9 rounded-full border-2 border-dark-900 object-cover"
                    />
                  ))}
                </div>
                <div>
                  <div className="flex items-center gap-1 text-yellow-400 text-sm">
                    {'★★★★★'}
                    <span className="text-white font-semibold ml-1">4.9/5</span>
                  </div>
                  <p className="text-gray-400 text-xs">from 2,400+ students</p>
                </div>
              </motion.div>
            </div>

            {/* Right - Floating Cards Illustration */}
            <div className="hidden lg:flex relative justify-center items-center h-[520px]">
              {/* Main Card */}
              <motion.div
                animate={{ y: [0, -12, 0] }}
                transition={{ duration: 5, repeat: Infinity, ease: 'easeInOut' }}
                className="absolute top-8 right-8 glass p-5 rounded-2xl w-64 shadow-2xl border border-white/20"
              >
                <div className="flex items-center gap-3 mb-3">
                  <img src="https://api.dicebear.com/7.x/avataaars/svg?seed=Aryan" className="w-10 h-10 rounded-full" alt="" />
                  <div>
                    <p className="text-white text-sm font-semibold">Aryan Sharma</p>
                    <p className="text-gray-400 text-xs">DSA Expert • IIT Delhi</p>
                  </div>
                </div>
                <div className="bg-primary-500/20 rounded-xl p-3 mb-3">
                  <p className="text-primary-300 text-xs font-semibold">Teaching: DSA & Algorithms</p>
                  <p className="text-gray-300 text-xs mt-1">32 sessions completed</p>
                </div>
                <div className="flex items-center justify-between">
                  <StarRating rating={4.8} size="sm" />
                  <span className="badge-primary text-xs">⭐ 4.8</span>
                </div>
              </motion.div>

              {/* Session Card */}
              <motion.div
                animate={{ y: [0, 10, 0] }}
                transition={{ duration: 6, repeat: Infinity, ease: 'easeInOut', delay: 1 }}
                className="absolute bottom-20 left-4 glass p-4 rounded-2xl w-56 shadow-xl border border-white/20"
              >
                <div className="flex items-center gap-2 mb-2">
                  <span className="w-8 h-8 rounded-lg bg-accent-green/20 flex items-center justify-center text-sm">✅</span>
                  <div>
                    <p className="text-white text-xs font-semibold">Session Booked!</p>
                    <p className="text-gray-400 text-xs">React.js • Today 4PM</p>
                  </div>
                </div>
                <div className="h-1.5 bg-dark-700 rounded-full overflow-hidden">
                  <div className="h-full w-3/4 bg-gradient-to-r from-primary-500 to-violet-500 rounded-full" />
                </div>
                <p className="text-xs text-gray-500 mt-1">75% progress</p>
              </motion.div>

              {/* Chat Card */}
              <motion.div
                animate={{ y: [0, -8, 0] }}
                transition={{ duration: 7, repeat: Infinity, ease: 'easeInOut', delay: 2 }}
                className="absolute top-40 left-0 glass p-4 rounded-2xl w-52 shadow-xl border border-white/20"
              >
                <p className="text-gray-400 text-xs mb-2 font-medium">💬 Live Chat</p>
                <div className="space-y-1.5">
                  <div className="bg-primary-500/30 rounded-xl rounded-tl-sm p-2.5 text-xs text-white">
                    Can you explain binary search?
                  </div>
                  <div className="bg-white/10 rounded-xl rounded-tr-sm p-2.5 text-xs text-gray-200 ml-4">
                    Sure! It's O(log n)... 🎯
                  </div>
                </div>
              </motion.div>

              {/* Badge Card */}
              <motion.div
                animate={{ rotate: [0, 5, 0, -5, 0] }}
                transition={{ duration: 8, repeat: Infinity, ease: 'easeInOut' }}
                className="absolute bottom-8 right-0 glass p-3 rounded-2xl shadow-xl border border-yellow-500/30"
              >
                <div className="flex items-center gap-2">
                  <span className="text-2xl">🏆</span>
                  <div>
                    <p className="text-yellow-400 text-xs font-bold">Top Mentor</p>
                    <p className="text-gray-400 text-xs">This Week!</p>
                  </div>
                </div>
              </motion.div>

              {/* Center Skill Icons */}
              <div className="absolute inset-0 flex items-center justify-center">
                <div className="relative w-40 h-40">
                  <div className="absolute inset-0 rounded-full bg-gradient-to-br from-primary-500/20 to-violet-500/20 border border-primary-500/30 animate-pulse-slow" />
                  <div className="absolute inset-4 rounded-full bg-gradient-to-br from-primary-500/30 to-violet-500/30 border border-primary-500/50" />
                  <div className="absolute inset-0 flex items-center justify-center">
                    <span className="text-5xl">🎓</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Scroll indicator */}
        <motion.div
          animate={{ y: [0, 8, 0] }}
          transition={{ duration: 2, repeat: Infinity }}
          className="absolute bottom-8 left-1/2 -translate-x-1/2 flex flex-col items-center gap-2 text-gray-500"
        >
          <span className="text-xs">Scroll to explore</span>
          <div className="w-5 h-8 rounded-full border-2 border-gray-600 flex items-center justify-center">
            <div className="w-1 h-2 rounded-full bg-primary-500 animate-bounce" />
          </div>
        </motion.div>
      </section>

      {/* ── STATS SECTION ───────────────────────────────────────────────────── */}
      <section className="py-16 bg-white dark:bg-dark-800 border-y border-gray-100 dark:border-white/5">
        <div className="max-w-6xl mx-auto px-4">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-8">
            {stats.map((stat, i) => (
              <FadeInSection key={i} delay={i * 0.1}>
                <div className="text-center">
                  <div className="text-4xl mb-2">{stat.icon}</div>
                  <div className="text-4xl font-black gradient-text">
                    {stat.value.toLocaleString()}{stat.suffix}
                  </div>
                  <p className="text-gray-500 dark:text-gray-400 mt-1 font-medium">{stat.label}</p>
                </div>
              </FadeInSection>
            ))}
          </div>
        </div>
      </section>

      {/* ── TRENDING SKILLS ─────────────────────────────────────────────────── */}
      <section className="py-20 bg-gray-50 dark:bg-dark-900">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <FadeInSection>
            <div className="text-center mb-12">
              <span className="badge-primary mb-3">🔥 Hot Right Now</span>
              <h2 className="section-title text-gray-900 dark:text-white mt-2">Trending Skills This Week</h2>
              <p className="section-subtitle mx-auto text-center">Stay ahead with the most in-demand skills across campuses</p>
            </div>
          </FadeInSection>
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
            {TRENDING_SKILLS.map((skill, i) => (
              <FadeInSection key={i} delay={i * 0.08}>
                <Link to={`/explore?search=${encodeURIComponent(skill.name)}`}>
                  <div className="glass-card-hover p-5 text-center group">
                    <span className="text-3xl mb-2 block">
                      {CATEGORY_ICONS[skill.category as any] || '⭐'}
                    </span>
                    <p className="font-semibold text-sm text-gray-900 dark:text-white mb-1">{skill.name}</p>
                    <p className="text-xs text-gray-500 dark:text-gray-400 mb-2">{skill.sessions} sessions</p>
                    <span className="badge-green text-xs">{skill.growth}</span>
                  </div>
                </Link>
              </FadeInSection>
            ))}
          </div>
        </div>
      </section>

      {/* ── HOW IT WORKS ────────────────────────────────────────────────────── */}
      <section className="py-20 bg-white dark:bg-dark-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <FadeInSection>
            <div className="text-center mb-16">
              <span className="badge-blue mb-3">✨ Simple Process</span>
              <h2 className="section-title text-gray-900 dark:text-white mt-2">How SkillSphere Works</h2>
              <p className="section-subtitle mx-auto text-center">Three steps to start your peer-learning journey</p>
            </div>
          </FadeInSection>
          <div className="grid md:grid-cols-3 gap-8 relative">
            {/* Connector Line */}
            <div className="hidden md:block absolute top-16 left-1/3 right-1/3 h-0.5 bg-gradient-to-r from-primary-500 to-violet-500 opacity-30" />
            {[
              { step: '01', icon: '👤', title: 'Create Your Profile', desc: 'Sign up, add your skills, and showcase what you can teach and what you want to learn.' },
              { step: '02', icon: '🔍', title: 'Discover & Connect', desc: 'Browse the skill marketplace, find the perfect mentor, and send a session request.' },
              { step: '03', icon: '🚀', title: 'Learn & Grow', desc: 'Book sessions, chat in real-time, complete learning goals, and earn achievement badges.' },
            ].map((item, i) => (
              <FadeInSection key={i} delay={i * 0.15}>
                <div className="relative text-center group">
                  <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-primary-500 to-violet-500 flex items-center justify-center text-3xl mx-auto mb-6 shadow-glow-primary group-hover:scale-110 transition-transform duration-300">
                    {item.icon}
                  </div>
                  <span className="text-xs font-bold text-primary-500 tracking-widest mb-2 block">{item.step}</span>
                  <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-3">{item.title}</h3>
                  <p className="text-gray-500 dark:text-gray-400 leading-relaxed">{item.desc}</p>
                </div>
              </FadeInSection>
            ))}
          </div>
        </div>
      </section>

      {/* ── SKILL CATEGORIES ────────────────────────────────────────────────── */}
      <section className="py-20 bg-gray-50 dark:bg-dark-900">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <FadeInSection>
            <div className="text-center mb-12">
              <span className="badge-orange mb-3">📚 All Categories</span>
              <h2 className="section-title text-gray-900 dark:text-white mt-2">Browse by Category</h2>
              <p className="section-subtitle mx-auto text-center">From coding to communication — find any skill you need</p>
            </div>
          </FadeInSection>
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
            {SKILL_CATEGORIES.slice(0, 10).map((cat, i) => (
              <FadeInSection key={cat} delay={i * 0.05}>
                <Link to={`/explore?category=${encodeURIComponent(cat)}`}>
                  <div className={`glass-card-hover p-5 text-center cursor-pointer group`}>
                    <div className={`w-12 h-12 rounded-xl bg-gradient-to-br ${CATEGORY_COLORS[cat]} flex items-center justify-center text-2xl mx-auto mb-3 shadow-md group-hover:scale-110 transition-transform duration-200`}>
                      {CATEGORY_ICONS[cat]}
                    </div>
                    <p className="font-semibold text-sm text-gray-900 dark:text-white">{cat}</p>
                  </div>
                </Link>
              </FadeInSection>
            ))}
          </div>
          <FadeInSection delay={0.3}>
            <div className="text-center mt-8">
              <Link to="/explore" className="btn-secondary">
                View All Categories →
              </Link>
            </div>
          </FadeInSection>
        </div>
      </section>

      {/* ── TOP MENTORS ─────────────────────────────────────────────────────── */}
      <section className="py-20 bg-white dark:bg-dark-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <FadeInSection>
            <div className="flex items-end justify-between mb-12">
              <div>
                <span className="badge-primary mb-3">🌟 Community Stars</span>
                <h2 className="section-title text-gray-900 dark:text-white mt-2">Top Mentors This Week</h2>
                <p className="section-subtitle">Highly rated students ready to help you grow</p>
              </div>
              <Link to="/explore" className="hidden md:block btn-secondary text-sm">
                View All →
              </Link>
            </div>
          </FadeInSection>
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {MOCK_USERS.slice(0, 6).map((user, i) => (
              <FadeInSection key={user.id} delay={i * 0.1}>
                <div className="glass-card-hover p-6 group">
                  {/* Header */}
                  <div className="flex items-start gap-4 mb-4">
                    <div className="relative">
                      <img
                        src={user.photoURL}
                        alt={user.name}
                        className="w-16 h-16 rounded-2xl border-2 border-primary-500/30 group-hover:border-primary-500 transition-colors object-cover"
                      />
                      {user.isVerified && (
                        <span className="absolute -bottom-1 -right-1 w-6 h-6 rounded-full bg-primary-500 border-2 border-white dark:border-dark-800 flex items-center justify-center text-xs">✓</span>
                      )}
                    </div>
                    <div className="flex-1 min-w-0">
                      <h3 className="font-bold text-gray-900 dark:text-white truncate group-hover:text-primary-500 transition-colors">
                        {user.name}
                      </h3>
                      <p className="text-sm text-gray-500 dark:text-gray-400 truncate">{user.college}</p>
                      <p className="text-xs text-gray-400">{user.branch} • {user.year}</p>
                    </div>
                    <div className="text-right">
                      <div className="text-lg font-bold text-primary-500">{user.rating}</div>
                      <StarRating rating={user.rating || 0} size="sm" />
                    </div>
                  </div>

                  {/* Bio */}
                  <p className="text-sm text-gray-500 dark:text-gray-400 line-clamp-2 mb-4">{user.bio}</p>

                  {/* Skills */}
                  <div className="flex flex-wrap gap-1.5 mb-4">
                    {(user.skillsTeach || []).slice(0, 3).map(skill => (
                      <span key={skill} className="badge-primary text-xs">{skill}</span>
                    ))}
                    {(user.skillsTeach?.length || 0) > 3 && (
                      <span className="badge text-xs bg-gray-100 dark:bg-white/10 text-gray-500">+{(user.skillsTeach?.length || 0) - 3}</span>
                    )}
                  </div>

                  {/* Stats */}
                  <div className="flex items-center justify-between pt-4 border-t border-gray-100 dark:border-white/10">
                    <div className="text-center">
                      <p className="text-lg font-bold text-gray-900 dark:text-white">{user.sessionsCompleted}</p>
                      <p className="text-xs text-gray-500">Sessions</p>
                    </div>
                    <div className="text-center">
                      <p className="text-lg font-bold text-gray-900 dark:text-white">{user.totalRatings}</p>
                      <p className="text-xs text-gray-500">Reviews</p>
                    </div>
                    <Link
                      to={`/booking/${user.id}`}
                      className="btn-primary text-xs px-4 py-2 rounded-xl"
                    >
                      Book Session
                    </Link>
                  </div>
                </div>
              </FadeInSection>
            ))}
          </div>
        </div>
      </section>

      {/* ── TESTIMONIALS ────────────────────────────────────────────────────── */}
      <section className="py-20 bg-gradient-to-br from-dark-900 via-dark-800 to-dark-900 relative overflow-hidden">
        <div className="absolute inset-0 pointer-events-none">
          <div className="absolute top-0 left-1/4 w-72 h-72 rounded-full bg-primary-500/10 blur-3xl" />
          <div className="absolute bottom-0 right-1/4 w-72 h-72 rounded-full bg-violet-500/10 blur-3xl" />
        </div>
        <div className="relative max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <FadeInSection>
            <span className="badge-primary mb-4">💬 Student Stories</span>
            <h2 className="section-title text-white mt-2 mb-12">What Students Say</h2>
          </FadeInSection>

          <div className="relative">
            {MOCK_TESTIMONIALS.map((t, i) => (
              <motion.div
                key={t.id}
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: activeTestimonial === i ? 1 : 0, scale: activeTestimonial === i ? 1 : 0.95 }}
                transition={{ duration: 0.5 }}
                className={`${activeTestimonial === i ? 'block' : 'hidden'}`}
              >
                <div className="glass p-8 rounded-3xl border border-white/20 mb-8">
                  <div className="text-5xl mb-4 opacity-50">"</div>
                  <p className="text-xl text-gray-200 leading-relaxed mb-6">{t.text}</p>
                  <div className="flex items-center justify-center gap-3">
                    <img src={t.photo} alt={t.name} className="w-12 h-12 rounded-full border-2 border-primary-500/50" />
                    <div className="text-left">
                      <p className="font-semibold text-white">{t.name}</p>
                      <p className="text-sm text-gray-400">{t.college} • {t.skill}</p>
                    </div>
                    <StarRating rating={t.stars} />
                  </div>
                </div>
              </motion.div>
            ))}

            {/* Dots */}
            <div className="flex items-center justify-center gap-2">
              {MOCK_TESTIMONIALS.map((_, i) => (
                <button
                  key={i}
                  onClick={() => setActiveTestimonial(i)}
                  className={`w-2.5 h-2.5 rounded-full transition-all duration-300 ${i === activeTestimonial ? 'bg-primary-500 w-8' : 'bg-gray-600 hover:bg-gray-500'}`}
                />
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* ── CTA SECTION ─────────────────────────────────────────────────────── */}
      <section className="py-24 bg-gradient-to-r from-primary-600 via-violet-600 to-primary-700 relative overflow-hidden">
        <div className="absolute inset-0 pointer-events-none">
          <div className="absolute inset-0 opacity-10"
            style={{
              backgroundImage: 'radial-gradient(circle at 20% 80%, white 1px, transparent 1px), radial-gradient(circle at 80% 20%, white 1px, transparent 1px)',
              backgroundSize: '40px 40px',
            }}
          />
        </div>
        <div className="relative max-w-4xl mx-auto px-4 text-center">
          <FadeInSection>
            <h2 className="text-4xl md:text-5xl font-black text-white mb-6">
              Ready to Start Your<br />Learning Journey?
            </h2>
            <p className="text-xl text-white/80 mb-10 max-w-2xl mx-auto">
              Join 12,000+ students already learning from each other. Teach what you know, learn what you need.
            </p>
            <div className="flex flex-wrap gap-4 justify-center">
              <Link
                to="/signup"
                className="bg-white text-primary-600 font-bold px-10 py-5 rounded-2xl text-lg hover:bg-gray-50 transition-all duration-200 shadow-2xl hover:shadow-white/20 hover:-translate-y-1 active:scale-95"
              >
                🎓 Join Free Today
              </Link>
              <Link
                to="/explore"
                className="border-2 border-white/50 text-white font-bold px-10 py-5 rounded-2xl text-lg hover:bg-white/10 transition-all duration-200 hover:-translate-y-1 active:scale-95"
              >
                🔍 Explore Skills
              </Link>
            </div>
          </FadeInSection>
        </div>
      </section>

      {/* ── FOOTER ──────────────────────────────────────────────────────────── */}
      <footer className="bg-dark-900 border-t border-white/10 py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-8 mb-12">
            <div>
              <div className="flex items-center gap-2.5 mb-4">
                <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-primary-500 to-violet-500 flex items-center justify-center">
                  <span className="text-lg">🌐</span>
                </div>
                <span className="text-xl font-bold gradient-text">SkillSphere</span>
              </div>
              <p className="text-gray-400 text-sm leading-relaxed mb-4">
                The student skill exchange platform. Learn from peers, teach what you know.
              </p>
              <div className="flex gap-3">
                {['🐦', '💼', '📸', '📺'].map((icon, i) => (
                  <button key={i} className="w-9 h-9 rounded-xl bg-white/10 flex items-center justify-center hover:bg-primary-500/20 transition-colors text-sm">
                    {icon}
                  </button>
                ))}
              </div>
            </div>
            {[
              { title: 'Platform', links: ['Explore Skills', 'Find Mentors', 'Book Sessions', 'Chat'] },
              { title: 'Company', links: ['About Us', 'Blog', 'Careers', 'Contact'] },
              { title: 'Support', links: ['Help Center', 'Privacy Policy', 'Terms of Service', 'Safety'] },
            ].map(col => (
              <div key={col.title}>
                <h4 className="font-semibold text-white mb-4">{col.title}</h4>
                <ul className="space-y-2">
                  {col.links.map(link => (
                    <li key={link}>
                      <a href="#" className="text-gray-400 text-sm hover:text-primary-400 transition-colors">{link}</a>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
          <div className="border-t border-white/10 pt-8 flex flex-col sm:flex-row items-center justify-between gap-4">
            <p className="text-gray-500 text-sm">© 2024 SkillSphere. Built with ❤️ for students.</p>
            <p className="text-gray-500 text-sm">Made with React, Firebase & Framer Motion</p>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default LandingPage;
