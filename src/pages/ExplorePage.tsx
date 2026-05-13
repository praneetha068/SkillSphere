// Explore / Skill Marketplace Page
import React, { useState, useEffect } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import SkillCard from '../components/skills/SkillCard';
import { MOCK_SKILLS, MOCK_USERS } from '../utils/mockData';
import { SKILL_CATEGORIES, CATEGORY_ICONS, CATEGORY_COLORS, EXPERIENCE_LEVELS } from '../utils/types';
import { getSkills, addSkillListing } from '../firebase/firestoreService';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';

const ExplorePage = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const { currentUser, userProfile } = useAuth();
  const [skills, setSkills] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState(searchParams.get('search') || '');
  const [category, setCategory] = useState(searchParams.get('category') || '');
  const [expLevel, setExpLevel] = useState('');
  const [priceType, setPriceType] = useState('');
  const [sortBy, setSortBy] = useState('rating');
  const [showAddModal, setShowAddModal] = useState(false);
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [addForm, setAddForm] = useState({
    title: '', description: '', category: 'Programming', tags: '',
    experienceLevel: 'Intermediate', priceType: 'free', sessionDuration: 60,
  });
  const [addLoading, setAddLoading] = useState(false);

  useEffect(() => {
    const loadSkills = async () => {
      setLoading(true);
      try {
        const fetched = await getSkills();
        setSkills(fetched.length ? fetched : MOCK_SKILLS as any[]);
      } catch {
        setSkills(MOCK_SKILLS as any[]);
      }
      setLoading(false);
    };
    loadSkills();
  }, []);

  // Filter & sort logic
  const filtered = skills
    .filter(s => {
      if (search && !s.title?.toLowerCase().includes(search.toLowerCase()) &&
        !s.description?.toLowerCase().includes(search.toLowerCase()) &&
        !(s.tags || []).some((t: string) => t.toLowerCase().includes(search.toLowerCase()))) return false;
      if (category && s.category !== category) return false;
      if (expLevel && s.experienceLevel !== expLevel) return false;
      if (priceType && s.priceType !== priceType) return false;
      return true;
    })
    .sort((a, b) => {
      if (sortBy === 'rating') return (b.userRating || 0) - (a.userRating || 0);
      if (sortBy === 'newest') return 0;
      return 0;
    });

  const handleAddSkill = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentUser || !userProfile) { toast.error('Login required'); return; }
    setAddLoading(true);
    try {
      await addSkillListing({
        ...addForm,
        tags: addForm.tags.split(',').map(t => t.trim()).filter(Boolean),
        userId: currentUser.uid,
        userName: userProfile.name,
        userPhoto: userProfile.photoURL,
        userRating: userProfile.rating,
        sessionDuration: Number(addForm.sessionDuration),
      });
      toast.success('Skill listed successfully! 🎉');
      setShowAddModal(false);
      // Refresh
      const fetched = await getSkills();
      setSkills(fetched.length ? fetched : MOCK_SKILLS as any[]);
    } catch {
      toast.error('Failed to add skill. Try again.');
    } finally {
      setAddLoading(false);
    }
  };

  return (
    <div className="page-container bg-gray-50 dark:bg-dark-900">
      <div className="content-container">
        {/* ── Header ── */}
        <div className="mb-8">
          <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }}>
            <h1 className="text-3xl font-black text-gray-900 dark:text-white mb-2">
              🔍 Explore Skills
            </h1>
            <p className="text-gray-500 dark:text-gray-400">
              Discover {skills.length}+ skills taught by fellow students across campuses
            </p>
          </motion.div>
        </div>

        {/* ── Search & Filter Bar ── */}
        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}
          className="glass-card p-5 mb-6">
          <div className="flex flex-col lg:flex-row gap-4">
            {/* Search */}
            <div className="flex-1 relative">
              <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400">🔍</span>
              <input
                type="text"
                value={search}
                onChange={e => setSearch(e.target.value)}
                placeholder="Search skills, topics, or tags..."
                className="input-field pl-10 w-full"
              />
            </div>
            {/* Category */}
            <select value={category} onChange={e => setCategory(e.target.value)} className="input-field lg:w-44">
              <option value="">All Categories</option>
              {SKILL_CATEGORIES.map(c => <option key={c} value={c}>{CATEGORY_ICONS[c]} {c}</option>)}
            </select>
            {/* Level */}
            <select value={expLevel} onChange={e => setExpLevel(e.target.value)} className="input-field lg:w-40">
              <option value="">All Levels</option>
              {EXPERIENCE_LEVELS.map(l => <option key={l} value={l}>{l}</option>)}
            </select>
            {/* Price */}
            <select value={priceType} onChange={e => setPriceType(e.target.value)} className="input-field lg:w-36">
              <option value="">All Types</option>
              <option value="free">🆓 Free</option>
              <option value="exchange">🔄 Exchange</option>
            </select>
            {/* Sort */}
            <select value={sortBy} onChange={e => setSortBy(e.target.value)} className="input-field lg:w-36">
              <option value="rating">⭐ Top Rated</option>
              <option value="newest">🆕 Newest</option>
            </select>
            <button onClick={() => setShowAddModal(true)} className="btn-primary whitespace-nowrap">
              + Add Skill
            </button>
          </div>
        </motion.div>

        {/* ── Category Quick Filters ── */}
        <div className="flex gap-2 overflow-x-auto pb-2 mb-6 scrollbar-thin">
          <button
            onClick={() => setCategory('')}
            className={`flex-shrink-0 px-4 py-2 rounded-xl text-sm font-medium transition-all ${!category ? 'bg-primary-500 text-white shadow-glow-primary' : 'bg-white dark:bg-white/10 text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-white/15'}`}
          >
            All ({skills.length})
          </button>
          {SKILL_CATEGORIES.slice(0, 8).map(cat => {
            const count = skills.filter(s => s.category === cat).length;
            return (
              <button
                key={cat}
                onClick={() => setCategory(category === cat ? '' : cat)}
                className={`flex-shrink-0 flex items-center gap-1.5 px-4 py-2 rounded-xl text-sm font-medium transition-all ${category === cat ? 'bg-primary-500 text-white shadow-glow-primary' : 'bg-white dark:bg-white/10 text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-white/15'}`}
              >
                {CATEGORY_ICONS[cat]} {cat} {count > 0 && <span className="opacity-70">({count})</span>}
              </button>
            );
          })}
        </div>

        {/* ── Results Header ── */}
        <div className="flex items-center justify-between mb-5">
          <p className="text-gray-500 dark:text-gray-400 text-sm">
            Showing <strong className="text-gray-900 dark:text-white">{filtered.length}</strong> skills
            {search && <> for "<strong className="text-primary-500">{search}</strong>"</>}
            {category && <> in <strong className="text-primary-500">{category}</strong></>}
          </p>
          <div className="flex items-center gap-2">
            <button onClick={() => setViewMode('grid')} className={`w-8 h-8 rounded-lg flex items-center justify-center text-sm transition-colors ${viewMode === 'grid' ? 'bg-primary-500 text-white' : 'bg-white dark:bg-white/10 text-gray-500'}`}>⊞</button>
            <button onClick={() => setViewMode('list')} className={`w-8 h-8 rounded-lg flex items-center justify-center text-sm transition-colors ${viewMode === 'list' ? 'bg-primary-500 text-white' : 'bg-white dark:bg-white/10 text-gray-500'}`}>☰</button>
          </div>
        </div>

        {/* ── Skills Grid ── */}
        {loading ? (
          <div className={`grid gap-5 ${viewMode === 'grid' ? 'sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4' : 'grid-cols-1'}`}>
            {Array(8).fill(0).map((_, i) => (
              <div key={i} className="glass-card p-5 h-64 skeleton rounded-2xl" />
            ))}
          </div>
        ) : filtered.length === 0 ? (
          <div className="text-center py-20">
            <div className="text-6xl mb-4">🔍</div>
            <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-2">No skills found</h3>
            <p className="text-gray-500 mb-6">Try adjusting your filters or search terms</p>
            <button onClick={() => { setSearch(''); setCategory(''); setExpLevel(''); setPriceType(''); }} className="btn-primary">
              Clear Filters
            </button>
          </div>
        ) : (
          <div className={`grid gap-5 ${viewMode === 'grid' ? 'sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4' : 'grid-cols-1'}`}>
            {filtered.map((skill, i) => (
              viewMode === 'grid' ? (
                <SkillCard key={skill.id} skill={skill} index={i} />
              ) : (
                <motion.div
                  key={skill.id}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: i * 0.04 }}
                  className="glass-card p-5 flex items-center gap-5 group hover:shadow-card-hover hover:-translate-y-0.5 transition-all duration-300"
                >
                  <div className={`w-14 h-14 rounded-xl bg-gradient-to-br ${CATEGORY_COLORS[skill.category] || 'from-gray-500 to-slate-600'} flex items-center justify-center text-2xl flex-shrink-0`}>
                    {CATEGORY_ICONS[skill.category] || '⭐'}
                  </div>
                  <div className="flex-1 min-w-0">
                    <h3 className="font-bold text-gray-900 dark:text-white truncate group-hover:text-primary-500 transition-colors">{skill.title}</h3>
                    <p className="text-sm text-gray-500 truncate">{skill.description}</p>
                    <div className="flex items-center gap-2 mt-1">
                      <span className="badge-primary text-xs">{skill.category}</span>
                      <span className="badge-blue text-xs">{skill.experienceLevel}</span>
                      <span className={`text-xs ${skill.priceType === 'free' ? 'badge-green' : 'badge-orange'}`}>
                        {skill.priceType === 'free' ? '🆓 Free' : '🔄 Exchange'}
                      </span>
                    </div>
                  </div>
                  <div className="flex items-center gap-4 flex-shrink-0">
                    <div className="text-center hidden sm:block">
                      <p className="font-bold text-primary-500">{skill.userRating?.toFixed(1) || '4.5'}</p>
                      <p className="text-xs text-gray-500">Rating</p>
                    </div>
                    <Link to={`/booking/${skill.userId}`} className="btn-primary text-xs px-4 py-2">Book</Link>
                  </div>
                </motion.div>
              )
            ))}
          </div>
        )}
      </div>

      {/* ── Add Skill Modal ── */}
      <AnimatePresence>
        {showAddModal && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm"
            onClick={e => e.target === e.currentTarget && setShowAddModal(false)}
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.9, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 20 }}
              className="glass-card p-8 w-full max-w-lg max-h-[90vh] overflow-y-auto"
            >
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-xl font-bold text-gray-900 dark:text-white">➕ Add a Skill Listing</h2>
                <button onClick={() => setShowAddModal(false)} className="w-8 h-8 rounded-full flex items-center justify-center hover:bg-gray-100 dark:hover:bg-white/10 text-gray-500">✕</button>
              </div>
              <form onSubmit={handleAddSkill} className="space-y-4">
                <div>
                  <label className="label">Skill Title *</label>
                  <input required value={addForm.title} onChange={e => setAddForm(p => ({ ...p, title: e.target.value }))}
                    placeholder="e.g. Full-Stack Web Development with React" className="input-field" />
                </div>
                <div>
                  <label className="label">Description *</label>
                  <textarea required value={addForm.description} onChange={e => setAddForm(p => ({ ...p, description: e.target.value }))}
                    placeholder="Describe what you'll teach and what students will learn..." rows={3} className="input-field resize-none" />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="label">Category *</label>
                    <select value={addForm.category} onChange={e => setAddForm(p => ({ ...p, category: e.target.value }))} className="input-field">
                      {SKILL_CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
                    </select>
                  </div>
                  <div>
                    <label className="label">Level</label>
                    <select value={addForm.experienceLevel} onChange={e => setAddForm(p => ({ ...p, experienceLevel: e.target.value }))} className="input-field">
                      {EXPERIENCE_LEVELS.map(l => <option key={l} value={l}>{l}</option>)}
                    </select>
                  </div>
                  <div>
                    <label className="label">Type</label>
                    <select value={addForm.priceType} onChange={e => setAddForm(p => ({ ...p, priceType: e.target.value }))} className="input-field">
                      <option value="free">🆓 Free</option>
                      <option value="exchange">🔄 Skill Exchange</option>
                    </select>
                  </div>
                  <div>
                    <label className="label">Duration (mins)</label>
                    <select value={addForm.sessionDuration} onChange={e => setAddForm(p => ({ ...p, sessionDuration: Number(e.target.value) }))} className="input-field">
                      {[30, 45, 60, 90, 120].map(d => <option key={d} value={d}>{d} min</option>)}
                    </select>
                  </div>
                </div>
                <div>
                  <label className="label">Tags (comma-separated)</label>
                  <input value={addForm.tags} onChange={e => setAddForm(p => ({ ...p, tags: e.target.value }))}
                    placeholder="React, Node.js, REST API, MongoDB" className="input-field" />
                </div>
                <div className="flex gap-3 pt-2">
                  <button type="button" onClick={() => setShowAddModal(false)} className="btn-secondary flex-1">Cancel</button>
                  <button type="submit" disabled={addLoading} className="btn-primary flex-1">
                    {addLoading ? <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin mx-auto" /> : '🚀 Publish Skill'}
                  </button>
                </div>
              </form>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default ExplorePage;
