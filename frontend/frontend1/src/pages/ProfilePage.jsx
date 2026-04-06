import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useAuth } from '../hooks/useAuth';
import { recommendationService, authService, quizService } from '../services/api';
import PageLayout from '../components/PageLayout.jsx';

export const ProfilePage = () => {
  const { user, login } = useAuth();
  const [stats, setStats] = useState(null);
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(true);
  
  // Settings State
  const [newName, setNewName] = useState(user?.name || '');
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [isUpdating, setIsUpdating] = useState(false);
  const [message, setMessage] = useState({ type: '', text: '' });
  
  // Theme State
  const [isDark, setIsDark] = useState(document.documentElement.getAttribute('data-theme') === 'dark');

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [statsRes, historyRes] = await Promise.all([
          recommendationService.getPerformanceMetrics(user.id),
          quizService.getResults(user.id)
        ]);
        
        setStats({
          ...statsRes.data.data,
          joinDate: new Date(user.created_at || Date.now()).toLocaleDateString('en-US', {
            month: 'long',
            year: 'numeric'
          })
        });
        setHistory(historyRes.data.data || []);
      } catch (error) {
        console.error('Error fetching data:', error);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [user.id, user.created_at]);

  const toggleTheme = () => {
    const newTheme = isDark ? 'light' : 'dark';
    setIsDark(!isDark);
    document.documentElement.setAttribute('data-theme', newTheme);
    localStorage.setItem('theme', newTheme);
  };

  const handleUpdateProfile = async (e) => {
    e.preventDefault();
    setIsUpdating(true);
    try {
      const response = await authService.updateProfile(user.id, newName);
      login(response.data.user, localStorage.getItem('token'));
      setMessage({ type: 'success', text: 'Profile updated successfully!' });
    } catch (error) {
      setMessage({ type: 'error', text: error.response?.data?.error || 'Failed to update profile' });
    } finally {
      setIsUpdating(false);
    }
  };

  const handleChangePassword = async (e) => {
    e.preventDefault();
    if (!currentPassword || !newPassword) return;
    setIsUpdating(true);
    try {
      await authService.changePassword(user.id, currentPassword, newPassword);
      setMessage({ type: 'success', text: 'Password changed successfully!' });
      setCurrentPassword('');
      setNewPassword('');
    } catch (error) {
      setMessage({ type: 'error', text: error.response?.data?.error || 'Failed to change password' });
    } finally {
      setIsUpdating(false);
    }
  };

  if (loading) {
    return (
      <PageLayout>
        <div className="flex items-center justify-center h-screen bg-gray-50 dark:bg-gray-900">
          <div className="animate-pulse text-blue-600 font-bold text-xl text-center">
            <div className="w-16 h-16 border-4 border-blue-600 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
            Loading your profile...
          </div>
        </div>
      </PageLayout>
    );
  }

  const badges = [
    { id: 1, name: 'Quick Learner', icon: '⚡', condition: stats?.totalQuizzes >= 5 },
    { id: 2, name: 'Precision Master', icon: '🎯', condition: stats?.accuracy >= 80 },
    { id: 3, name: 'Knowledge Keeper', icon: '📚', condition: stats?.totalQuizzes >= 10 },
    { id: 4, name: 'Master Mind', icon: '🧠', condition: stats?.mastery >= 50 },
  ].filter(b => b.condition);

  return (
    <PageLayout>
      <div className="min-h-screen bg-[var(--bg-color)] pb-24 transition-colors duration-300 relative overflow-hidden">
        {/* Decorative Background Accents */}
        <div className="absolute top-0 right-0 w-[600px] h-[600px] bg-violet-600/10 blur-[150px] rounded-full -translate-y-1/2 translate-x-1/2 pointer-events-none" />
        <div className="absolute bottom-0 left-0 w-[600px] h-[600px] bg-indigo-600/10 blur-[150px] rounded-full translate-y-1/2 -translate-x-1/2 pointer-events-none" />

        {/* Premium Hero Section */}
        <div className="relative bg-gradient-to-br from-violet-600 to-indigo-900 pt-24 pb-48 overflow-hidden shadow-2xl">
          <div className="absolute inset-0 opacity-10">
            <div className="absolute top-0 left-10 w-64 h-64 bg-white rounded-full blur-3xl animate-pulse"></div>
            <div className="absolute bottom-10 right-10 w-96 h-96 bg-blue-300 rounded-full blur-3xl animate-bounce"></div>
          </div>
          
          <div className="relative max-w-6xl mx-auto px-8 flex flex-col md:flex-row items-center gap-12">
            <motion.div 
              initial={{ scale: 0.8, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              className="w-48 h-48 bg-white/10 backdrop-blur-3xl p-3 rounded-[3rem] shadow-2xl border border-white/20"
            >
              <div className="w-full h-full bg-gradient-to-br from-white/20 to-white/5 rounded-[2.5rem] flex items-center justify-center text-7xl text-white font-black">
                {user.name?.charAt(0) || '👤'}
              </div>
            </motion.div>
            
            <div className="text-center md:text-left space-y-4">
              <motion.div
                initial={{ y: 20, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                className="inline-block px-5 py-2 bg-white/10 backdrop-blur-md rounded-xl text-white text-[10px] font-black border border-white/20 uppercase tracking-[0.4em] mb-2"
              >
                {user.role || 'Learning Architect'}
              </motion.div>
              <motion.h1 
                initial={{ y: 20, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                transition={{ delay: 0.1 }}
                className="text-6xl font-black text-white leading-[0.9] tracking-tighter uppercase"
              >
                {user.name}
              </motion.h1>
              <motion.p 
                initial={{ y: 20, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                transition={{ delay: 0.2 }}
                className="text-violet-100 text-xl font-bold opacity-80 tracking-tight"
              >
                {user.email} • Initialized {stats?.joinDate}
              </motion.p>
            </div>
          </div>
        </div>

        {/* Content Area - Shifted Up */}
        <div className="max-w-6xl mx-auto px-8 -mt-24 relative z-20">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
            
            {/* Left Box: Badges & Stats Overview */}
            <div className="lg:col-span-4 space-y-10">
              <motion.div 
                initial={{ opacity: 0, y: 30 }}
                animate={{ opacity: 1, y: 0 }}
                className="bg-[var(--card-bg)] p-10 rounded-[3.5rem] shadow-2xl border border-white/5"
              >
                <h3 className="text-xl font-black text-white mb-10 flex items-center gap-4 uppercase tracking-tighter">
                  <span className="p-4 bg-violet-600/10 rounded-2xl text-2xl">🎖️</span> 
                  Elite Achievements
                </h3>
                
                {badges.length > 0 ? (
                  <div className="grid grid-cols-2 gap-5">
                    {badges.map(badge => (
                      <div key={badge.id} className="flex flex-col items-center p-6 bg-white/[0.02] rounded-[2rem] group hover:bg-violet-600/5 transition-all border border-white/5 hover:border-violet-500/30">
                        <span className="text-5xl mb-4 group-hover:scale-110 transition-transform cursor-default filter drop-shadow-[0_0_10px_rgba(255,255,255,0.1)]">{badge.icon}</span>
                        <p className="text-[10px] text-center font-black text-slate-400 group-hover:text-white leading-tight uppercase tracking-widest">{badge.name}</p>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-10">
                    <p className="text-slate-500 text-sm font-bold italic">Initialize more nodes to unlock badges.</p>
                  </div>
                )}

                <div className="mt-10 pt-8 border-t border-white/5 space-y-5">
                  <div className="flex justify-between items-center text-xs">
                    <span className="text-slate-400 font-black uppercase tracking-widest">Global Accuracy</span>
                    <span className="font-black text-violet-400 text-lg">{stats?.accuracy || 0}%</span>
                  </div>
                  <div className="w-full bg-white/5 h-3 rounded-full overflow-hidden p-0.5 border border-white/5 shadow-inner">
                    <motion.div 
                      initial={{ width: 0 }}
                      animate={{ width: `${stats?.accuracy || 0}%` }}
                      className="bg-gradient-to-r from-violet-600 to-indigo-500 h-full rounded-full shadow-[0_0_10px_rgba(139,92,246,0.3)]"
                    ></motion.div>
                  </div>
                </div>
              </motion.div>

              {/* Weekly History Summary */}
              <motion.div 
                initial={{ opacity: 0, y: 30 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.3 }}
                className="bg-[var(--card-bg)] p-10 rounded-[3.5rem] shadow-2xl border border-white/5"
              >
                <h3 className="text-xl font-black text-white mb-10 flex items-center gap-4 uppercase tracking-tighter">
                  <span className="p-4 bg-indigo-600/10 rounded-2xl text-2xl">📋</span> 
                  Session History
                </h3>
                <div className="space-y-4">
                  {history.slice(0, 15).map((item, idx) => (
                    <div key={idx} className="flex justify-between items-center p-5 bg-white/[0.02] rounded-[2rem] border border-white/5 hover:bg-white/5 transition-all">
                      <div className="truncate pr-4">
                        <p className="text-xs font-black text-white uppercase tracking-tight">TOPIC NODE {item.topic_id}</p>
                        <p className="text-[10px] text-slate-500 font-bold uppercase tracking-widest mt-1">{new Date(item.attempted_at).toLocaleDateString()}</p>
                      </div>
                      <span className={`px-4 py-1.5 rounded-xl text-[10px] font-black uppercase tracking-widest ${item.is_correct ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20' : 'bg-rose-500/10 text-rose-400 border border-rose-500/20'}`}>
                        {item.is_correct ? 'STABLE' : 'UNSTABLE'}
                      </span>
                    </div>
                  ))}
                  {history.length === 0 && <p className="text-center text-sm text-slate-500 font-bold py-10 opacity-50">No activity logs recorded.</p>}
                </div>
              </motion.div>
            </div>

            {/* Right Box: Account Settings */}
            <div className="lg:col-span-8">
              <motion.div 
                initial={{ opacity: 0, x: 30 }}
                animate={{ opacity: 1, x: 0 }}
                className="bg-[var(--card-bg)] p-12 md:p-16 rounded-[4rem] shadow-2xl border border-white/5 h-full relative overflow-hidden"
              >
                <div className="flex items-center justify-between mb-16 relative z-10">
                  <h2 className="text-4xl font-black text-white uppercase tracking-tighter">Account Repository</h2>
                  <div className="h-1.5 w-24 bg-violet-600 rounded-full shadow-[0_0_15px_rgba(139,92,246,0.4)]"></div>
                </div>

                <AnimatePresence>
                  {message.text && (
                    <motion.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: 'auto', opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      className={`mb-10 p-6 rounded-[2rem] text-sm font-black flex items-center gap-5 shadow-2xl ${
                        message.type === 'success' ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20' : 'bg-rose-500/10 text-rose-400 border border-rose-500/20'
                      }`}
                    >
                      <span className="text-2xl">{message.type === 'success' ? '✓' : '⚠️'}</span> {message.text.toUpperCase()}
                    </motion.div>
                  )}
                </AnimatePresence>
                
                <div className="space-y-16 relative z-10">
                  {/* Name Update */}
                  <form onSubmit={handleUpdateProfile} className="space-y-6">
                    <label className="text-[10px] font-black text-slate-500 uppercase tracking-[0.4em] pl-2">Display Identity Override</label>
                    <div className="flex flex-col md:flex-row gap-6">
                      <div className="flex-1 flex items-center gap-6 p-7 bg-white/[0.03] rounded-[2.5rem] border-2 border-white/5 focus-within:border-violet-500 focus-within:bg-white/5 transition-all shadow-inner">
                        <span className="text-violet-500 text-2xl font-black">@</span>
                        <input 
                          type="text" 
                          value={newName}
                          onChange={(e) => setNewName(e.target.value)}
                          className="bg-transparent border-none focus:ring-0 font-black text-white text-xl w-full outline-none tracking-tight"
                          placeholder="Node Identifier"
                        />
                      </div>
                      <button 
                        type="submit" 
                        disabled={isUpdating || newName === user.name}
                        className="px-12 py-7 bg-white text-violet-900 rounded-[2rem] font-black text-[12px] tracking-[0.2em] hover:scale-105 active:scale-95 transition-all disabled:opacity-30 disabled:grayscale shadow-2xl"
                      >
                        {isUpdating ? '...' : 'COMMIT CHANGE'}
                      </button>
                    </div>
                  </form>

                  {/* Password Change */}
                  <form onSubmit={handleChangePassword} className="p-10 md:p-12 bg-black/20 rounded-[3.5rem] border border-white/5 space-y-10 relative overflow-hidden group">
                    <div className="absolute top-0 right-0 p-10 opacity-[0.03] transform scale-[2] rotate-12 pointer-events-none text-white font-black text-7xl">
                      SECURE
                    </div>
                    
                    <h4 className="text-xl font-black text-white uppercase tracking-[0.2em] flex items-center gap-4 relative z-10">
                      <span className="p-3 bg-rose-500/10 rounded-xl text-rose-500 text-lg border border-rose-500/20">🔒</span> 
                      Security Hash Update
                    </h4>
                    
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-8 relative z-10">
                      <div className="space-y-4">
                        <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest pl-2">Current Sequence</label>
                        <input 
                          type="password"
                          value={currentPassword}
                          onChange={(e) => setCurrentPassword(e.target.value)}
                          className="w-full p-6 bg-white/[0.05] rounded-2xl border-2 border-transparent focus:border-rose-500/40 text-white font-bold outline-none transition-all shadow-inner"
                        />
                      </div>
                      <div className="space-y-4">
                        <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest pl-2">New Sequence</label>
                        <input 
                          type="password"
                          value={newPassword}
                          onChange={(e) => setNewPassword(e.target.value)}
                          className="w-full p-6 bg-white/[0.05] rounded-2xl border-2 border-transparent focus:border-emerald-500/40 text-white font-bold outline-none transition-all shadow-inner"
                        />
                      </div>
                    </div>

                    <button 
                      type="submit"
                      disabled={isUpdating || !currentPassword || !newPassword}
                      className="w-full py-7 bg-white/10 hover:bg-white/20 border border-white/10 text-white rounded-[2rem] font-black text-[10px] tracking-[0.4em] transition-all disabled:opacity-20 uppercase relative z-10"
                    >
                      {isUpdating ? 'SYNCHRONIZING...' : 'RECALIBRATE ACCESS CREDENTIALS'}
                    </button>
                  </form>

                  <div className="pt-10 border-t border-white/5 text-center">
                    <p className="text-[10px] text-slate-500 uppercase tracking-[0.4em] leading-loose font-bold italic opacity-40">
                      IDENTITIES AND LOGS ARE COMMITTED TO THE POSTGRESQL GLOBAL INDEX.<br/>
                      AI NEURAL RECOMMENDATIONS ARE UPDATED UPON EVERY SUCCESSFUL HANDSHAKE.
                    </p>
                  </div>
                </div>
                
                {/* Background Decor */}
                <div className="absolute -bottom-24 -right-24 w-64 h-64 bg-violet-600/5 blur-3xl pointer-events-none" />
              </motion.div>
            </div>

          </div>
        </div>
      </div>
    </PageLayout>
  );
};

export default ProfilePage;
