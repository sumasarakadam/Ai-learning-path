import { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { domainService } from '../services/api';
import PageLayout from '../components/PageLayout.jsx';

const TopicsPage = () => {
  const { domainId } = useParams();
  const navigate = useNavigate();
  const [topics, setTopics] = useState([]);
  const [domainName, setDomainName] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const domainsRes = await domainService.getDomains();
        const domain = (domainsRes.data.data || []).find(d => d.id === parseInt(domainId));
        setDomainName(domain?.name || '');

        const topicsRes = await domainService.getTopics(domainId);
        const topicsData = topicsRes.data.data || [];
        setTopics(topicsData);
      } catch (error) {
        console.error('Error fetching topics:', error);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [domainId]);

  if (loading) {
    return (
      <PageLayout>
        <div className="flex items-center justify-center min-h-[60vh]">
          <div className="w-12 h-12 border-4 border-blue-600 border-t-transparent rounded-full animate-spin"></div>
        </div>
      </PageLayout>
    );
  }

  const sections = [
    { 
      id: 'easy', 
      title: 'Foundations & Basics', 
      difficulty: 'easy',
      description: 'Master the fundamental syntax and core concepts.', 
      icon: '🌱',
      color: 'blue'
    },
    { 
      id: 'medium', 
      title: 'Core Implementation', 
      difficulty: 'medium',
      description: 'Deep dive into practical applications and logic.', 
      icon: '🚀',
      color: 'purple'
    },
    { 
      id: 'hard', 
      title: 'Advanced Mastery', 
      difficulty: 'hard',
      description: 'Expert-level systems, optimization, and scale.', 
      icon: '🔥',
      color: 'orange'
    }
  ];

  return (
    <PageLayout>
      <div className="min-h-screen bg-[#0F172A] p-6 md:p-12 transition-colors duration-300">
        <div className="max-w-5xl mx-auto">
          
          {/* Breadcrumb & Header */}
          <header className="mb-12 relative">
            <Link to="/recommendations" className="group flex items-center gap-2 text-slate-500 hover:text-violet-400 font-bold transition-colors mb-8 text-[10px] uppercase tracking-[0.3em]">
              <span className="transform group-hover:-translate-x-1 transition-transform">←</span> 
              Back to Dashboard
            </Link>
            
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
            >
              <h1 className="text-5xl font-black text-white mb-6 tracking-tighter">
                {domainName} <span className="text-violet-600">Curriculum</span>
              </h1>
              <p className="text-slate-400 max-w-2xl text-lg font-bold leading-relaxed tracking-tight">
                A structured, high-fidelity professional roadmap designed to take you from fundamental concepts to enterprise-grade mastery in {domainName}.
              </p>
            </motion.div>

            {/* Decorative Element */}
            <div className="absolute top-0 right-0 opacity-[0.03] -z-10 transform translate-x-1/2 -translate-y-1/2">
              <span className="text-[250px] font-black pointer-events-none text-white">{domainName?.charAt(0)}</span>
            </div>
          </header>

          {/* Learning Roadmap */}
          <div className="relative space-y-20 py-12">
            {/* Connecting Line */}
            <div className="absolute left-[39px] top-0 bottom-0 w-1 bg-gradient-to-b from-violet-600/50 via-indigo-600/20 to-transparent hidden md:block rounded-full shadow-[0_0_15px_rgba(139,92,246,0.2)]" />

            {sections.map((section, index) => (
              <motion.div
                key={section.id}
                initial={{ opacity: 0, y: 40 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: index * 0.1 }}
                className="relative md:pl-28"
              >
                {/* Roadmap Node */}
                <div className={`absolute left-0 top-2 w-20 h-20 rounded-[2rem] bg-[#1E293B] shadow-2xl border-2 ${
                  section.color === 'blue' ? 'border-violet-600' : 
                  section.color === 'purple' ? 'border-indigo-600' : 'border-rose-600'
                } hidden md:flex items-center justify-center text-3xl z-10 transition-transform hover:scale-110`}>
                  {section.icon}
                </div>

                <div className="bg-[#1E293B] rounded-[3.5rem] p-8 md:p-14 shadow-2xl border border-white/5 group hover:border-violet-500/30 transition-all relative overflow-hidden">
                  <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-12 relative z-10">
                    <div className="space-y-6 lg:max-w-xs">
                      <div className="flex items-center gap-4">
                        <span className={`px-5 py-2 rounded-xl text-[10px] font-black uppercase tracking-[0.2em] ${
                          section.color === 'blue' ? 'bg-violet-600/10 text-violet-400 border border-violet-500/20' : 
                          section.color === 'purple' ? 'bg-indigo-600/10 text-indigo-400 border border-indigo-500/20' : 'bg-rose-600/10 text-rose-400 border border-rose-500/20'
                        }`}>
                          Level 0{index + 1} • {section.difficulty}
                        </span>
                      </div>
                      <h2 className="text-4xl font-black text-white tracking-tighter">
                        {section.title}
                      </h2>
                      <p className="text-slate-500 font-bold leading-relaxed">
                        {section.description}
                      </p>
                    </div>

                    <div className="flex-1 space-y-6">
                      {topics
                        .filter(t => t.difficulty === section.difficulty)
                        .map(topic => (
                        <motion.div 
                          key={topic.id}
                          whileHover={{ x: 10, backgroundColor: 'rgba(255,255,255,0.03)' }}
                          className="flex flex-col md:flex-row md:items-center justify-between gap-8 p-10 bg-white/5 rounded-[2.5rem] border border-white/5 hover:border-violet-500/20 transition-all shadow-xl group/topic"
                        >
                          <div className="max-w-md">
                            <h4 className="text-2xl font-black text-white mb-2 tracking-tight">{topic.name}</h4>
                            <p className="text-sm text-slate-500 font-bold leading-relaxed mb-4">{topic.description}</p>
                            <div className="flex items-center gap-3">
                               <span className="w-1.5 h-1.5 rounded-full bg-violet-500 shadow-[0_0_8px_rgba(139,92,246,0.6)]" />
                               <span className="text-[10px] font-black text-slate-600 uppercase tracking-widest">Syllabus Confirmed</span>
                            </div>
                          </div>
                          <div className="flex flex-col sm:flex-row gap-4">
                            <Link
                              to={`/material/${topic.id}`}
                              className="px-8 py-4 bg-white/5 text-slate-300 rounded-2xl font-black text-[10px] uppercase tracking-[0.3em] hover:bg-white/10 transition-all border border-white/5 active:scale-95 text-center"
                            >
                              📚 Read
                            </Link>
                            <Link
                              to="/assignments"
                              state={{ domainId: domainId, topicId: topic.id, autoStart: true }}
                              className={`px-8 py-4 text-white rounded-2xl font-black text-[10px] uppercase tracking-[0.3em] transition-all shadow-2xl active:scale-95 text-center ${
                                section.color === 'blue' ? 'bg-violet-600 hover:bg-violet-700 shadow-violet-900/30' : 
                                section.color === 'purple' ? 'bg-indigo-600 hover:bg-indigo-700 shadow-indigo-900/30' : 
                                'bg-rose-600 hover:bg-rose-700 shadow-rose-900/30'
                              }`}
                            >
                              🚀 Exam
                            </Link>
                          </div>
                        </motion.div>
                      ))}
                      {topics.filter(t => t.difficulty === section.difficulty).length === 0 && (
                        <div className="p-12 text-center bg-white/5 rounded-[3rem] border border-dashed border-white/10">
                           <p className="text-slate-600 font-black text-sm uppercase tracking-[0.3em] opacity-50 italic">Synthesizing Course Modules...</p>
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Backdrop Glow */}
                  <div className={`absolute top-0 right-0 w-64 h-64 blur-[120px] rounded-full opacity-10 pointer-events-none ${
                    section.color === 'blue' ? 'bg-violet-600' : section.color === 'purple' ? 'bg-indigo-600' : 'bg-rose-600'
                  }`} />
                </div>
              </motion.div>
            ))}
          </div>

          {/* Footer Card */}
          <motion.div 
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            className="mt-32 p-16 bg-gradient-to-br from-violet-600 to-indigo-900 rounded-[4rem] text-center text-white overflow-hidden relative shadow-2xl border border-white/10"
          >
            <div className="relative z-10 space-y-10">
              <div className="inline-block p-4 bg-white/10 rounded-3xl backdrop-blur-xl border border-white/20 mb-4">🏆</div>
              <h3 className="text-4xl font-black tracking-tighter">ELITE MASTERY TRACK</h3>
              <p className="text-violet-100 font-bold max-w-lg mx-auto text-lg leading-relaxed opacity-80">
                Systematic completion of these modules guarantees placement in the top percentile of global engineering talent.
              </p>
              <button 
                onClick={() => navigate('/assignments')} 
                className="px-12 py-6 bg-white text-violet-900 rounded-[2rem] font-black text-[11px] uppercase tracking-[0.4em] hover:scale-105 transition-all shadow-2xl shadow-black/20"
              >
                Launch Simulation Assignment →
              </button>
            </div>
            {/* Background Glows */}
            <div className="absolute top-0 left-0 w-64 h-64 bg-white/10 blur-[100px] rounded-full" />
            <div className="absolute bottom-0 right-0 w-64 h-64 bg-black/20 blur-[100px] rounded-full" />
          </motion.div>
        </div>
      </div>
    </PageLayout>
  );
};

export default TopicsPage;
