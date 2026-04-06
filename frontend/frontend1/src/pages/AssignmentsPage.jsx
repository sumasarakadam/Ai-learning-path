import React, { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import api from '../services/api';
import PageLayout from '../components/PageLayout';
import LoadingSpinner from '../components/LoadingSpinner';
import { useAuth } from '../hooks/useAuth';

const AssignmentsPage = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { user } = useAuth();
  const [domains, setDomains] = useState([]);
  const [selectedDomain, setSelectedDomain] = useState(location.state?.domainId || '');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchDomains();
    if (location.state?.autoStart && location.state?.domainId) {
      setSelectedDomain(location.state.domainId);
    }
  }, []);

  useEffect(() => {
    if (location.state?.autoStart && selectedDomain && domains.length > 0) {
      startAssignment(location.state.topicId);
    }
  }, [selectedDomain, domains]);

  const fetchDomains = async () => {
    try {
      const response = await api.get('/domains');
      setDomains(response.data.data || []);
    } catch (error) {
      console.error('Error fetching domains:', error);
      setError('Failed to load domains');
    }
  };

  const startAssignment = async (topicId = null) => {
    if (!selectedDomain) {
      setError('Please select a domain');
      return;
    }

    setLoading(true);
    setError('');

    try {
      const response = await api.post('/assignments/start', {
        domainId: selectedDomain,
        topicId: topicId || location.state?.topicId,
        userId: user?.id
      });

      navigate('/assignments/session', {
        state: {
          assignmentId: response.data.assignmentId,
          questions: response.data.questions
        }
      });
    } catch (error) {
      console.error('Error starting assignment:', error);
      const message =
        error.response?.data?.error ||
        (error.response ? `Request failed (${error.response.status})` : null) ||
        error.message ||
        'Failed to start assignment';
      setError(message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <PageLayout>
      <div className="min-h-screen bg-[#0F172A] transition-colors duration-300 pb-20 relative overflow-hidden">
        {/* Animated Background Accents */}
        <div className="absolute top-0 right-0 w-[600px] h-[600px] bg-violet-600/10 blur-[150px] rounded-full -translate-y-1/2 translate-x-1/2 pointer-events-none" />
        <div className="absolute bottom-0 left-0 w-[600px] h-[600px] bg-indigo-600/10 blur-[150px] rounded-full translate-y-1/2 -translate-x-1/2 pointer-events-none" />

        {/* Header Hero */}
        <div className="relative py-24 overflow-hidden">
          <div className="relative max-w-5xl mx-auto px-8 text-center space-y-10">
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              className="inline-block px-6 py-2 bg-violet-600/10 backdrop-blur-3xl rounded-full border border-violet-500/20 text-violet-400 text-[10px] font-black uppercase tracking-[0.5em] mb-4 shadow-2xl shadow-violet-900/10"
            >
              Elite Simulation Matrix
            </motion.div>
            <motion.h1 
              initial={{ y: 30, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ delay: 0.1 }}
              className="text-6xl md:text-7xl font-black text-white mb-6 tracking-tighter uppercase leading-[0.9]"
            >
              Technical <span className="text-violet-600">Assignment</span>
            </motion.h1>
            <motion.p 
              initial={{ y: 30, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ delay: 0.2 }}
              className="text-slate-400 text-xl font-bold max-w-2xl mx-auto leading-relaxed tracking-tight"
            >
              Initialize a high-fidelity assessment node tailored to your proficiency threshold.
            </motion.p>
          </div>
        </div>

        {/* Content Section */}
        <div className="max-w-5xl mx-auto px-8 -mt-8 relative z-10">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
            
            {/* Requirements Card */}
            <motion.div 
              initial={{ x: -30, opacity: 0 }}
              animate={{ x: 0, opacity: 1 }}
              transition={{ delay: 0.3 }}
              className="lg:col-span-5 bg-[#1E293B] p-10 rounded-[3.5rem] shadow-2xl border border-white/5 relative overflow-hidden group"
            >
              <h3 className="text-xl font-black text-white mb-10 flex items-center gap-4 uppercase tracking-tighter">
                <span className="p-4 bg-violet-600/10 rounded-[1.5rem] text-2xl group-hover:rotate-12 transition-transform">📊</span>
                Evaluation Specs
              </h3>
              
              <div className="space-y-8">
                {[
                  { label: 'Total Sequence', val: '20 Items', icon: '📝', color: 'violet' },
                  { label: 'Foundations', val: '5 Items', icon: '🌱', color: 'emerald' },
                  { label: 'Core Proficiency', val: '7 Items', icon: '🚀', color: 'amber' },
                  { label: 'Elite Concepts', val: '8 Items', icon: '🔥', color: 'rose' }
                ].map((spec, i) => (
                  <div key={i} className="flex items-center gap-6 group/item">
                    <div className={`w-14 h-14 flex items-center justify-center bg-white/[0.03] rounded-2xl border border-white/5 transition-all group-hover/item:scale-110 group-hover/item:border-violet-500/50`}>
                      <span className="text-2xl">{spec.icon}</span>
                    </div>
                    <div>
                      <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest leading-none mb-2">{spec.label}</p>
                      <p className="font-black text-white text-lg tracking-tight">{spec.val}</p>
                    </div>
                  </div>
                ))}
              </div>

              <div className="mt-12 p-8 bg-black/20 rounded-[2.5rem] border border-white/5">
                <p className="text-xs text-slate-500 font-bold leading-relaxed italic">
                  "The matrix distribution is calibrated to isolate both recursive synthesis and discrete logic failures."
                </p>
              </div>
              
              {/* Backglow */}
              <div className="absolute top-0 right-0 w-32 h-32 bg-violet-600/5 blur-3xl pointer-events-none" />
            </motion.div>

            {/* Selection Card */}
            <motion.div 
              initial={{ x: 30, opacity: 0 }}
              animate={{ x: 0, opacity: 1 }}
              transition={{ delay: 0.4 }}
              className="lg:col-span-7 bg-[#1E293B] p-12 rounded-[3.5rem] shadow-2xl border border-white/5 flex flex-col justify-between relative overflow-hidden"
            >
              <div>
                <h3 className="text-2xl font-black text-white mb-3 tracking-tighter uppercase">Initialize Session</h3>
                <p className="text-slate-400 text-sm font-bold mb-12 tracking-tight">Synchronize with a target domain.</p>

                <AnimatePresence>
                  {error && (
                    <motion.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: 'auto', opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      className="bg-rose-500/10 text-rose-400 p-6 rounded-[2rem] text-[11px] font-black mb-10 border border-rose-500/20 flex items-center gap-4 shadow-2xl shadow-rose-900/10"
                    >
                      <span className="text-2xl">⚠️</span> {error}
                    </motion.div>
                  )}
                </AnimatePresence>

                <div className="space-y-4">
                  <label className="text-[10px] font-black text-slate-500 uppercase tracking-[0.4em] pl-2">Selection Interface</label>
                  <div className="relative group">
                    <div className="absolute left-6 top-1/2 -translate-y-1/2 text-2xl pointer-events-none group-focus-within:scale-125 transition-transform z-10">🧬</div>
                    <select
                      value={selectedDomain}
                      onChange={(e) => setSelectedDomain(e.target.value)}
                      className="w-full pl-16 pr-8 py-7 bg-white/[0.03] rounded-3xl border-2 border-white/5 focus:border-violet-600 focus:bg-white/10 transition-all font-black text-white text-lg tracking-tight appearance-none cursor-pointer outline-none shadow-inner"
                    >
                      <option value="" className="bg-[#1E293B]">Target Domain...</option>
                      {domains.map((domain) => (
                        <option key={domain.id} value={domain.id} className="bg-[#1E293B]">
                          {domain.name?.toUpperCase()}
                        </option>
                      ))}
                    </select>
                    <div className="absolute right-8 top-1/2 -translate-y-1/2 pointer-events-none text-violet-500 text-xl font-black">↓</div>
                  </div>
                </div>
              </div>

              <div className="mt-16 space-y-6">
                <button
                  onClick={() => startAssignment()}
                  disabled={loading || !selectedDomain}
                  className="w-full py-8 bg-white text-violet-900 rounded-[2.5rem] font-black text-xl tracking-[0.2em] shadow-2xl shadow-black/20 hover:scale-105 active:scale-95 transition-all disabled:opacity-30 disabled:grayscale flex items-center justify-center gap-6 group"
                >
                  {loading ? (
                    <div className="w-8 h-8 border-4 border-violet-900 border-t-transparent rounded-full animate-spin"></div>
                  ) : (
                    <>
                      EXECUTE SESSION
                      <span className="group-hover:translate-x-2 transition-transform">➡️</span>
                    </>
                  )}
                </button>
                <p className="text-center text-[10px] font-black text-slate-500 uppercase tracking-[0.5em] opacity-40 italic">
                  Results will be committed to global efficiency index.
                </p>
              </div>
              
              {/* Backglow */}
              <div className="absolute -bottom-20 -left-20 w-64 h-64 bg-indigo-600/5 blur-3xl pointer-events-none" />
            </motion.div>
          </div>
        </div>
      </div>
    </PageLayout>
  );
};

export default AssignmentsPage;