// Firebase Auth service functions
import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signInWithPopup,
  signOut,
  sendPasswordResetEmail,
  updateProfile,
  onAuthStateChanged,
  User,
} from 'firebase/auth';
import { doc, setDoc, getDoc, serverTimestamp } from 'firebase/firestore';
import { auth, googleProvider, db } from './firebase';

// Sign up with email/password
export const signUpWithEmail = async (
  email: string,
  password: string,
  name: string
) => {
  const result = await createUserWithEmailAndPassword(auth, email, password);
  await updateProfile(result.user, { displayName: name });
  await createUserDocument(result.user, { name });
  return result.user;
};

// Sign in with email/password
export const signInWithEmail = async (email: string, password: string) => {
  const result = await signInWithEmailAndPassword(auth, email, password);
  return result.user;
};

// Sign in with Google
export const signInWithGoogle = async () => {
  const result = await signInWithPopup(auth, googleProvider);
  await createUserDocument(result.user, {});
  return result.user;
};

// Sign out
export const logOut = async () => {
  await signOut(auth);
};

// Send password reset email
export const resetPassword = async (email: string) => {
  await sendPasswordResetEmail(auth, email);
};

// Create user document in Firestore
export const createUserDocument = async (user: User, additionalData: any) => {
  if (!user) return;
  const userRef = doc(db, 'users', user.uid);
  const snapshot = await getDoc(userRef);

  if (!snapshot.exists()) {
    const { displayName, email, photoURL } = user;
    await setDoc(userRef, {
      uid: user.uid,
      name: displayName || additionalData.name || '',
      email: email || '',
      photoURL: photoURL || '',
      bio: '',
      college: '',
      branch: '',
      year: '',
      skillsTeach: [],
      skillsLearn: [],
      experienceLevel: 'Beginner',
      rating: 0,
      totalRatings: 0,
      sessionsCompleted: 0,
      sessionsAsMentor: 0,
      sessionsAsLearner: 0,
      badges: [],
      streak: 0,
      isAdmin: false,
      isVerified: false,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
      lastSeen: serverTimestamp(),
      socialLinks: { linkedin: '', github: '', portfolio: '' },
      resumeURL: '',
    });
  }
  return userRef;
};

// Auth state observer
export const onAuthChange = (callback: (user: User | null) => void) => {
  return onAuthStateChanged(auth, callback);
};
