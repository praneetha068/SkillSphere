// Firestore database service functions
import {
  collection,
  doc,
  getDoc,
  getDocs,
  setDoc,
  addDoc,
  updateDoc,
  deleteDoc,
  query,
  where,
  orderBy,
  limit,
  onSnapshot,
  serverTimestamp,
  arrayUnion,
  arrayRemove,
  increment,
  Timestamp,
} from 'firebase/firestore';
import { db } from './firebase';

// ─── USER OPERATIONS ─────────────────────────────────────────────────────────

export const getUserById = async (uid: string) => {
  const ref = doc(db, 'users', uid);
  const snap = await getDoc(ref);
  return snap.exists() ? { id: snap.id, ...snap.data() } : null;
};

export const updateUser = async (uid: string, data: any) => {
  const ref = doc(db, 'users', uid);
  await updateDoc(ref, { ...data, updatedAt: serverTimestamp() });
};

export const getAllUsers = async () => {
  const snap = await getDocs(collection(db, 'users'));
  return snap.docs.map(d => ({ id: d.id, ...d.data() }));
};

export const getTopMentors = async (limitCount = 6) => {
  const q = query(
    collection(db, 'users'),
    where('sessionsCompleted', '>', 0),
    orderBy('sessionsCompleted', 'desc'),
    limit(limitCount)
  );
  const snap = await getDocs(q);
  return snap.docs.map(d => ({ id: d.id, ...d.data() }));
};

// ─── SKILLS / MARKETPLACE ────────────────────────────────────────────────────

export const addSkillListing = async (data: any) => {
  return await addDoc(collection(db, 'skills'), {
    ...data,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  });
};

export const getSkills = async (filters?: { category?: string; search?: string }) => {
  let q: any = collection(db, 'skills');
  if (filters?.category) {
    q = query(q, where('category', '==', filters.category));
  }
  const snap = await getDocs(q);
  return snap.docs.map(d => ({ id: d.id, ...d.data() }));
};

export const getUserSkills = async (uid: string) => {
  const q = query(collection(db, 'skills'), where('userId', '==', uid));
  const snap = await getDocs(q);
  return snap.docs.map(d => ({ id: d.id, ...d.data() }));
};

export const deleteSkill = async (skillId: string) => {
  await deleteDoc(doc(db, 'skills', skillId));
};

// ─── SESSION OPERATIONS ───────────────────────────────────────────────────────

export const createSession = async (data: any) => {
  return await addDoc(collection(db, 'sessions'), {
    ...data,
    status: 'pending',
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  });
};

export const getSessionsByUser = async (uid: string) => {
  const asMentor = query(collection(db, 'sessions'), where('mentorId', '==', uid));
  const asLearner = query(collection(db, 'sessions'), where('learnerId', '==', uid));
  const [m, l] = await Promise.all([getDocs(asMentor), getDocs(asLearner)]);
  const mentorSessions = m.docs.map(d => ({ id: d.id, ...d.data() }));
  const learnerSessions = l.docs.map(d => ({ id: d.id, ...d.data() }));
  const all = [...mentorSessions, ...learnerSessions];
  const unique = Array.from(new Map(all.map(s => [(s as any).id, s])).values());
  return unique;
};

export const updateSessionStatus = async (sessionId: string, status: string) => {
  await updateDoc(doc(db, 'sessions', sessionId), {
    status,
    updatedAt: serverTimestamp(),
  });
};

// ─── MESSAGES ─────────────────────────────────────────────────────────────────

export const sendMessage = async (data: any) => {
  const chatId = [data.senderId, data.receiverId].sort().join('_');
  return await addDoc(collection(db, 'messages', chatId, 'chat'), {
    ...data,
    timestamp: serverTimestamp(),
    read: false,
  });
};

export const subscribeToMessages = (
  userId1: string,
  userId2: string,
  callback: (msgs: any[]) => void
) => {
  const chatId = [userId1, userId2].sort().join('_');
  const q = query(
    collection(db, 'messages', chatId, 'chat'),
    orderBy('timestamp', 'asc')
  );
  return onSnapshot(q, snap => {
    callback(snap.docs.map(d => ({ id: d.id, ...d.data() })));
  });
};

export const getConversations = async (uid: string) => {
  const q = query(collection(db, 'conversations'), where('participants', 'array-contains', uid));
  const snap = await getDocs(q);
  return snap.docs.map(d => ({ id: d.id, ...d.data() }));
};

export const upsertConversation = async (uid1: string, uid2: string) => {
  const chatId = [uid1, uid2].sort().join('_');
  const ref = doc(db, 'conversations', chatId);
  const snap = await getDoc(ref);
  if (!snap.exists()) {
    await setDoc(ref, {
      participants: [uid1, uid2],
      lastMessage: '',
      lastMessageTime: serverTimestamp(),
      unread: { [uid1]: 0, [uid2]: 0 },
    });
  }
  return chatId;
};

// ─── REVIEWS ──────────────────────────────────────────────────────────────────

export const addReview = async (data: any) => {
  const ref = await addDoc(collection(db, 'reviews'), {
    ...data,
    createdAt: serverTimestamp(),
  });
  // Update mentor's average rating
  const mentorRef = doc(db, 'users', data.mentorId);
  const mentorSnap = await getDoc(mentorRef);
  if (mentorSnap.exists()) {
    const mentorData = mentorSnap.data();
    const newTotal = (mentorData.totalRatings || 0) + 1;
    const newRating =
      ((mentorData.rating || 0) * (mentorData.totalRatings || 0) + data.stars) / newTotal;
    await updateDoc(mentorRef, {
      rating: Math.round(newRating * 10) / 10,
      totalRatings: newTotal,
    });
  }
  return ref;
};

export const getReviewsByMentor = async (mentorId: string) => {
  const q = query(
    collection(db, 'reviews'),
    where('mentorId', '==', mentorId),
    orderBy('createdAt', 'desc')
  );
  const snap = await getDocs(q);
  return snap.docs.map(d => ({ id: d.id, ...d.data() }));
};

// ─── NOTIFICATIONS ────────────────────────────────────────────────────────────

export const addNotification = async (uid: string, data: any) => {
  return await addDoc(collection(db, 'notifications'), {
    userId: uid,
    ...data,
    read: false,
    createdAt: serverTimestamp(),
  });
};

export const getNotifications = async (uid: string) => {
  const q = query(
    collection(db, 'notifications'),
    where('userId', '==', uid),
    orderBy('createdAt', 'desc'),
    limit(20)
  );
  const snap = await getDocs(q);
  return snap.docs.map(d => ({ id: d.id, ...d.data() }));
};

export const markNotificationRead = async (notifId: string) => {
  await updateDoc(doc(db, 'notifications', notifId), { read: true });
};

export const subscribeToNotifications = (uid: string, callback: (n: any[]) => void) => {
  const q = query(
    collection(db, 'notifications'),
    where('userId', '==', uid),
    orderBy('createdAt', 'desc'),
    limit(20)
  );
  return onSnapshot(q, snap => {
    callback(snap.docs.map(d => ({ id: d.id, ...d.data() })));
  });
};

// ─── LEADERBOARD ──────────────────────────────────────────────────────────────

export const getLeaderboard = async () => {
  const q = query(
    collection(db, 'users'),
    orderBy('sessionsCompleted', 'desc'),
    limit(10)
  );
  const snap = await getDocs(q);
  return snap.docs.map(d => ({ id: d.id, ...d.data() }));
};
