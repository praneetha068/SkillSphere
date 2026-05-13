// Booking Page - Session booking and management
import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { useAuth } from '../context/AuthContext';
import { createSession, getSessionsByUser, updateSessionStatus, getUserById, addReview } from '../firebase/firestoreService';
import StarRating from '../components/common/StarRating';
import toast from 'react-hot-toast';
import { MOCK_USERS } from '../utils/mockData';

const TIMES = ['09:00 AM','10:00 AM','11:00 AM','12:00 PM','01:00 PM','02:00 PM','03:00 PM','04:00 PM','05:00 PM','06:00 PM','07:00 PM','08:00 PM'];

const BookingPage = () => {
  const { uid: mentorUid } = useParams();
  const { currentUser, userProfile } = useAuth();
  const [mentor, setMentor] = useState<any>(null);
  const [sessions, setSessions] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<'book' | 'upcoming' | 'history'>('book');
  const [bookingForm, setBookingForm] = useState({ date: '', time: '', notes: '' });
  const [bookLoading, setBookLoading] = useState(false);
  const [reviewModal, setReviewModal] = useState<any>(null);
  const [reviewForm, setReviewForm] = useState({ stars: 5, feedback: '' });
  const [reviewLoading, setReviewLoading] = useState(false);

  useEffect(() => {
    const load = async () => {
      setLoading(true);
      try {
        if (mentorUid) {
          const u = await getUserById(mentorUid);
          setMentor(u || MOCK_USERS.find(m => m.id === mentorUid) || MOCK_USERS[0]);
        }
        if (currentUser) {
          const s = await getSessionsByUser(currentUser.uid);
          setSessions(s);
        }
      } catch {
        if (mentorUid) setMentor(MOCK_USERS.find(m => m.id === mentorUid) || MOCK_USERS[0]);
        setSessions([]);
      }
      setLoading(false);
    };
    load();
  }, [mentorUid, currentUser]);

  const handleBook = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentUser || !mentor) return;
    if (!bookingForm.date || !bookingForm.time) { toast.error('Please select date and time'); return; }
    setBookLoading(true);
    try {
      await createSession({
        mentorId: mentor.uid || mentor.id,
        mentorName: mentor.name,
        mentorPhoto: mentor.photoURL,
        learnerId: currentUser.uid,
        learnerName: userProfile?.name || currentUser.displayName || '',
        learnerPhoto: userProfile?.photoURL || currentUser.photoURL || '',
        skillTitle: 'Skill Session',
        date: bookingForm.date,
        time: bookingForm.time,
        duration: 60,
        notes: bookingForm.notes,
        meetLink: '',
      });
      toast.success('Session request sent! 🎉');
      setBookingForm({ date: '', time: '', notes: '' });
      const s = await getSessionsByUser(currentUser.uid);
      setSessions(s);
      setActiveTab('upcoming');
    } catch {
      toast.error('Booking failed. Please try again.');
    } finally {
      setBookLoading(false);
    }
  };

  const handleStatusUpdate = async (sessionId: string, status: string) => {
    try {
      await updateSessionStatus(sessionId, status);
      setSessions(p => p.map(s => s.id === sessionId ? { ...s, status } : s));
      toast.success(`Session ${status}!`);
    } catch {
      toast.error('Update failed.');
    }
  };

  const handleReviewSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentUser || !reviewModal) return;
    setReviewLoading(true);
    try {
      await addReview({
        reviewerId: currentUser.uid,
        reviewerName: userProfile?.name || '',
        reviewerPhoto: userProfile?.photoURL || '',
        mentorId: reviewModal.mentorId,
        sessionId: reviewModal.id,
        stars: reviewForm.stars,
        feedback: reviewForm.feedback,
      });
      toast.success('Review submitted! ⭐');
      setReviewModal(null);
      setReviewForm({ stars: 5, feedback: '' });
    } catch {
      toast.error('Failed to submit review.');
    } finally {
      setReviewLoading(false);
    }
  };

  const mockSessions = [
    { id: 'm1', skillTitle: 'React Advanced Hooks', mentorName: 'Aryan Sharma', mentorPhoto: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Aryan', mentorId: '1', learnerId: currentUser?.uid, date: '2024-01-25', time: '04:00 PM', status: 'pending', notes: 'Focus on useCallback and useMemo' },
    { id: 'm2', skillTitle: 'UI/UX with Figma', mentorName: 'Priya Patel', mentorPhoto: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Priya', mentorId: '2', learnerId: currentUser?.uid, date: '2024-01-22', time: '11:00 AM', status: 'accepted', notes: 'Design systems & component libraries', meetLink: 'https://meet.google.com/abc-defg-hij' },
    { id: 'm3', skillTitle: 'DSA Interview Prep', mentorName: 'Rahul Gupta', mentorPhoto: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Rahul', mentorId: '3', learnerId: currentUser?.uid, date: '2024-01-15', time: '03:00 PM', status: 'completed', notes: 'Trees and graphs problems' },
    { id: 'm4', skillTitle: 'Communication Skills', mentorName: 'Sneha Reddy', mentorPhoto: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Sneha', mentorId: '4', learnerId: currentUser?.uid, date: '2024-01-10', time: '05:00 PM', status: 'completed', notes: 'Mock HR interview' },
  ];

  const allSessions = sessions.length ? sessions : mockSessions;
  const upcomingSessions = allSessions.filter(s => ['pending', 'accepted'].includes(s.status));
  const historySessions = allSessions.filter(s => ['completed', 'rejected', 'cancelled'].includes(s.status));

  const getStatusConfig = (status: string) => ({
    pending: { class: 'badge-orange', label: '⏳ Pending', icon: '⏳' },
    accepted: { class: 'badge-green', label: '✅ Confirmed', icon: '✅' },
    rejected: { class: 'badge-red', label: '❌ Declined', icon: '❌' },
    completed: { class: 'badge-blue', label: '🎓 Completed', icon: '🎓' },
    cancelled: { class: 'badge-red', label: '🚫 Cancelled', icon: '🚫' },
  })[status] || { class: 'badge-primary', label: status, icon: '📅' };

  const today = new Date().toISOString().split('T')[0];

  return (
    <div className="page-container bg-gray-50 dark:bg-dark-900">
      <div className="content-container max-w-5xl">
        {/* Header */}
        <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} className="mb-8">
          <h1 className="text-3xl font-black text-gray-900 dark:text-white mb-2">📅 Sessions</h1>
          <p className="text-gray-500 dark:text-gray-400">Book, manage, and track your learning sessions</p>
        </motion.div>

        {/* Tabs */}
        <div className="flex gap-2 mb-6 glass-card p-1 w-fit">
          {[
            { key: 'book', label: mentorUid ? '📅 Book Session' : '🔍 Find & Book', icon: '📅' },
            { key: 'upcoming', label: `Upcoming (${upcomingSessions.length})`, icon: '⏰' },
            { key: 'history', label: `History (${historySessions.length})`, icon: '📋' },
          ].map(tab => (
            <button key={tab.key} onClick={() => setActiveTab(tab.key as any)}
              className={`px-5 py-2.5 rounded-xl text-sm font-medium transition-all ${activeTab === tab.key ? 'bg-gradient-to-r from-primary-500 to-violet-500 text-white' : 'text-gray-500 dark:text-gray-400 hover:text-gray-800 dark:hover:text-white'}`}>
              {tab.label}
            </button>
          ))}
        </div>

        {/* ── BOOK TAB ── */}
        {activeTab === 'book' && (
          <div className="grid lg:grid-cols-2 gap-6">
            {/* Mentor Card */}
            {mentor ? (
              <motion.div initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} className="glass-card p-6">
                <h2 className="font-bold text-gray-900 dark:text-white mb-5">👤 Your Mentor</h2>
                <div className="flex items-start gap-4 mb-5">
                  <img src={mentor.photoURL || `https://api.dicebear.com/7.x/avataaars/svg?seed=${mentor.uid}`} alt={mentor.name}
                    className="w-16 h-16 rounded-2xl border-2 border-primary-500/40 object-cover" />
                  <div className="flex-1">
                    <h3 className="font-bold text-lg text-gray-900 dark:text-white">{mentor.name}</h3>
                    <p className="text-gray-500 text-sm">{mentor.college}</p>
                    <p className="text-gray-400 text-xs">{mentor.branch} • {mentor.year}</p>
                    <div className="flex items-center gap-2 mt-1">
                      <StarRating rating={mentor.rating || 0} size="sm" />
                      <span className="text-sm font-semibold text-gray-700 dark:text-gray-200">{mentor.rating?.toFixed(1) || '4.5'}</span>
                    </div>
                  </div>
                </div>
                <div className="space-y-3">
                  <div>
                    <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-1.5">Teaches</p>
                    <div className="flex flex-wrap gap-1.5">
                      {(mentor.skillsTeach || []).map((s: string) => (
                        <span key={s} className="badge-primary text-xs">{s}</span>
                      ))}
                    </div>
                  </div>
                  <div className="grid grid-cols-3 gap-3 pt-3 border-t border-gray-100 dark:border-white/10">
                    {[
                      { label: 'Sessions', val: mentor.sessionsCompleted || 0 },
                      { label: 'Reviews', val: mentor.totalRatings || 0 },
                      { label: 'Rating', val: mentor.rating?.toFixed(1) || '0.0' },
                    ].map(s => (
                      <div key={s.label} className="text-center">
                        <p className="font-black text-primary-500 text-xl">{s.val}</p>
                        <p className="text-xs text-gray-500">{s.label}</p>
                      </div>
                    ))}
                  </div>
                </div>
              </motion.div>
            ) : (
              <motion.div initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} className="glass-card p-6">
                <h2 className="font-bold text-gray-900 dark:text-white mb-4">🌟 Top Available Mentors</h2>
                <div className="space-y-3">
                  {MOCK_USERS.slice(0, 4).map(u => (
                    <Link key={u.id} to={`/booking/${u.id}`} className="flex items-center gap-3 p-3 rounded-xl hover:bg-primary-500/10 transition-colors group">
                      <img src={u.photoURL} alt={u.name} className="w-10 h-10 rounded-xl" />
                      <div className="flex-1 min-w-0">
                        <p className="font-semibold text-sm text-gray-900 dark:text-white truncate group-hover:text-primary-500">{u.name}</p>
                        <p className="text-xs text-gray-500 truncate">{(u.skillsTeach || []).slice(0, 2).join(', ')}</p>
                      </div>
                      <div className="flex items-center gap-1">
                        <span className="text-yellow-400 text-sm">★</span>
                        <span className="text-sm font-semibold text-gray-700 dark:text-gray-200">{u.rating}</span>
                      </div>
                    </Link>
                  ))}
                </div>
                <Link to="/explore" className="btn-primary w-full mt-4 text-sm">Explore All Mentors →</Link>
              </motion.div>
            )}

            {/* Booking Form */}
            <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} className="glass-card p-6">
              <h2 className="font-bold text-gray-900 dark:text-white mb-5">
                {mentor ? `📅 Book with ${mentor.name?.split(' ')[0]}` : '📅 Book a Session'}
              </h2>
              <form onSubmit={handleBook} className="space-y-5">
                <div>
                  <label className="label">Select Date *</label>
                  <input type="date" min={today} value={bookingForm.date}
                    onChange={e => setBookingForm(p => ({ ...p, date: e.target.value }))}
                    className="input-field" required />
                </div>
                <div>
                  <label className="label">Select Time *</label>
                  <div className="grid grid-cols-3 gap-2">
                    {TIMES.map(t => (
                      <button type="button" key={t}
                        onClick={() => setBookingForm(p => ({ ...p, time: t }))}
                        className={`py-2 rounded-xl text-xs font-medium transition-all ${bookingForm.time === t ? 'bg-primary-500 text-white shadow-glow-primary' : 'bg-gray-100 dark:bg-white/10 text-gray-600 dark:text-gray-300 hover:bg-primary-500/20 hover:text-primary-500'}`}>
                        {t}
                      </button>
                    ))}
                  </div>
                </div>
                <div>
                  <label className="label">Session Notes (optional)</label>
                  <textarea value={bookingForm.notes} onChange={e => setBookingForm(p => ({ ...p, notes: e.target.value }))}
                    placeholder="What topics would you like to cover? Any specific questions?"
                    rows={3} className="input-field resize-none" />
                </div>
                <div className="bg-gray-50 dark:bg-white/5 rounded-xl p-4 text-sm space-y-1.5">
                  <div className="flex justify-between"><span className="text-gray-500">Duration</span><span className="font-medium text-gray-900 dark:text-white">60 minutes</span></div>
                  <div className="flex justify-between"><span className="text-gray-500">Type</span><span className="badge-green text-xs">🆓 Free / Exchange</span></div>
                  <div className="flex justify-between"><span className="text-gray-500">Platform</span><span className="font-medium text-gray-900 dark:text-white">Google Meet</span></div>
                </div>
                <button type="submit" disabled={bookLoading || !mentor} className="btn-primary w-full py-3.5">
                  {bookLoading ? <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin mx-auto" /> : '🚀 Send Booking Request'}
                </button>
                {!mentor && <p className="text-center text-xs text-gray-500">Select a mentor from the left to book</p>}
              </form>
            </motion.div>
          </div>
        )}

        {/* ── UPCOMING TAB ── */}
        {activeTab === 'upcoming' && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-4">
            {upcomingSessions.length === 0 ? (
              <div className="text-center py-20">
                <div className="text-6xl mb-4">📅</div>
                <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-2">No upcoming sessions</h3>
                <p className="text-gray-500 mb-6">Book your first session to start learning!</p>
                <button onClick={() => setActiveTab('book')} className="btn-primary">Book a Session →</button>
              </div>
            ) : upcomingSessions.map(session => {
              const config = getStatusConfig(session.status);
              const isMentor = session.mentorId === currentUser?.uid;
              return (
                <motion.div key={session.id} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}
                  className="glass-card p-6 flex flex-col sm:flex-row items-start sm:items-center gap-4">
                  <img src={session.mentorPhoto} alt={session.mentorName} className="w-14 h-14 rounded-2xl flex-shrink-0" />
                  <div className="flex-1 min-w-0">
                    <div className="flex items-start justify-between flex-wrap gap-2">
                      <div>
                        <h3 className="font-bold text-gray-900 dark:text-white">{session.skillTitle}</h3>
                        <p className="text-sm text-gray-500">with {isMentor ? session.learnerName || 'Learner' : session.mentorName}</p>
                      </div>
                      <span className={`badge ${config.class}`}>{config.label}</span>
                    </div>
                    <div className="flex items-center gap-4 mt-2 text-sm text-gray-400">
                      <span>📅 {session.date}</span>
                      <span>🕒 {session.time}</span>
                      <span>⏱️ 60 min</span>
                    </div>
                    {session.notes && <p className="text-xs text-gray-500 mt-1 italic">"{session.notes}"</p>}
                  </div>
                  <div className="flex flex-col gap-2 flex-shrink-0">
                    {session.status === 'accepted' && session.meetLink && (
                      <a href={session.meetLink} target="_blank" rel="noreferrer" className="btn-primary text-xs px-4 py-2">
                        🎥 Join Meet
                      </a>
                    )}
                    {isMentor && session.status === 'pending' && (
                      <div className="flex gap-2">
                        <button onClick={() => handleStatusUpdate(session.id, 'accepted')} className="btn-primary text-xs px-3 py-2">✅ Accept</button>
                        <button onClick={() => handleStatusUpdate(session.id, 'rejected')} className="btn-danger text-xs px-3 py-2">❌ Decline</button>
                      </div>
                    )}
                    {!isMentor && session.status === 'pending' && (
                      <button onClick={() => handleStatusUpdate(session.id, 'cancelled')} className="btn-danger text-xs px-3 py-2">Cancel</button>
                    )}
                  </div>
                </motion.div>
              );
            })}
          </motion.div>
        )}

        {/* ── HISTORY TAB ── */}
        {activeTab === 'history' && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-4">
            {historySessions.length === 0 ? (
              <div className="text-center py-20">
                <div className="text-6xl mb-4">📋</div>
                <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-2">No session history yet</h3>
                <p className="text-gray-500">Your completed and past sessions will appear here.</p>
              </div>
            ) : historySessions.map(session => {
              const config = getStatusConfig(session.status);
              return (
                <motion.div key={session.id} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}
                  className="glass-card p-5 flex flex-col sm:flex-row items-start sm:items-center gap-4 opacity-90">
                  <img src={session.mentorPhoto} alt={session.mentorName} className="w-12 h-12 rounded-xl flex-shrink-0" />
                  <div className="flex-1 min-w-0">
                    <div className="flex items-start justify-between flex-wrap gap-2">
                      <div>
                        <h3 className="font-semibold text-gray-900 dark:text-white text-sm">{session.skillTitle}</h3>
                        <p className="text-xs text-gray-500">with {session.mentorName} • {session.date}</p>
                      </div>
                      <span className={`badge ${config.class}`}>{config.label}</span>
                    </div>
                  </div>
                  {session.status === 'completed' && session.learnerId === currentUser?.uid && (
                    <button onClick={() => setReviewModal(session)} className="btn-secondary text-xs px-3 py-2 flex-shrink-0">
                      ⭐ Leave Review
                    </button>
                  )}
                </motion.div>
              );
            })}
          </motion.div>
        )}
      </div>

      {/* ── Review Modal ── */}
      <AnimatePresence>
        {reviewModal && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm"
            onClick={e => e.target === e.currentTarget && setReviewModal(null)}>
            <motion.div initial={{ scale: 0.9, y: 20 }} animate={{ scale: 1, y: 0 }} exit={{ scale: 0.9, y: 20 }}
              className="glass-card p-8 w-full max-w-md">
              <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-2">⭐ Rate Your Session</h2>
              <p className="text-gray-500 text-sm mb-6">with {reviewModal?.mentorName}</p>
              <form onSubmit={handleReviewSubmit} className="space-y-5">
                <div>
                  <label className="label">Star Rating</label>
                  <div className="flex items-center gap-3">
                    <StarRating rating={reviewForm.stars} size="lg" interactive onRate={s => setReviewForm(p => ({ ...p, stars: s }))} />
                    <span className="text-2xl font-bold gradient-text">{reviewForm.stars}/5</span>
                  </div>
                </div>
                <div>
                  <label className="label">Write a Review</label>
                  <textarea value={reviewForm.feedback} onChange={e => setReviewForm(p => ({ ...p, feedback: e.target.value }))}
                    placeholder="Share your experience with this mentor..." rows={4} className="input-field resize-none" required />
                </div>
                <div className="flex gap-3">
                  <button type="button" onClick={() => setReviewModal(null)} className="btn-secondary flex-1">Cancel</button>
                  <button type="submit" disabled={reviewLoading} className="btn-primary flex-1">
                    {reviewLoading ? '...' : '✨ Submit Review'}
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

export default BookingPage;
