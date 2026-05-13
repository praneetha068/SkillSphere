// Profile Page - View and edit user profile
import React, { useState, useEffect, useRef } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { useAuth } from '../context/AuthContext';
import { getUserById, updateUser, getReviewsByMentor } from '../firebase/firestoreService';
import { storage } from '../firebase/firebase';
import { ref, uploadBytes, getDownloadURL } from 'firebase/storage';
import StarRating from '../components/common/StarRating';
import toast from 'react-hot-toast';
import { MOCK_USERS, MOCK_REVIEWS } from '../utils/mockData';
import { SKILL_CATEGORIES, EXPERIENCE_LEVELS } from '../utils/types';

const ProfilePage = () => {
  const { uid } = useParams();
  const { currentUser, userProfile, refreshProfile } = useAuth();
  const navigate = useNavigate();
  const fileRef = useRef<HTMLInputElement>(null);

  const isOwnProfile = !uid || uid === currentUser?.uid;
  const [profile, setProfile] = useState<any>(null);
  const [reviews, setReviews] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState<any>({});
  const [skillInput, setSkillInput] = useState('');
  const [skillLearnInput, setSkillLearnInput] = useState('');

  useEffect(() => {
    const load = async () => {
      setLoading(true);
      try {
        if (isOwnProfile) {
          setProfile(userProfile || MOCK_USERS[0]);
          setForm(userProfile || MOCK_USERS[0] || {});
        } else {
          const u = await getUserById(uid!);
          setProfile(u || MOCK_USERS.find(m => m.id === uid) || MOCK_USERS[0]);
        }
        const r = await getReviewsByMentor(uid || currentUser?.uid || '');
        setReviews(r.length ? r : MOCK_REVIEWS.filter(r => r.mentorId === (uid || '1')));
      } catch {
        setProfile(isOwnProfile ? (userProfile || MOCK_USERS[0]) : MOCK_USERS[0]);
        setReviews(MOCK_REVIEWS as any[]);
      }
      setLoading(false);
    };
    load();
  }, [uid, userProfile, currentUser]);

  const handlePhotoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !currentUser) return;
    setUploading(true);
    try {
      const storageRef = ref(storage, `avatars/${currentUser.uid}`);
      await uploadBytes(storageRef, file);
      const url = await getDownloadURL(storageRef);
      await updateUser(currentUser.uid, { photoURL: url });
      await refreshProfile();
      setForm((p: any) => ({ ...p, photoURL: url }));
      toast.success('Profile photo updated!');
    } catch {
      toast.error('Photo upload failed. Check Firebase Storage rules.');
    } finally {
      setUploading(false);
    }
  };

  const handleSave = async () => {
    if (!currentUser) return;
    setSaving(true);
    try {
      await updateUser(currentUser.uid, {
        name: form.name, bio: form.bio, college: form.college,
        branch: form.branch, year: form.year,
        experienceLevel: form.experienceLevel,
        skillsTeach: form.skillsTeach || [],
        skillsLearn: form.skillsLearn || [],
        socialLinks: form.socialLinks || {},
      });
      await refreshProfile();
      setEditing(false);
      toast.success('Profile saved!');
    } catch {
      toast.error('Failed to save profile.');
    } finally {
      setSaving(false);
    }
  };

  const addSkillTeach = () => {
    const s = skillInput.trim();
    if (!s || (form.skillsTeach || []).includes(s)) return;
    setForm((p: any) => ({ ...p, skillsTeach: [...(p.skillsTeach || []), s] }));
    setSkillInput('');
  };
  const removeSkillTeach = (s: string) => setForm((p: any) => ({ ...p, skillsTeach: (p.skillsTeach || []).filter((x: string) => x !== s) }));

  const addSkillLearn = () => {
    const s = skillLearnInput.trim();
    if (!s || (form.skillsLearn || []).includes(s)) return;
    setForm((p: any) => ({ ...p, skillsLearn: [...(p.skillsLearn || []), s] }));
    setSkillLearnInput('');
  };
  const removeSkillLearn = (s: string) => setForm((p: any) => ({ ...p, skillsLearn: (p.skillsLearn || []).filter((x: string) => x !== s) }));

  if (loading) return (
    <div className="page-container flex items-center justify-center">
      <div className="animate-spin w-10 h-10 border-4 border-primary-500 border-t-transparent rounded-full" />
    </div>
  );

  const displayProfile = editing ? form : profile;
  const photoURL = displayProfile?.photoURL || `https://api.dicebear.com/7.x/avataaars/svg?seed=${displayProfile?.uid || 'user'}`;

  return (
    <div className="page-container bg-gray-50 dark:bg-dark-900">
      <div className="content-container max-w-5xl">
        {/* ── Cover / Hero ── */}
        <div className="relative rounded-3xl overflow-hidden mb-6 h-40 sm:h-52 bg-gradient-to-r from-primary-600 via-violet-600 to-primary-700">
          <div className="absolute inset-0 opacity-20"
            style={{ backgroundImage: 'radial-gradient(circle at 30% 50%, white 1px, transparent 1px)', backgroundSize: '30px 30px' }}
          />
          <div className="absolute top-4 right-4 flex gap-2">
            {isOwnProfile && !editing && (
              <button onClick={() => { setEditing(true); setForm({ ...profile }); }} className="btn-secondary text-sm border-white/40 text-white hover:bg-white/10">
                ✏️ Edit Profile
              </button>
            )}
            {isOwnProfile && editing && (
              <>
                <button onClick={() => setEditing(false)} className="btn-ghost text-white hover:bg-white/10 text-sm">Cancel</button>
                <button onClick={handleSave} disabled={saving} className="bg-white text-primary-600 font-semibold px-4 py-2 rounded-xl text-sm hover:bg-gray-50 transition-colors">
                  {saving ? 'Saving...' : '✓ Save Changes'}
                </button>
              </>
            )}
          </div>
        </div>

        <div className="grid lg:grid-cols-3 gap-6">
          {/* ── Left: Profile Card ── */}
          <div className="lg:col-span-1 space-y-5">
            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="glass-card p-6 -mt-20 relative z-10">
              {/* Avatar */}
              <div className="relative w-24 h-24 mx-auto mb-4">
                <img
                  src={photoURL}
                  alt={displayProfile?.name}
                  className="w-24 h-24 rounded-2xl border-4 border-white dark:border-dark-800 object-cover shadow-lg"
                />
                {displayProfile?.isVerified && (
                  <span className="absolute -bottom-1 -right-1 w-7 h-7 rounded-full bg-primary-500 border-2 border-white dark:border-dark-800 flex items-center justify-center text-sm">✓</span>
                )}
                {isOwnProfile && editing && (
                  <button
                    onClick={() => fileRef.current?.click()}
                    disabled={uploading}
                    className="absolute inset-0 rounded-2xl bg-black/50 flex items-center justify-center text-white text-xs opacity-0 hover:opacity-100 transition-opacity"
                  >
                    {uploading ? '...' : '📷 Change'}
                  </button>
                )}
                <input ref={fileRef} type="file" accept="image/*" className="hidden" onChange={handlePhotoUpload} />
              </div>

              {/* Name */}
              {editing ? (
                <input value={form.name || ''} onChange={e => setForm((p: any) => ({ ...p, name: e.target.value }))}
                  className="input-field text-center font-bold text-lg mb-1" placeholder="Your name" />
              ) : (
                <h1 className="text-xl font-bold text-gray-900 dark:text-white text-center mb-1">{displayProfile?.name}</h1>
              )}

              <p className="text-gray-500 dark:text-gray-400 text-sm text-center mb-2">
                {displayProfile?.college} {displayProfile?.branch && `• ${displayProfile.branch}`}
              </p>
              <p className="text-gray-400 text-xs text-center mb-4">{displayProfile?.year}</p>

              {/* Rating */}
              <div className="flex items-center justify-center gap-2 mb-4">
                <StarRating rating={displayProfile?.rating || 0} size="md" />
                <span className="font-bold text-gray-900 dark:text-white">{displayProfile?.rating?.toFixed(1) || '0.0'}</span>
                <span className="text-gray-500 text-sm">({displayProfile?.totalRatings || 0})</span>
              </div>

              {/* Quick Stats */}
              <div className="grid grid-cols-3 gap-2 border-t border-gray-100 dark:border-white/10 pt-4 mb-4">
                {[
                  { label: 'Sessions', value: displayProfile?.sessionsCompleted || 0 },
                  { label: 'Mentor', value: displayProfile?.sessionsAsMentor || 0 },
                  { label: 'Learner', value: displayProfile?.sessionsAsLearner || 0 },
                ].map(s => (
                  <div key={s.label} className="text-center">
                    <div className="text-xl font-black text-primary-500">{s.value}</div>
                    <div className="text-xs text-gray-500">{s.label}</div>
                  </div>
                ))}
              </div>

              {/* Action Buttons */}
              {!isOwnProfile && (
                <div className="space-y-2">
                  <Link to={`/booking/${uid}`} className="btn-primary w-full text-sm justify-center">📅 Book Session</Link>
                  <Link to={`/chat/${uid}`} className="btn-secondary w-full text-sm justify-center">💬 Send Message</Link>
                </div>
              )}

              {/* Social Links */}
              {(displayProfile?.socialLinks?.github || displayProfile?.socialLinks?.linkedin || displayProfile?.socialLinks?.portfolio) && (
                <div className="flex gap-2 justify-center mt-4 border-t border-gray-100 dark:border-white/10 pt-4">
                  {displayProfile.socialLinks.github && (
                    <a href={`https://github.com/${displayProfile.socialLinks.github}`} target="_blank" rel="noreferrer"
                      className="w-9 h-9 rounded-xl bg-gray-100 dark:bg-white/10 flex items-center justify-center hover:bg-primary-500/20 transition-colors text-sm">
                      💻
                    </a>
                  )}
                  {displayProfile.socialLinks.linkedin && (
                    <a href={`https://linkedin.com/in/${displayProfile.socialLinks.linkedin}`} target="_blank" rel="noreferrer"
                      className="w-9 h-9 rounded-xl bg-gray-100 dark:bg-white/10 flex items-center justify-center hover:bg-primary-500/20 transition-colors text-sm">
                      💼
                    </a>
                  )}
                  {displayProfile.socialLinks.portfolio && (
                    <a href={`https://${displayProfile.socialLinks.portfolio}`} target="_blank" rel="noreferrer"
                      className="w-9 h-9 rounded-xl bg-gray-100 dark:bg-white/10 flex items-center justify-center hover:bg-primary-500/20 transition-colors text-sm">
                      🌐
                    </a>
                  )}
                </div>
              )}
            </motion.div>

            {/* Experience Level */}
            <div className="glass-card p-5">
              <h3 className="font-semibold text-gray-900 dark:text-white mb-3">Experience Level</h3>
              {editing ? (
                <select value={form.experienceLevel || 'Beginner'}
                  onChange={e => setForm((p: any) => ({ ...p, experienceLevel: e.target.value }))}
                  className="input-field text-sm">
                  {EXPERIENCE_LEVELS.map(l => <option key={l} value={l}>{l}</option>)}
                </select>
              ) : (
                <span className="badge-primary">{displayProfile?.experienceLevel || 'Beginner'}</span>
              )}
            </div>
          </div>

          {/* ── Right: Details ── */}
          <div className="lg:col-span-2 space-y-5">
            {/* About */}
            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }} className="glass-card p-6">
              <h2 className="font-bold text-gray-900 dark:text-white mb-3">About</h2>
              {editing ? (
                <textarea value={form.bio || ''} onChange={e => setForm((p: any) => ({ ...p, bio: e.target.value }))}
                  rows={4} placeholder="Tell others about yourself, your interests, and what you want to learn or teach..."
                  className="input-field text-sm resize-none" />
              ) : (
                <p className="text-gray-600 dark:text-gray-300 text-sm leading-relaxed">
                  {displayProfile?.bio || 'No bio added yet.'}
                </p>
              )}
            </motion.div>

            {/* Education */}
            {editing && (
              <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="glass-card p-6">
                <h2 className="font-bold text-gray-900 dark:text-white mb-4">Education & Info</h2>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="label">College</label>
                    <input value={form.college || ''} onChange={e => setForm((p: any) => ({ ...p, college: e.target.value }))}
                      placeholder="IIT Delhi" className="input-field text-sm" />
                  </div>
                  <div>
                    <label className="label">Branch</label>
                    <input value={form.branch || ''} onChange={e => setForm((p: any) => ({ ...p, branch: e.target.value }))}
                      placeholder="Computer Science" className="input-field text-sm" />
                  </div>
                  <div>
                    <label className="label">Year</label>
                    <select value={form.year || ''} onChange={e => setForm((p: any) => ({ ...p, year: e.target.value }))} className="input-field text-sm">
                      <option value="">Select year</option>
                      {['1st Year', '2nd Year', '3rd Year', '4th Year', 'Graduate'].map(y => <option key={y} value={y}>{y}</option>)}
                    </select>
                  </div>
                </div>
                <h3 className="font-semibold text-gray-900 dark:text-white mt-5 mb-3">Social Links</h3>
                <div className="grid grid-cols-1 gap-3">
                  {(['github', 'linkedin', 'portfolio'] as const).map(key => (
                    <div key={key} className="flex items-center gap-2">
                      <span className="text-lg">{key === 'github' ? '💻' : key === 'linkedin' ? '💼' : '🌐'}</span>
                      <input value={form.socialLinks?.[key] || ''} onChange={e => setForm((p: any) => ({ ...p, socialLinks: { ...(p.socialLinks || {}), [key]: e.target.value } }))}
                        placeholder={key === 'github' ? 'github-username' : key === 'linkedin' ? 'linkedin-username' : 'portfolio-url'}
                        className="input-field text-sm flex-1" />
                    </div>
                  ))}
                </div>
              </motion.div>
            )}

            {/* Skills Teaching */}
            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.15 }} className="glass-card p-6">
              <h2 className="font-bold text-gray-900 dark:text-white mb-4">🎓 Skills I Can Teach</h2>
              <div className="flex flex-wrap gap-2 mb-3">
                {(editing ? form.skillsTeach : displayProfile?.skillsTeach || []).map((skill: string) => (
                  <span key={skill} className={`badge-primary flex items-center gap-1 ${editing ? 'cursor-pointer hover:bg-red-500/20' : ''}`}
                    onClick={() => editing && removeSkillTeach(skill)}>
                    {skill} {editing && <span className="text-red-400 text-xs">×</span>}
                  </span>
                ))}
                {(editing ? form.skillsTeach : displayProfile?.skillsTeach || []).length === 0 && (
                  <p className="text-gray-500 text-sm">No skills added yet.</p>
                )}
              </div>
              {editing && (
                <div className="flex gap-2">
                  <input value={skillInput} onChange={e => setSkillInput(e.target.value)}
                    onKeyDown={e => e.key === 'Enter' && addSkillTeach()}
                    placeholder="Add a skill (e.g. React, DSA)..." className="input-field text-sm flex-1" />
                  <button onClick={addSkillTeach} className="btn-primary text-sm px-4">Add</button>
                </div>
              )}
            </motion.div>

            {/* Skills Learning */}
            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }} className="glass-card p-6">
              <h2 className="font-bold text-gray-900 dark:text-white mb-4">📚 Skills I Want to Learn</h2>
              <div className="flex flex-wrap gap-2 mb-3">
                {(editing ? form.skillsLearn : displayProfile?.skillsLearn || []).map((skill: string) => (
                  <span key={skill} className={`badge-blue flex items-center gap-1 ${editing ? 'cursor-pointer' : ''}`}
                    onClick={() => editing && removeSkillLearn(skill)}>
                    {skill} {editing && <span className="text-red-400 text-xs">×</span>}
                  </span>
                ))}
              </div>
              {editing && (
                <div className="flex gap-2">
                  <input value={skillLearnInput} onChange={e => setSkillLearnInput(e.target.value)}
                    onKeyDown={e => e.key === 'Enter' && addSkillLearn()}
                    placeholder="Add skill to learn..." className="input-field text-sm flex-1" />
                  <button onClick={addSkillLearn} className="btn-primary text-sm px-4">Add</button>
                </div>
              )}
            </motion.div>

            {/* Reviews */}
            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.25 }} className="glass-card p-6">
              <h2 className="font-bold text-gray-900 dark:text-white mb-5">
                ⭐ Reviews ({reviews.length})
              </h2>
              {reviews.length === 0 ? (
                <p className="text-gray-500 text-sm text-center py-6">No reviews yet.</p>
              ) : (
                <div className="space-y-4">
                  {reviews.map((review: any) => (
                    <div key={review.id} className="p-4 rounded-xl bg-gray-50 dark:bg-white/5 border border-gray-100 dark:border-white/10">
                      <div className="flex items-start gap-3">
                        <img src={review.reviewerPhoto || `https://api.dicebear.com/7.x/avataaars/svg?seed=${review.reviewerId}`}
                          alt={review.reviewerName} className="w-9 h-9 rounded-full" />
                        <div className="flex-1">
                          <div className="flex items-center justify-between mb-1">
                            <span className="font-semibold text-sm text-gray-900 dark:text-white">{review.reviewerName}</span>
                            <StarRating rating={review.stars} size="sm" />
                          </div>
                          <p className="text-gray-600 dark:text-gray-300 text-sm">{review.feedback}</p>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </motion.div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProfilePage;
