import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import { motion } from 'framer-motion';
import { useTheme } from '../context/ThemeContext';

export const Header = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const { isDark, toggleTheme } = useTheme();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <motion.header
      initial={{ y: -100 }}
      animate={{ y: 0 }}
      className="bg-[var(--card-bg)]/80 backdrop-blur-xl border-b border-white/5 text-[var(--text-primary)] shadow-2xl sticky top-0 z-50 transition-colors duration-300"
    >
      <div className="max-w-7xl mx-auto px-8 py-5 flex justify-between items-center">
        <Link to="/" className="text-2xl font-black uppercase tracking-tighter flex items-center gap-3 group">
          <span className="w-10 h-10 bg-violet-600 rounded-xl flex items-center justify-center shadow-lg shadow-violet-900/40 group-hover:scale-110 transition-transform">🎓</span>
          <span className="text-transparent bg-clip-text bg-gradient-to-r from-[var(--text-primary)] to-slate-400 group-hover:from-violet-400 group-hover:to-[var(--text-primary)] transition-all">Learning Optimizer</span>
        </Link>
        {user && (
          <div className="flex items-center gap-8">
            <nav className="hidden md:flex items-center gap-6">
              <Link to="/profile" className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-400 hover:text-violet-400 transition-colors">
                👤 Profile Node
              </Link>
              <Link to="/leaderboard" className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-400 hover:text-violet-400 transition-colors">
                🏆 Domain Ranking
              </Link>
            </nav>
            <div className="flex items-center gap-6 pl-6 border-l border-white/10">
              <button
                onClick={toggleTheme}
                className="p-2.5 bg-white/5 hover:bg-white/10 rounded-xl transition-all border border-white/5 flex items-center justify-center"
                title={isDark ? "Switch to Light Mode" : "Switch to Dark Mode"}
              >
                {isDark ? '🌙' : '☀️'}
              </button>
              <span className="text-[10px] font-black uppercase tracking-widest text-slate-500 hidden sm:block">Operator: <span className="text-white">{user.name}</span></span>
              <button
                onClick={handleLogout}
                className="px-6 py-2.5 bg-rose-500/10 hover:bg-rose-500 text-rose-500 hover:text-white border border-rose-500/20 rounded-xl transition-all text-[10px] font-black uppercase tracking-widest"
              >
                Logout
              </button>
            </div>
          </div>
        )}
      </div>
    </motion.header>
  );
};
