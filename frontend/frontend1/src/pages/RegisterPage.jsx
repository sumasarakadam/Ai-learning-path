import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { authService } from '../services/api';
import { useAuth } from '../hooks/useAuth';

export const RegisterPage = () => {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();
  const { login } = useAuth();

  const handleSubmit = async (e) => {
    e.preventDefault();
    console.log('Register attempt with:', { name, email });
    setError('');

    if (password !== confirmPassword) {
      setError('Passwords do not match');
      return;
    }

    setLoading(true);
    try {
      const response = await authService.register(name, email, password);
      console.log('Registration successful:', response.data);
      login(response.data.user, response.data.token);
      navigate('/dashboard');
    } catch (err) {
      console.error('Registration error:', err);
      setError(err.response?.data?.error || 'Registration failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#0F172A] flex items-center justify-center p-6 relative overflow-hidden text-white">
      {/* Ambient background decor */}
      <div className="absolute top-0 left-0 w-[50rem] h-[50rem] bg-violet-600/10 blur-[120px] rounded-full -translate-y-1/2 -translate-x-1/2" />
      <div className="absolute bottom-0 right-0 w-[40rem] h-[40rem] bg-indigo-600/10 blur-[100px] rounded-full translate-y-1/2 translate-x-1/2" />

      <motion.div
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.8, ease: [0.23, 1, 0.32, 1] }}
        className="bg-[#1E293B] rounded-[3.5rem] shadow-[0_0_50px_rgba(0,0,0,0.3)] p-12 w-full max-w-lg border border-white/5 relative z-10 overflow-hidden"
      >
        {/* Decorative elements */}
        <div className="absolute top-0 left-0 p-12 opacity-[0.03] pointer-events-none">
          <span className="text-9xl font-black uppercase tracking-tighter">AI</span>
        </div>
        
        <div className="relative z-10">
          <div className="flex flex-col items-center mb-10">
            <motion.div 
              initial={{ scale: 0.8, rotate: 10 }}
              animate={{ scale: 1, rotate: 0 }}
              className="w-20 h-20 bg-gradient-to-br from-violet-600 to-indigo-700 rounded-3xl flex items-center justify-center text-4xl mb-6 shadow-2xl shadow-violet-900/40 border border-white/10"
            >
              🎓
            </motion.div>
            <h1 className="text-4xl font-black text-white text-center tracking-tighter uppercase leading-[0.8] mb-4">
              Learning <span className="text-transparent bg-clip-text bg-gradient-to-r from-violet-400 to-indigo-400">Optimizer</span>
            </h1>
            <p className="text-slate-400 font-bold mt-2 uppercase tracking-widest text-[10px]">Initialize New Intelligence Node</p>
          </div>

          {error && (
            <motion.div
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              className="bg-rose-500/10 border border-rose-500/30 text-rose-400 px-6 py-4 rounded-2xl mb-8 flex items-center gap-4 text-sm font-bold"
            >
              <span className="text-xl">⚠️</span> {error}
            </motion.div>
          )}

          <form onSubmit={handleSubmit} className="space-y-5">
            <div className="space-y-2">
              <label className="text-[10px] font-black text-slate-500 uppercase tracking-[0.3em] ml-2">
                Operator Identity
              </label>
              <div className="relative group">
                <span className="absolute left-6 top-1/2 -translate-y-1/2 text-slate-500 group-focus-within:text-violet-400 transition-colors pointer-events-none text-xl">👤</span>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full pl-16 pr-6 py-4 bg-black/40 border border-white/5 rounded-2xl text-white placeholder:text-slate-600 focus:outline-none focus:border-violet-500/50 transition-all font-medium"
                  placeholder="Full Name"
                  required
                />
              </div>
            </div>

            <div className="space-y-2">
              <label className="text-[10px] font-black text-slate-500 uppercase tracking-[0.3em] ml-2">
                Network Address (Email)
              </label>
              <div className="relative group">
                <span className="absolute left-6 top-1/2 -translate-y-1/2 text-slate-500 group-focus-within:text-violet-400 transition-colors pointer-events-none text-xl">📧</span>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full pl-16 pr-6 py-4 bg-black/40 border border-white/5 rounded-2xl text-white placeholder:text-slate-600 focus:outline-none focus:border-violet-500/50 transition-all font-medium"
                  placeholder="name@architecture.ai"
                  required
                />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              <div className="space-y-2">
                <label className="text-[10px] font-black text-slate-500 uppercase tracking-[0.3em] ml-2">
                  Key
                </label>
                <div className="relative group">
                  <span className="absolute left-6 top-1/2 -translate-y-1/2 text-slate-500 group-focus-within:text-violet-400 transition-colors pointer-events-none text-xl">🔒</span>
                  <input
                    type="password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="w-full pl-16 pr-6 py-4 bg-black/40 border border-white/5 rounded-2xl text-white placeholder:text-slate-600 focus:outline-none focus:border-violet-500/50 transition-all font-medium"
                    placeholder="••••"
                    required
                  />
                </div>
              </div>

              <div className="space-y-2">
                <label className="text-[10px] font-black text-slate-500 uppercase tracking-[0.3em] ml-2">
                  Confirm
                </label>
                <div className="relative group">
                  <span className="absolute left-6 top-1/2 -translate-y-1/2 text-slate-500 group-focus-within:text-violet-400 transition-colors pointer-events-none text-xl">🛡️</span>
                  <input
                    type="password"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    className="w-full pl-16 pr-6 py-4 bg-black/40 border border-white/5 rounded-2xl text-white placeholder:text-slate-600 focus:outline-none focus:border-violet-500/50 transition-all font-medium"
                    placeholder="••••"
                    required
                  />
                </div>
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-6 bg-violet-600 hover:bg-violet-700 disabled:opacity-50 text-white rounded-2xl font-black text-[12px] uppercase tracking-[0.5em] transition-all shadow-xl shadow-violet-900/30 active:scale-[0.98] flex items-center justify-center gap-4 group mt-6"
            >
              {loading ? (
                <>
                  <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                  Initializing...
                </>
              ) : (
                <>
                  Create Architecture Account <span className="group-hover:translate-x-2 transition-transform">✨</span>
                </>
              )}
            </button>
          </form>

          <div className="mt-10 pt-8 border-t border-white/5 text-center">
            <span className="text-slate-500 font-bold text-xs uppercase tracking-widest">Active Node?</span>{' '}
            <Link to="/login" className="text-violet-400 hover:text-white font-black text-xs uppercase tracking-[0.2em] transition-all ml-2 underline-offset-8 hover:underline decoration-violet-500/50">
              Sign In Instead
            </Link>
          </div>
        </div>
      </motion.div>
    </div>
  );
};
