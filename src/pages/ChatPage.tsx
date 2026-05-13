// Chat Page - Real-time messaging
import React, { useState, useEffect, useRef } from 'react';
import { useParams, Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { useAuth } from '../context/AuthContext';
import { sendMessage, subscribeToMessages, getConversations, upsertConversation, getUserById } from '../firebase/firestoreService';
import { MOCK_USERS } from '../utils/mockData';
import toast from 'react-hot-toast';
import { format } from 'date-fns';

interface MockMessage {
  id: string;
  senderId: string;
  message: string;
  timestamp: any;
  read: boolean;
}

const ChatPage = () => {
  const { uid: chatUserId } = useParams();
  const { currentUser, userProfile } = useAuth();
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const [conversations, setConversations] = useState<any[]>([]);
  const [activeChat, setActiveChat] = useState<any>(null);
  const [messages, setMessages] = useState<MockMessage[]>([]);
  const [input, setInput] = useState('');
  const [sending, setSending] = useState(false);
  const [typing, setTyping] = useState(false);
  const [searchConv, setSearchConv] = useState('');
  const [mobileShowChat, setMobileShowChat] = useState(false);
  const typingRef = useRef<NodeJS.Timeout>();

  // Mock conversations list
  const mockConversations = MOCK_USERS.slice(0, 5).map(u => ({
    id: u.id,
    otherUser: u,
    lastMessage: 'Thanks for the session! It was super helpful 🙏',
    lastMessageTime: new Date(Date.now() - Math.random() * 86400000 * 3),
    unread: Math.random() > 0.6 ? Math.floor(Math.random() * 3) + 1 : 0,
  }));

  // Mock messages for demo
  const getMockMessages = (otherUserId: string): MockMessage[] => [
    { id: '1', senderId: otherUserId, message: 'Hey! I saw you want to learn React. I can definitely help you with that!', timestamp: new Date(Date.now() - 3600000 * 3), read: true },
    { id: '2', senderId: currentUser?.uid || '', message: 'That would be amazing! I\'ve been struggling with hooks especially.', timestamp: new Date(Date.now() - 3600000 * 2.8), read: true },
    { id: '3', senderId: otherUserId, message: 'Hooks are tricky at first but once you understand the mental model it clicks. When are you free for a session?', timestamp: new Date(Date.now() - 3600000 * 2.5), read: true },
    { id: '4', senderId: currentUser?.uid || '', message: 'This weekend works for me. Saturday 3pm?', timestamp: new Date(Date.now() - 3600000 * 2), read: true },
    { id: '5', senderId: otherUserId, message: 'Perfect! I\'ll send a booking request. In the meantime, check out the React docs on useEffect 📚', timestamp: new Date(Date.now() - 3600000), read: true },
    { id: '6', senderId: currentUser?.uid || '', message: 'Will do! Really excited for this. Thanks!', timestamp: new Date(Date.now() - 1800000), read: true },
    { id: '7', senderId: otherUserId, message: '😊 See you Saturday!', timestamp: new Date(Date.now() - 900000), read: false },
  ];

  useEffect(() => {
    setConversations(mockConversations);
    if (chatUserId) {
      const user = MOCK_USERS.find(u => u.id === chatUserId) || MOCK_USERS[0];
      setActiveChat(user);
      setMessages(getMockMessages(chatUserId));
      setMobileShowChat(true);
    }
  }, [chatUserId]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleSelectChat = (conv: any) => {
    setActiveChat(conv.otherUser);
    setMessages(getMockMessages(conv.otherUser.id));
    setMobileShowChat(true);
    // Mark as read
    setConversations(prev => prev.map(c => c.id === conv.id ? { ...c, unread: 0 } : c));
  };

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim() || !activeChat || !currentUser) return;
    const newMsg: MockMessage = {
      id: Date.now().toString(),
      senderId: currentUser.uid,
      message: input.trim(),
      timestamp: new Date(),
      read: false,
    };
    setMessages(prev => [...prev, newMsg]);
    setInput('');
    // Simulate reply after 1-2s
    setTimeout(() => {
      const replies = [
        'Got it! 👍',
        'That makes sense.',
        'Sure, let me know if you need anything!',
        'Sounds great! 🚀',
        'I\'ll check that out.',
        'Thanks for reaching out! 😊',
      ];
      const reply: MockMessage = {
        id: (Date.now() + 1).toString(),
        senderId: activeChat.id,
        message: replies[Math.floor(Math.random() * replies.length)],
        timestamp: new Date(),
        read: false,
      };
      setTyping(false);
      setMessages(prev => [...prev, reply]);
    }, 1500 + Math.random() * 1000);
    setTyping(true);
    if (typingRef.current) clearTimeout(typingRef.current);
    typingRef.current = setTimeout(() => setTyping(false), 3000);
  };

  const formatTime = (ts: any) => {
    if (!ts) return '';
    const date = ts instanceof Date ? ts : ts.toDate?.() || new Date(ts);
    const now = new Date();
    const diff = now.getTime() - date.getTime();
    if (diff < 86400000) return format(date, 'h:mm a');
    if (diff < 604800000) return format(date, 'EEE h:mm a');
    return format(date, 'MMM d');
  };

  const filteredConvs = conversations.filter(c =>
    !searchConv || c.otherUser.name?.toLowerCase().includes(searchConv.toLowerCase())
  );

  const totalUnread = conversations.reduce((sum, c) => sum + (c.unread || 0), 0);

  return (
    <div className="page-container bg-gray-50 dark:bg-dark-900">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        <div className="glass-card overflow-hidden" style={{ height: 'calc(100vh - 140px)', minHeight: '500px' }}>
          <div className="flex h-full">

            {/* ── Sidebar: Conversations ── */}
            <div className={`${mobileShowChat ? 'hidden md:flex' : 'flex'} flex-col w-full md:w-80 lg:w-96 border-r border-gray-100 dark:border-white/10`}>
              {/* Sidebar Header */}
              <div className="p-5 border-b border-gray-100 dark:border-white/10">
                <div className="flex items-center justify-between mb-4">
                  <h2 className="text-xl font-bold text-gray-900 dark:text-white">
                    💬 Messages
                    {totalUnread > 0 && (
                      <span className="ml-2 inline-flex items-center justify-center w-5 h-5 rounded-full bg-primary-500 text-white text-xs font-bold">
                        {totalUnread}
                      </span>
                    )}
                  </h2>
                  <Link to="/explore" className="w-8 h-8 rounded-xl bg-primary-500/15 flex items-center justify-center text-primary-500 hover:bg-primary-500/25 transition-colors">
                    <span className="text-sm">✏️</span>
                  </Link>
                </div>
                <div className="relative">
                  <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 text-sm">🔍</span>
                  <input
                    type="text"
                    value={searchConv}
                    onChange={e => setSearchConv(e.target.value)}
                    placeholder="Search conversations..."
                    className="input-field pl-9 py-2.5 text-sm w-full"
                  />
                </div>
              </div>

              {/* Conversations List */}
              <div className="flex-1 overflow-y-auto">
                {filteredConvs.length === 0 ? (
                  <div className="flex flex-col items-center justify-center h-full text-center p-6">
                    <div className="text-5xl mb-3">💬</div>
                    <p className="text-gray-500 text-sm">No conversations yet</p>
                    <Link to="/explore" className="btn-primary text-xs mt-3">Find Students →</Link>
                  </div>
                ) : filteredConvs.map(conv => (
                  <button
                    key={conv.id}
                    onClick={() => handleSelectChat(conv)}
                    className={`w-full flex items-center gap-3 px-5 py-4 hover:bg-gray-50 dark:hover:bg-white/5 transition-colors text-left ${activeChat?.id === conv.otherUser.id ? 'bg-primary-500/10 border-r-2 border-primary-500' : ''}`}
                  >
                    <div className="relative flex-shrink-0">
                      <img src={conv.otherUser.photoURL} alt={conv.otherUser.name} className="w-12 h-12 rounded-2xl object-cover" />
                      <span className="absolute -bottom-0.5 -right-0.5 w-3.5 h-3.5 rounded-full bg-accent-green border-2 border-white dark:border-dark-800" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between">
                        <span className={`font-semibold text-sm truncate ${activeChat?.id === conv.otherUser.id ? 'text-primary-500' : 'text-gray-900 dark:text-white'}`}>
                          {conv.otherUser.name}
                        </span>
                        <span className="text-xs text-gray-400 flex-shrink-0 ml-2">{formatTime(conv.lastMessageTime)}</span>
                      </div>
                      <div className="flex items-center justify-between mt-0.5">
                        <p className="text-xs text-gray-500 truncate">{conv.lastMessage}</p>
                        {conv.unread > 0 && (
                          <span className="flex-shrink-0 ml-1 w-5 h-5 rounded-full bg-primary-500 flex items-center justify-center text-white text-xs font-bold">
                            {conv.unread}
                          </span>
                        )}
                      </div>
                    </div>
                  </button>
                ))}
              </div>
            </div>

            {/* ── Main Chat Area ── */}
            <div className={`${!mobileShowChat ? 'hidden md:flex' : 'flex'} flex-col flex-1`}>
              {activeChat ? (
                <>
                  {/* Chat Header */}
                  <div className="flex items-center gap-3 px-6 py-4 border-b border-gray-100 dark:border-white/10 bg-white/50 dark:bg-dark-800/50">
                    <button
                      onClick={() => setMobileShowChat(false)}
                      className="md:hidden w-8 h-8 rounded-xl flex items-center justify-center hover:bg-gray-100 dark:hover:bg-white/10"
                    >
                      ←
                    </button>
                    <div className="relative">
                      <img src={activeChat.photoURL} alt={activeChat.name} className="w-10 h-10 rounded-2xl" />
                      <span className="absolute -bottom-0.5 -right-0.5 w-3 h-3 rounded-full bg-accent-green border-2 border-white dark:border-dark-800" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <h3 className="font-bold text-gray-900 dark:text-white">{activeChat.name}</h3>
                      <p className="text-xs text-accent-green">🟢 Online • {activeChat.college}</p>
                    </div>
                    <div className="flex items-center gap-2">
                      <Link
                        to={`/booking/${activeChat.id}`}
                        className="btn-primary text-xs px-3 py-2"
                      >
                        📅 Book
                      </Link>
                      <Link
                        to={`/profile/${activeChat.id}`}
                        className="w-8 h-8 rounded-xl flex items-center justify-center hover:bg-gray-100 dark:hover:bg-white/10 text-gray-500"
                      >
                        👤
                      </Link>
                    </div>
                  </div>

                  {/* Messages */}
                  <div className="flex-1 overflow-y-auto px-6 py-4 space-y-3">
                    {/* Date separator */}
                    <div className="flex items-center gap-3 my-4">
                      <div className="flex-1 h-px bg-gray-200 dark:bg-white/10" />
                      <span className="text-xs text-gray-400 bg-gray-100 dark:bg-dark-700 px-3 py-1 rounded-full">Today</span>
                      <div className="flex-1 h-px bg-gray-200 dark:bg-white/10" />
                    </div>

                    {messages.map((msg, i) => {
                      const isMine = msg.senderId === currentUser?.uid;
                      return (
                        <motion.div
                          key={msg.id}
                          initial={{ opacity: 0, y: 8, scale: 0.95 }}
                          animate={{ opacity: 1, y: 0, scale: 1 }}
                          transition={{ duration: 0.2 }}
                          className={`flex ${isMine ? 'justify-end' : 'justify-start'} gap-2`}
                        >
                          {!isMine && (
                            <img src={activeChat.photoURL} alt="" className="w-7 h-7 rounded-full flex-shrink-0 mt-auto" />
                          )}
                          <div className={`max-w-[70%] px-4 py-3 ${isMine ? 'msg-sent' : 'msg-received'} shadow-sm`}>
                            <p className="text-sm leading-relaxed">{msg.message}</p>
                            <p className={`text-xs mt-1 ${isMine ? 'text-white/60' : 'text-gray-400'} text-right`}>
                              {formatTime(msg.timestamp)}
                              {isMine && <span className="ml-1">{msg.read ? '✓✓' : '✓'}</span>}
                            </p>
                          </div>
                        </motion.div>
                      );
                    })}

                    {/* Typing indicator */}
                    <AnimatePresence>
                      {typing && (
                        <motion.div
                          initial={{ opacity: 0, y: 5 }}
                          animate={{ opacity: 1, y: 0 }}
                          exit={{ opacity: 0, y: 5 }}
                          className="flex items-center gap-2"
                        >
                          <img src={activeChat.photoURL} alt="" className="w-7 h-7 rounded-full" />
                          <div className="flex items-center gap-1 px-4 py-3 rounded-2xl rounded-tl-sm bg-white dark:bg-dark-700 border border-gray-100 dark:border-white/10 shadow-sm">
                            {[0, 1, 2].map(i => (
                              <div key={i} className="w-2 h-2 rounded-full bg-gray-400 animate-bounce"
                                style={{ animationDelay: `${i * 0.15}s` }} />
                            ))}
                          </div>
                        </motion.div>
                      )}
                    </AnimatePresence>
                    <div ref={messagesEndRef} />
                  </div>

                  {/* Message Input */}
                  <div className="p-4 border-t border-gray-100 dark:border-white/10 bg-white/50 dark:bg-dark-800/50">
                    <form onSubmit={handleSend} className="flex items-end gap-3">
                      <div className="flex-1 relative">
                        <input
                          type="text"
                          value={input}
                          onChange={e => setInput(e.target.value)}
                          placeholder={`Message ${activeChat.name?.split(' ')[0]}...`}
                          className="input-field pr-12 py-3.5 w-full"
                          onKeyDown={e => e.key === 'Enter' && !e.shiftKey && handleSend(e)}
                        />
                        <button type="button" className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-primary-500 transition-colors text-lg">
                          😊
                        </button>
                      </div>
                      <button
                        type="submit"
                        disabled={!input.trim()}
                        className="w-12 h-12 rounded-xl bg-gradient-to-br from-primary-500 to-violet-500 flex items-center justify-center text-white hover:shadow-glow-primary transition-all duration-200 disabled:opacity-40 disabled:cursor-not-allowed flex-shrink-0"
                      >
                        <svg className="w-5 h-5 rotate-45" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8" />
                        </svg>
                      </button>
                    </form>
                  </div>
                </>
              ) : (
                /* Empty State */
                <div className="flex-1 flex flex-col items-center justify-center text-center p-8">
                  <motion.div
                    animate={{ y: [0, -10, 0] }}
                    transition={{ duration: 3, repeat: Infinity, ease: 'easeInOut' }}
                    className="text-8xl mb-6"
                  >
                    💬
                  </motion.div>
                  <h3 className="text-2xl font-bold text-gray-900 dark:text-white mb-3">Your Messages</h3>
                  <p className="text-gray-500 max-w-xs mb-6">
                    Connect with mentors and learners. Start a conversation by visiting someone's profile.
                  </p>
                  <Link to="/explore" className="btn-primary">🔍 Find Students to Chat</Link>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ChatPage;
