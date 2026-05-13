// TypeScript types for SkillSphere
export interface User {
  id: string;
  uid: string;
  name: string;
  email: string;
  photoURL: string;
  bio: string;
  college: string;
  branch: string;
  year: string;
  skillsTeach: string[];
  skillsLearn: string[];
  experienceLevel: 'Beginner' | 'Intermediate' | 'Advanced' | 'Expert';
  rating: number;
  totalRatings: number;
  sessionsCompleted: number;
  sessionsAsMentor: number;
  sessionsAsLearner: number;
  badges: Badge[];
  streak: number;
  isAdmin: boolean;
  isVerified: boolean;
  socialLinks: { linkedin: string; github: string; portfolio: string };
  resumeURL: string;
  createdAt: any;
  updatedAt: any;
  lastSeen: any;
}

export interface Skill {
  id: string;
  userId: string;
  userName: string;
  userPhoto: string;
  userRating: number;
  title: string;
  description: string;
  category: SkillCategory;
  tags: string[];
  experienceLevel: 'Beginner' | 'Intermediate' | 'Advanced' | 'Expert';
  priceType: 'free' | 'exchange';
  sessionDuration: number; // minutes
  createdAt: any;
  updatedAt: any;
}

export interface Session {
  id: string;
  mentorId: string;
  mentorName: string;
  mentorPhoto: string;
  learnerId: string;
  learnerName: string;
  learnerPhoto: string;
  skillId: string;
  skillTitle: string;
  date: string;
  time: string;
  duration: number;
  status: 'pending' | 'accepted' | 'rejected' | 'completed' | 'cancelled';
  notes: string;
  meetLink: string;
  createdAt: any;
  updatedAt: any;
}

export interface Message {
  id: string;
  senderId: string;
  receiverId: string;
  message: string;
  timestamp: any;
  read: boolean;
  type: 'text' | 'image' | 'file';
}

export interface Conversation {
  id: string;
  participants: string[];
  lastMessage: string;
  lastMessageTime: any;
  unread: Record<string, number>;
  otherUser?: User;
}

export interface Review {
  id: string;
  reviewerId: string;
  reviewerName: string;
  reviewerPhoto: string;
  mentorId: string;
  sessionId: string;
  stars: number;
  feedback: string;
  createdAt: any;
}

export interface Notification {
  id: string;
  userId: string;
  type: 'session_request' | 'session_accepted' | 'session_rejected' | 'new_message' | 'new_review' | 'reminder';
  title: string;
  body: string;
  read: boolean;
  link?: string;
  createdAt: any;
}

export interface Badge {
  id: string;
  name: string;
  icon: string;
  description: string;
  earnedAt: any;
}

export type SkillCategory =
  | 'Programming'
  | 'UI/UX'
  | 'Aptitude'
  | 'Editing'
  | 'Communication'
  | 'AI Tools'
  | 'Web Development'
  | 'DSA'
  | 'Interview Prep'
  | 'Design'
  | 'Data Science'
  | 'Mobile Dev'
  | 'Other';

export const SKILL_CATEGORIES: SkillCategory[] = [
  'Programming',
  'UI/UX',
  'Aptitude',
  'Editing',
  'Communication',
  'AI Tools',
  'Web Development',
  'DSA',
  'Interview Prep',
  'Design',
  'Data Science',
  'Mobile Dev',
  'Other',
];

export const EXPERIENCE_LEVELS = ['Beginner', 'Intermediate', 'Advanced', 'Expert'] as const;

export const CATEGORY_ICONS: Record<SkillCategory, string> = {
  'Programming': '💻',
  'UI/UX': '🎨',
  'Aptitude': '🧠',
  'Editing': '✂️',
  'Communication': '🗣️',
  'AI Tools': '🤖',
  'Web Development': '🌐',
  'DSA': '📊',
  'Interview Prep': '🎯',
  'Design': '✏️',
  'Data Science': '📈',
  'Mobile Dev': '📱',
  'Other': '⭐',
};

export const CATEGORY_COLORS: Record<SkillCategory, string> = {
  'Programming': 'from-blue-500 to-blue-700',
  'UI/UX': 'from-pink-500 to-rose-600',
  'Aptitude': 'from-yellow-500 to-orange-500',
  'Editing': 'from-green-500 to-emerald-600',
  'Communication': 'from-purple-500 to-violet-600',
  'AI Tools': 'from-cyan-500 to-blue-600',
  'Web Development': 'from-indigo-500 to-purple-600',
  'DSA': 'from-red-500 to-rose-600',
  'Interview Prep': 'from-teal-500 to-green-600',
  'Design': 'from-fuchsia-500 to-pink-600',
  'Data Science': 'from-orange-500 to-amber-600',
  'Mobile Dev': 'from-violet-500 to-purple-700',
  'Other': 'from-gray-500 to-slate-600',
};
