# 🌐 SkillSphere — Student Skill Exchange Platform

> **The #1 peer-to-peer skill exchange platform for college students.** Learn from peers, teach what you know, and grow together.

![SkillSphere Banner](https://img.shields.io/badge/SkillSphere-Student%20Skill%20Exchange-6C63FF?style=for-the-badge&logo=react)
![React](https://img.shields.io/badge/React-19-61DAFB?style=flat-square&logo=react)
![Firebase](https://img.shields.io/badge/Firebase-12-FFCA28?style=flat-square&logo=firebase)
![Tailwind CSS](https://img.shields.io/badge/TailwindCSS-3-38BDF8?style=flat-square&logo=tailwindcss)
![Framer Motion](https://img.shields.io/badge/Framer_Motion-12-EE4B9E?style=flat-square)
![Vite](https://img.shields.io/badge/Vite-6-646CFF?style=flat-square&logo=vite)

---

## 🚀 Live Demo

**Sandbox URL:** https://3000-i5kic5p3063rb11gwx8eq-2e77fc33.sandbox.novita.ai

---

## ✅ Completed Features

### 🔐 Authentication
- Email/password signup & login
- Google OAuth login (one-click)
- Forgot password with email reset link
- Protected routes (auto-redirect to login)
- Persistent auth state via Firebase

### 🏠 Landing Page
- Animated hero section with floating UI cards
- Live search bar → redirects to Explore
- Animated stats counter (12,400+ students, etc.)
- Trending skills section with growth indicators
- How it works (3-step process)
- All skill categories with icons & colors
- Top mentors grid with ratings & booking CTA
- Auto-rotating testimonials slider
- Big CTA section with gradient background
- Full footer with links

### 📊 Dashboard
- Personalized greeting with time-aware message
- 🔥 Streak banner with fire animation
- 4-stat overview cards (sessions, mentor, learner, rating)
- Tab system: Overview / Sessions / Skills
- Recent sessions list with status badges
- Learning progress bars (animated)
- Achievement badges panel
- Quick action grid (Explore, Book, Chat, Leaderboard)
- Recommended mentors sidebar

### 👤 Profile Page
- Editable profile (name, bio, college, branch, year)
- Profile photo upload to Firebase Storage
- Cover photo with gradient background
- Skills I Teach (add/remove tags)
- Skills I Want to Learn (add/remove tags)
- Experience level selector
- Social links (GitHub, LinkedIn, Portfolio)
- Star ratings display
- Reviews section
- Book/Chat CTA for other users' profiles
- Verified badge

### 🔍 Explore / Marketplace
- Full-text search across titles, descriptions, tags
- Filter by: Category, Experience Level, Price Type
- Sort by: Top Rated, Newest
- Category quick-filter pills with counts
- Grid / List view toggle
- Animated skeleton loading states
- "Add Skill" modal form (full-featured)
- Empty state with clear filters button
- 8+ mock skills with real data

### 📅 Session Booking
- Mentor profile card with stats
- Date picker (min = today)
- 12-slot time picker grid
- Session notes textarea
- Session summary (duration, type, platform)
- Upcoming sessions tab with status badges
- Session history tab
- Accept / Reject / Cancel actions
- ⭐ Rate session modal with star selector
- Link to browse mentors if none selected

### 💬 Real-Time Chat
- Sidebar with all conversations + unread counts
- Online status indicators (green dot)
- Message timestamps (relative: "2m ago", absolute: "Mon 3pm")
- Sent/received bubble styles (gradient vs white)
- Read receipts (✓ / ✓✓)
- Animated typing indicator (3 bouncing dots)
- Simulated auto-replies for demo
- Empty state CTA
- Mobile-responsive: sidebar collapses to chat view
- Link to book session / view profile from chat header

### 🔔 Notifications
- All / Unread filter tabs
- 8 mock notification types (session, message, review, reminder)
- Color-coded icons per notification type
- Mark individual or all-as-read
- Relative timestamps
- Click-through links per notification

### 🏆 Leaderboard
- Visual podium (1st/2nd/3rd with medals + animated 1st place)
- Weekly / Monthly / All-time period filter
- Full rankings table with rank badges (Legend, Expert, Pro…)
- Stats: sessions, rating, streak per user
- Current user rank highlight
- Book CTA per user

### ⚙️ Admin Panel
- 📊 Analytics tab: 6 stat cards, bar chart, category breakdown, recent activity feed
- 👥 Users tab: searchable table, verify/ban actions
- 🚨 Reports tab: pending reports with resolve/dismiss
- 🏷️ Categories tab: manage skill categories

### 🌙 Dark / Light Mode
- System-aware default (dark)
- Persistent preference in localStorage
- Smooth transition on all components

---

## 📁 Folder Structure

```
webapp/
├── public/
│   ├── favicon.svg
│   └── static/
├── src/
│   ├── components/
│   │   ├── common/
│   │   │   ├── Navbar.tsx          # Responsive navbar with profile dropdown
│   │   │   ├── ProtectedRoute.tsx  # Auth guard with loading state
│   │   │   └── StarRating.tsx      # Interactive/display star rating
│   │   └── skills/
│   │       └── SkillCard.tsx       # Skill listing card component
│   ├── context/
│   │   ├── AuthContext.tsx         # Firebase auth state + user profile
│   │   └── ThemeContext.tsx        # Dark/light mode toggle
│   ├── firebase/
│   │   ├── config.ts               # Firebase config (env vars)
│   │   ├── firebase.ts             # App, auth, db, storage instances
│   │   ├── authService.ts          # Auth functions (signup, login, Google, reset)
│   │   └── firestoreService.ts     # All Firestore CRUD operations
│   ├── pages/
│   │   ├── LandingPage.tsx         # Home / marketing page
│   │   ├── LoginPage.tsx           # Email + Google sign in
│   │   ├── SignupPage.tsx          # Registration form
│   │   ├── ForgotPasswordPage.tsx  # Password reset
│   │   ├── DashboardPage.tsx       # Main user dashboard
│   │   ├── ProfilePage.tsx         # View/edit user profiles
│   │   ├── ExplorePage.tsx         # Skill marketplace
│   │   ├── BookingPage.tsx         # Session booking + management
│   │   ├── ChatPage.tsx            # Real-time messaging
│   │   ├── NotificationsPage.tsx   # Notification center
│   │   ├── LeaderboardPage.tsx     # Rankings + podium
│   │   └── AdminPage.tsx           # Admin panel
│   ├── utils/
│   │   ├── types.ts                # TypeScript interfaces + constants
│   │   └── mockData.ts             # Demo data (users, skills, reviews)
│   ├── App.tsx                     # Router + providers
│   ├── main.tsx                    # React entry point
│   └── index.css                   # Tailwind + custom component classes
├── .env.example                    # Environment variable template
├── ecosystem.config.cjs            # PM2 config for sandbox
├── tailwind.config.js              # Tailwind v3 config with custom theme
├── postcss.config.js               # PostCSS config
├── vite.config.ts                  # Vite + React plugin config
├── wrangler.jsonc                  # Cloudflare Pages config
└── tsconfig.json                   # TypeScript config
```

---

## 🛠️ Installation & Setup

### Prerequisites
- Node.js 18+
- npm 9+
- A Firebase project

### 1. Clone & Install

```bash
git clone https://github.com/your-username/skillsphere.git
cd skillsphere
npm install --legacy-peer-deps
```

### 2. Firebase Setup

1. Go to [Firebase Console](https://console.firebase.google.com/)
2. Create a new project → **SkillSphere**
3. Enable these services:
   - **Authentication** → Sign-in methods → Enable **Email/Password** and **Google**
   - **Firestore Database** → Create in production mode
   - **Storage** → Create with default rules
4. Go to **Project Settings → General → Your Apps → Web App**
5. Copy the config object

### 3. Environment Variables

```bash
cp .env.example .env.local
```

Edit `.env.local`:
```env
VITE_FIREBASE_API_KEY=AIzaSy...
VITE_FIREBASE_AUTH_DOMAIN=your-project.firebaseapp.com
VITE_FIREBASE_PROJECT_ID=your-project-id
VITE_FIREBASE_STORAGE_BUCKET=your-project.appspot.com
VITE_FIREBASE_MESSAGING_SENDER_ID=123456789
VITE_FIREBASE_APP_ID=1:123456789:web:abc123
```

### 4. Firestore Security Rules

In Firebase Console → Firestore → Rules:

```javascript
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    match /users/{userId} {
      allow read: if request.auth != null;
      allow write: if request.auth.uid == userId;
    }
    match /skills/{skillId} {
      allow read: if request.auth != null;
      allow write: if request.auth != null;
    }
    match /sessions/{sessionId} {
      allow read, write: if request.auth != null;
    }
    match /messages/{chatId}/chat/{messageId} {
      allow read, write: if request.auth != null;
    }
    match /conversations/{chatId} {
      allow read, write: if request.auth != null;
    }
    match /reviews/{reviewId} {
      allow read: if request.auth != null;
      allow write: if request.auth != null;
    }
    match /notifications/{notifId} {
      allow read, write: if request.auth != null;
    }
  }
}
```

### 5. Firebase Storage Rules

```javascript
rules_version = '2';
service firebase.storage {
  match /b/{bucket}/o {
    match /avatars/{userId} {
      allow read: if request.auth != null;
      allow write: if request.auth.uid == userId;
    }
  }
}
```

### 6. Run Locally

```bash
# Development server (Vite HMR)
npm run dev

# Build for production
npm run build

# Preview production build
npm run preview
```

---

## ☁️ Deploy to Cloudflare Pages

```bash
# 1. Install Wrangler globally
npm install -g wrangler

# 2. Login to Cloudflare
npx wrangler login

# 3. Create the Pages project
npx wrangler pages project create skillsphere --production-branch main

# 4. Build & Deploy
npm run build
npx wrangler pages deploy dist --project-name skillsphere

# 5. Set environment variables in Cloudflare Dashboard
# Pages → skillsphere → Settings → Environment Variables
# Add all VITE_FIREBASE_* variables
```

---

## 🗄️ Firestore Data Model

### `users/{uid}`
```typescript
{
  uid, name, email, photoURL, bio,
  college, branch, year,
  skillsTeach: string[],
  skillsLearn: string[],
  experienceLevel: 'Beginner' | 'Intermediate' | 'Advanced' | 'Expert',
  rating: number,         // average (0-5)
  totalRatings: number,
  sessionsCompleted: number,
  sessionsAsMentor: number,
  sessionsAsLearner: number,
  badges: Badge[],
  streak: number,
  isAdmin: boolean,
  isVerified: boolean,
  socialLinks: { linkedin, github, portfolio },
  resumeURL: string,
  createdAt, updatedAt, lastSeen
}
```

### `skills/{skillId}`
```typescript
{
  userId, userName, userPhoto, userRating,
  title, description, category, tags,
  experienceLevel, priceType: 'free' | 'exchange',
  sessionDuration: number, // minutes
  createdAt, updatedAt
}
```

### `sessions/{sessionId}`
```typescript
{
  mentorId, mentorName, mentorPhoto,
  learnerId, learnerName, learnerPhoto,
  skillId, skillTitle,
  date, time, duration, notes, meetLink,
  status: 'pending' | 'accepted' | 'rejected' | 'completed' | 'cancelled',
  createdAt, updatedAt
}
```

### `messages/{chatId}/chat/{messageId}`
```typescript
{
  senderId, receiverId, message,
  timestamp, read: boolean,
  type: 'text' | 'image' | 'file'
}
```

### `reviews/{reviewId}`
```typescript
{
  reviewerId, reviewerName, reviewerPhoto,
  mentorId, sessionId,
  stars: number, feedback: string,
  createdAt
}
```

### `notifications/{notifId}`
```typescript
{
  userId, type, title, body,
  read: boolean, link?: string,
  createdAt
}
```

---

## 🎨 Design System

| Token | Value | Usage |
|-------|-------|-------|
| `primary-500` | `#6C63FF` | Buttons, links, accents |
| `violet-500` | `#8B5CF6` | Gradient end, highlights |
| `dark-900` | `#0F172A` | Page background (dark) |
| `dark-800` | `#1E293B` | Card background (dark) |
| `accent-green` | `#22C55E` | Online status, success |
| `accent-blue` | `#38BDF8` | Badges, info states |

### Component Classes (in `index.css`)
- `.glass-card` — Glassmorphism card with backdrop blur
- `.glass-card-hover` — Same + hover lift animation
- `.btn-primary` — Gradient purple CTA button
- `.btn-secondary` — Outlined variant
- `.btn-ghost` — Transparent hover button
- `.input-field` — Styled form input
- `.badge-primary/green/blue/orange/red` — Status chips
- `.gradient-text` — Purple→violet→blue gradient text
- `.sidebar-link` / `.sidebar-link-active` — Nav item styles

---

## 📱 Responsive Breakpoints

| Screen | Layout |
|--------|--------|
| Mobile `< 640px` | Single column, mobile chat view |
| Tablet `640–1024px` | 2-column grids, collapsible nav |
| Desktop `> 1024px` | Full 3-column layouts, sidebar chats |

---

## 🔮 Remaining / Future Features

These are planned but not yet implemented:

1. **Real-time Firestore listeners** for live chat (currently uses mock data with simulated replies)
2. **Push notifications** via Firebase Cloud Messaging
3. **Google Meet / Zoom integration** for session links
4. **AI skill recommendations** using OpenAI API
5. **File/image sharing** in chat
6. **Portfolio upload** to Firebase Storage
7. **Resume showcase** section on profiles
8. **Skill verification badges** (peer-endorsed)
9. **Advanced analytics** with Chart.js in Admin Panel
10. **Email notifications** via SendGrid/Resend
11. **Mobile app** via React Native
12. **Search with Algolia** for instant fuzzy search

---

## 🧪 Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend Framework | React 19 + TypeScript |
| Styling | Tailwind CSS v3 + Custom Components |
| Animations | Framer Motion 12 |
| Routing | React Router v7 |
| Forms | React Hook Form |
| Notifications | React Hot Toast |
| Backend/Auth | Firebase Authentication |
| Database | Cloud Firestore |
| File Storage | Firebase Storage |
| Build Tool | Vite 6 |
| Deployment | Cloudflare Pages / Wrangler |
| Process Manager | PM2 (sandbox) |

---

## 👨‍💻 Contributing

1. Fork the repository
2. Create feature branch: `git checkout -b feature/amazing-feature`
3. Commit changes: `git commit -m 'Add amazing feature'`
4. Push: `git push origin feature/amazing-feature`
5. Open a Pull Request

---

## 📄 License

MIT License — free to use for college projects, portfolios, and internship demonstrations.

---

**Built with ❤️ for students, by students. Make learning collaborative! 🚀**
