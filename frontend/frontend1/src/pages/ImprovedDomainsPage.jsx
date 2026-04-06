import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { domainService } from '../services/api';
import PageLayout from '../components/PageLayout.jsx';

const DomainsPage = () => {
  const [domains, setDomains] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchDomains = async () => {
      try {
        const response = await domainService.getDomains();
        setDomains(response.data.data || []);
      } catch (error) {
        console.error('Error fetching domains:', error);
        setError('Failed to load domains. Please ensure the database is seeded.');
      } finally {
        setLoading(false);
      }
    };
    fetchDomains();
  }, []);

  const domainIcons = {
    'Python': '🐍',
    'Java': '☕',
    'SQL': '🗄️',
    'C++': '⚙️',
    'JavaScript': '🟨',
    'Data Structures': '📊',
    'Machine Learning': '🤖'
  };

  const container = {
    hidden: { opacity: 0 },
    show: { opacity: 1, transition: { staggerChildren: 0.1 } }
  };

  const item = {
    hidden: { opacity: 0, y: 20 },
    show: { opacity: 1, y: 0 }
  };

  if (loading) return (
    <PageLayout>
      <div className="flex items-center justify-center min-h-[60vh] bg-[#0F172A]">
        <div className="w-16 h-16 border-4 border-violet-600 border-t-transparent rounded-full animate-spin shadow-[0_0_20px_rgba(139,92,246,0.2)]"></div>
      </div>
    </PageLayout>
  );

  if (error) {
    return (
      <PageLayout>
        <div className="min-h-screen bg-[#0F172A] p-12 flex items-center justify-center">
          <div className="max-w-2xl w-full bg-[#1E293B] rounded-[3rem] p-12 border border-rose-500/20 shadow-2xl text-center">
            <span className="text-6xl mb-8 block grayscale opacity-50">🚫</span>
            <h2 className="text-2xl font-black text-white uppercase tracking-tighter mb-4">System Disruption</h2>
            <p className="text-rose-400 font-bold mb-8">{error}</p>
            <div className="bg-black/40 p-6 rounded-2xl border border-white/5">
              <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest mb-3">Initialize Sequence</p>
              <code className="text-emerald-400 font-mono text-sm">node backend/seed.js</code>
            </div>
          </div>
        </div>
      </PageLayout>
    );
  }

  if (domains.length === 0) {
    return (
      <PageLayout>
        <div className="min-h-screen bg-[#0F172A] p-12 flex items-center justify-center">
          <div className="max-w-2xl w-full bg-[#1E293B] rounded-[3rem] p-12 border border-white/5 shadow-2xl text-center">
            <span className="text-6xl mb-8 block">📁</span>
            <h2 className="text-2xl font-black text-white uppercase tracking-tighter mb-4">No Data Nodes Detected</h2>
            <p className="text-slate-400 font-bold mb-8">Please initialize the curriculum database to begin.</p>
            <div className="bg-black/40 p-6 rounded-2xl border border-white/5">
              <code className="text-violet-400 font-mono text-sm">npm run seed</code>
            </div>
          </div>
        </div>
      </PageLayout>
    );
  }

  return (
    <PageLayout>
      <div className="min-h-screen bg-[#0F172A] p-8 md:p-16 relative overflow-hidden">
        {/* Ambient background decor */}
        <div className="absolute top-0 right-0 w-[50rem] h-[50rem] bg-violet-600/5 blur-[120px] rounded-full -translate-y-1/2 translate-x-1/2" />
        <div className="absolute bottom-0 left-0 w-[40rem] h-[40rem] bg-indigo-600/5 blur-[100px] rounded-full translate-y-1/2 -translate-x-1/2" />

        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="max-w-7xl mx-auto relative z-10">
          <header className="mb-16">
            <span className="px-5 py-2 bg-violet-600/10 text-violet-400 text-[10px] font-black uppercase tracking-[0.4em] rounded-xl border border-violet-500/20 mb-6 inline-block">
              CURRICULUM ECOSYSTEM
            </span>
            <h1 className="text-5xl md:text-7xl font-black text-white mb-4 tracking-tighter uppercase leading-[0.8]">
              Learning <span className="text-transparent bg-clip-text bg-gradient-to-r from-violet-500 to-indigo-500">Domains</span>
            </h1>
            <p className="text-slate-400 font-bold max-w-xl text-lg mt-4">
              Select a cognitive architecture node to initiate specialized knowledge acquisition.
            </p>
          </header>

          <motion.div
            variants={container}
            initial="hidden"
            animate="show"
            className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-10"
          >
            {domains.map((domain) => (
              <motion.div
                key={domain.id}
                variants={item}
                whileHover={{ y: -10 }}
                className="bg-[#1E293B] rounded-[3.5rem] shadow-2xl p-10 border border-white/5 group hover:border-violet-500/30 transition-all relative overflow-hidden"
              >
                {/* Accent glow on hover */}
                <div className="absolute inset-0 bg-gradient-to-br from-violet-600/0 to-indigo-900/0 group-hover:from-violet-600/5 group-hover:to-indigo-900/10 transition-all duration-500" />
                
                <div className="relative z-10">
                  <div className="w-20 h-20 bg-black/40 rounded-[2rem] flex items-center justify-center text-4xl mb-8 border border-white/5 group-hover:scale-110 transition-transform shadow-xl">
                    {domainIcons[domain.name] || '📖'}
                  </div>
                  <h3 className="text-3xl font-black text-white mb-4 truncate uppercase tracking-tighter">
                    {domain.name}
                  </h3>
                  <p className="text-slate-400 font-medium mb-12 line-clamp-2 leading-relaxed h-[3.5rem]">
                    {domain.description || 'Architectural mastery through systematic node traversal.'}
                  </p>
                  
                  <div className="flex items-center justify-between border-t border-white/5 pt-8">
                    <span className="text-[10px] font-black text-slate-500 uppercase tracking-widest flex items-center gap-2">
                       <span className="w-1.5 h-1.5 bg-violet-500 rounded-full shadow-[0_0_8px_rgba(139,92,246,0.5)]" />
                       Active Path
                    </span>
                    <Link
                      to={`/topics/${domain.id}`}
                      className="px-8 py-4 bg-violet-600 text-white rounded-2xl text-[10px] font-black uppercase tracking-[0.3em] hover:bg-violet-700 transition-all shadow-xl shadow-violet-900/20 active:scale-95"
                    >
                      Initialize <span>→</span>
                    </Link>
                  </div>
                </div>

                {/* Background Decor */}
                <div className="absolute top-0 right-0 p-8 opacity-[0.03] pointer-events-none group-hover:opacity-[0.06] transition-opacity">
                  <span className="text-8xl font-black uppercase tracking-tighter">NODE</span>
                </div>
              </motion.div>
            ))}
          </motion.div>
        </motion.div>
      </div>
    </PageLayout>
  );
};

export default DomainsPage;
