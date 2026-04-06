import { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { notificationService } from '../services/api';
import { useAuth } from '../hooks/useAuth';

export const NotificationBell = () => {
  const { user } = useAuth();
  const [notifications, setNotifications] = useState([]);
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef(null);

  useEffect(() => {
    const fetchNotifications = async () => {
      try {
        const response = await notificationService.getNotifications(user.id);
        setNotifications(response.data.data);
      } catch (error) {
        console.error('Error fetching notifications:', error);
      }
    };

    fetchNotifications();
    const interval = setInterval(fetchNotifications, 30000); // 30s poll
    return () => clearInterval(interval);
  }, [user.id]);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const unreadCount = notifications.filter(n => !n.read).length;

  const markAsRead = async (id) => {
    try {
      await notificationService.markAsRead(id);
      setNotifications(notifications.map(n => 
        n._id === id ? { ...n, read: true } : n
      ));
    } catch (error) {
      console.error('Error marking as read:', error);
    }
  };

  return (
    <div className="relative" ref={dropdownRef}>
      <button 
        onClick={() => setIsOpen(!isOpen)}
        className="relative p-3 bg-white/5 hover:bg-white/10 rounded-xl border border-white/5 transition-all group"
      >
        <span className="text-xl group-hover:scale-110 transition-transform block">🔔</span>
        {unreadCount > 0 && (
          <span className="absolute -top-1 -right-1 w-5 h-5 bg-violet-600 text-white text-[10px] font-black flex items-center justify-center rounded-full border-2 border-[#1E293B] shadow-lg shadow-violet-900/40">
            {unreadCount}
          </span>
        )}
      </button>

      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 10 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 10 }}
            className="absolute right-0 mt-4 w-96 bg-[#1E293B] rounded-[2.5rem] shadow-[0_20px_60px_rgba(0,0,0,0.5)] border border-white/10 z-50 overflow-hidden"
          >
            <div className="p-6 border-b border-white/5 flex justify-between items-center bg-white/[0.02]">
              <span className="font-black text-[10px] text-slate-500 uppercase tracking-[0.3em]">Signal Feed</span>
              {unreadCount > 0 && <span className="text-[10px] font-black text-violet-400 bg-violet-600/10 px-3 py-1 rounded-lg border border-violet-500/20">{unreadCount} PENDING</span>}
            </div>

            <div className="max-h-[30rem] overflow-y-auto custom-scrollbar">
              {notifications.length > 0 ? (
                notifications.map((notif) => (
                  <div 
                    key={notif._id}
                    onClick={() => markAsRead(notif._id)}
                    className={`p-6 border-b border-white/5 cursor-pointer hover:bg-white/[0.03] transition-all relative group ${!notif.read ? 'bg-violet-600/[0.03]' : ''}`}
                  >
                    <div className="flex gap-5">
                      <div className={`w-12 h-12 rounded-2xl flex items-center justify-center text-xl shadow-inner ${
                        notif.type === 'achievement' ? 'bg-amber-500/10 text-amber-500 border border-amber-500/20' : 
                        notif.type === 'accuracy_improved' ? 'bg-emerald-500/10 text-emerald-500 border border-emerald-500/20' : 
                        'bg-violet-600/10 text-violet-400 border border-violet-500/20'
                      }`}>
                        {notif.type === 'achievement' ? '🏆' : notif.type === 'accuracy_improved' ? '📈' : '📡'}
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className={`text-sm font-bold leading-relaxed mb-1 transition-colors ${!notif.read ? 'text-white' : 'text-slate-400'}`}>
                          {notif.message}
                        </p>
                        <p className="text-[9px] text-slate-500 font-black uppercase tracking-widest">{new Date(notif.createdAt).toLocaleString()}</p>
                      </div>
                      {!notif.read && (
                        <div className="w-2 h-2 bg-violet-500 rounded-full mt-2 shadow-[0_0_8px_rgba(139,92,246,0.6)]" />
                      )}
                    </div>
                  </div>
                ))
              ) : (
                <div className="p-16 text-center">
                  <span className="text-6xl opacity-10 block mb-6 grayscale">📭</span>
                  <p className="text-[10px] text-slate-500 font-black uppercase tracking-[0.3em]">Zero Signals Detected</p>
                </div>
              )}
            </div>
            
            <div className="p-4 text-center bg-black/20">
              <button className="text-[10px] font-black text-slate-500 hover:text-white transition-all uppercase tracking-widest px-6 py-2 hover:bg-white/5 rounded-xl">
                Purge All Signals
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
