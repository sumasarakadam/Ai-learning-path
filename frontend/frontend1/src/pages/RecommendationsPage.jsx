import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { recommendationService, quizService } from '../services/api';
import api from '../services/api';
import { useAuth } from '../hooks/useAuth';
import { Link } from 'react-router-dom';
import PageLayout from '../components/PageLayout.jsx';

const LaggingTopicTutorials = ({ topicName }) => {
  const [videos, setVideos] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchVideos = async () => {
      try {
        const res = await api.get('/recommendations/youtube/search', {
          params: { topic: topicName }
        });
        setVideos(res.data.data || []);
      } catch (e) {
        console.error('YT fetch failed for topic:', topicName, e);
      } finally {
        setLoading(false);
      }
    };
    fetchVideos();
  }, [topicName]);

  if (loading) return <div className="animate-pulse h-20 bg-white/5 rounded-2xl" />;
  if (videos.length === 0) return null;

  return (
    <div className="mt-8 pt-8 border-t border-white/5 space-y-4">
      <p className="text-[10px] font-black text-slate-500 uppercase tracking-[0.3em] mb-4">Guided Video Support</p>
      <div className="space-y-3">
        {videos.slice(0, 2).map((video, vIdx) => (
          <a
            key={vIdx}
            href={`https://www.youtube.com/watch?v=${video.videoId}`}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-4 p-3 bg-white/5 rounded-2xl hover:bg-white/10 border border-white/5 transition-all group/yt"
          >
            <div className="w-16 h-10 rounded-lg overflow-hidden relative shrink-0">
              <img src={video.thumbnail} alt={video.title} className="w-full h-full object-cover" />
              <div className="absolute inset-0 bg-black/40 flex items-center justify-center opacity-0 group-hover/yt:opacity-100 transition-opacity">
                <span className="text-white text-[10px]">▶</span>
              </div>
            </div>
            <div className="min-w-0">
              <p className="text-[10px] font-black text-white truncate leading-tight group-hover/yt:text-rose-400 transition-colors uppercase">{video.title}</p>
              <p className="text-[9px] font-bold text-slate-500 truncate mt-1">{video.channel}</p>
            </div>
          </a>
        ))}
      </div>
    </div>
  );
};

export const RecommendationsPage = () => {
  const { user } = useAuth();
  const [recData, setRecData] = useState(null);
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  // Practice Session State
  const [practiceSession, setPracticeSession] = useState(null); // { topicId, topicName, questions }
  const [currentQIdx, setCurrentQIdx] = useState(0);
  const [selectedAnswer, setSelectedAnswer] = useState(null);
  const [answered, setAnswered] = useState(false);
  const [score, setScore] = useState(0);
  const [sessionComplete, setSessionComplete] = useState(false);
  const [practiceLoading, setPracticeLoading] = useState(false);

  const startPractice = async (topicId, topicName) => {
    setPracticeLoading(true);
    try {
      const res = await quizService.getQuizzes(topicId);
      const questions = res.data.data || [];
      if (questions.length === 0) return alert('No practice questions available for this topic yet.');
      // Pick random 5
      const shuffled = [...questions].sort(() => Math.random() - 0.5).slice(0, 5);
      setPracticeSession({ topicId, topicName, questions: shuffled });
      setCurrentQIdx(0);
      setSelectedAnswer(null);
      setAnswered(false);
      setScore(0);
      setSessionComplete(false);
    } catch (e) {
      console.error('Failed to fetch practice questions:', e);
    } finally {
      setPracticeLoading(false);
    }
  };

  const handleAnswer = async (option) => {
    if (answered) return;
    setSelectedAnswer(option);
    setAnswered(true);
    const q = practiceSession.questions[currentQIdx];
    const isCorrect = option === q.correct_answer;
    if (isCorrect) setScore(s => s + 1);
    // Submit result
    try {
      await quizService.submitQuiz(user.id, q.id, practiceSession.topicId, option, 30);
    } catch (e) { /* silent */ }
  };

  const handleNext = () => {
    const total = practiceSession.questions.length;
    if (currentQIdx + 1 >= total) {
      setSessionComplete(true);
    } else {
      setCurrentQIdx(i => i + 1);
      setSelectedAnswer(null);
      setAnswered(false);
    }
  };

  const closePractice = () => {
    setPracticeSession(null);
    setSessionComplete(false);
  };

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [recsRes, statsRes] = await Promise.all([
          recommendationService.getRecommendations(user.id),
          recommendationService.getPerformanceMetrics(user.id)
        ]);
        setRecData(recsRes.data.data);
        setStats(statsRes.data.data);
      } catch (error) {
        console.error('Error fetching recommendations:', error);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [user.id]);

  if (loading) {
    return (
      <PageLayout>
        <div className="flex items-center justify-center h-screen bg-[#0F172A]">
          <div className="flex flex-col items-center gap-4">
            <div className="w-12 h-12 border-4 border-violet-600 border-t-transparent rounded-full animate-spin"></div>
            <p className="text-slate-500 font-black animate-pulse uppercase tracking-[0.2em] text-[10px]">Analyzing Data</p>
          </div>
        </div>
      </PageLayout>
    );
  }

  // Activity Heatmap Logic (Last 6 months)
  const renderHeatmap = () => {
    const days = 180;
    const activityMap = {};
    stats?.activity?.forEach(a => {
      const dateStr = new Date(a.date).toDateString();
      activityMap[dateStr] = a.count;
    });

    return (
      <div className="grid grid-cols-[repeat(auto-fill,minmax(12px,1fr))] gap-1.5">
        {[...Array(days)].map((_, i) => {
          const d = new Date();
          d.setDate(d.getDate() - (days - 1 - i));
          const count = activityMap[d.toDateString()] || 0;
          return (
            <div
              key={i}
              className={`w-3.5 h-3.5 rounded-[3px] transition-all hover:ring-2 ring-violet-400 cursor-pointer ${
                count > 5 ? 'bg-violet-500 shadow-[0_0_10px_rgba(139,92,246,0.3)]' :
                count > 2 ? 'bg-violet-700' :
                count > 0 ? 'bg-violet-900/60' :
                'bg-white/5'
              }`}
              title={`${count} activities on ${d.toDateString()}`}
            />
          );
        })}
      </div>
    );
  };

  return (
    <PageLayout>
      <div className="min-h-screen bg-[var(--bg-color)] p-6 lg:p-10 transition-colors duration-300">
        <div className="max-w-7xl mx-auto space-y-12">
          
          {/* Pro Header - Unified Theme */}
          <header className="flex flex-col md:flex-row md:items-end justify-between gap-6">
            <div>
              <h1 className="text-4xl font-black text-[var(--text-primary)] leading-tight tracking-tighter flex items-center gap-5">
                <span className="p-4 bg-violet-600 text-white rounded-[1.5rem] shadow-2xl shadow-violet-900/20">🎯</span>
                SKILL DASHBOARD
              </h1>
              <p className="text-[var(--text-secondary)] font-black text-[10px] uppercase tracking-[0.4em] mt-4 px-1 opacity-70">
                AI Driven Performance Insights
              </p>
            </div>
            <div className="flex items-center gap-4">
              <div className="bg-[var(--card-bg)] px-8 py-5 rounded-[2rem] shadow-2xl border border-white/5 text-center transition-transform hover:scale-105">
                <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest mb-2">Current Level</p>
                <p className={`text-2xl font-black ${
                  recData?.level === 'Advanced' ? 'text-purple-400' : recData?.level === 'Intermediate' ? 'text-violet-400' : 'text-orange-400'
                }`}>
                  {recData?.level || 'Beginner'}
                </p>
              </div>
            </div>
          </header>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
            {/* Left Column: Progress & Heatmap - Unified Theme */}
            <div className="lg:col-span-4 space-y-10">
              {/* Difficulty Breakdown */}
              <motion.div 
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="bg-[var(--card-bg)] p-10 rounded-[3rem] shadow-2xl border border-white/5 transition-all hover:border-white/10"
              >
                <h3 className="text-xs font-black text-[var(--text-secondary)] uppercase tracking-widest mb-12 text-center">Learning Progress</h3>
                <div className="space-y-10">
                  {['easy', 'medium', 'hard'].map((diff) => {
                    const data = stats?.difficultyStats?.[diff] || { solved: 0, total: 1 };
                    const pct = Math.round((data.solved / (data.total || 1)) * 100);
                    return (
                      <div key={diff}>
                        <div className="flex justify-between items-end mb-4">
                          <span className={`text-[11px] font-black uppercase tracking-widest ${
                            diff === 'easy' ? 'text-emerald-400' : diff === 'medium' ? 'text-amber-400' : 'text-rose-400'
                          }`}>{diff} level</span>
                          <span className="text-lg font-black text-white">{data.solved}</span>
                        </div>
                        <div className="h-2 w-full bg-white/5 rounded-full overflow-hidden border border-white/5">
                          <motion.div 
                            initial={{ width: 0 }}
                            animate={{ width: `${pct}%` }}
                            className={`h-full rounded-full shadow-[0_0_10px_currentColor] ${
                              diff === 'easy' ? 'bg-emerald-500' : diff === 'medium' ? 'bg-amber-500' : 'bg-rose-500'
                            }`}
                          />
                        </div>
                      </div>
                    );
                  })}
                </div>
                <div className="mt-12 pt-10 border-t border-white/5 text-center">
                  <p className="text-5xl font-black text-[var(--text-primary)] tracking-tighter">
                    {stats?.totalQuizzes}
                    <span className="text-[11px] text-[var(--text-secondary)] font-black uppercase tracking-widest ml-4 opacity-70">Total Solved</span>
                  </p>
                </div>
              </motion.div>

              {/* Mastery Gauge - High Impact */}
              <div className="bg-gradient-to-br from-violet-600 to-indigo-800 p-12 rounded-[3.5rem] text-white overflow-hidden relative group shadow-2xl border border-white/10 transition-all hover:scale-[1.02]">
                <div className="absolute top-0 right-0 p-10 opacity-10 transform scale-150 group-hover:rotate-12 transition-transform">
                  <span className="text-8xl">📊</span>
                </div>
                <h3 className="text-[10px] font-black uppercase tracking-[0.2em] opacity-60 mb-3">Global Mastery</h3>
                <p className="text-6xl font-black mb-10 tracking-tighter">{stats?.mastery}%</p>
                <div className="w-full bg-white/10 h-2.5 rounded-full mb-8 border border-white/5 overflow-hidden">
                  <motion.div 
                    initial={{ width: 0 }}
                    animate={{ width: `${stats?.mastery}%` }}
                    className="bg-white h-full rounded-full shadow-[0_0_20px_rgba(255,255,255,0.6)]"
                  />
                </div>
                <p className="text-[11px] font-black opacity-80 leading-relaxed uppercase tracking-widest">
                  Performance-weighted achievement score
                </p>
              </div>
            </div>

            {/* Right Column: Heatmap, Insight, Topics - Unified Theme */}
            <div className="lg:col-span-8 space-y-10">
              
              {/* Heatmap Section */}
              <motion.div 
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="bg-[var(--card-bg)] p-10 rounded-[3.5rem] shadow-2xl border border-white/5 transition-all hover:border-white/10"
              >
                <div className="flex items-center justify-between mb-10">
                  <div className="space-y-2">
                    <h3 className="text-xs font-black text-[var(--text-secondary)] uppercase tracking-widest">Activity History</h3>
                    <p className="text-[10px] font-bold text-[var(--text-secondary)] uppercase tracking-wider opacity-60">Consistency is the key to mastery</p>
                  </div>
                  <div className="flex gap-2.5 items-center text-[10px] font-black text-slate-500 uppercase tracking-tighter bg-white/5 px-5 py-2.5 rounded-full border border-white/5">
                    <span>Less</span>
                    <div className="w-3 h-3 bg-white/5 rounded-[3px]"></div>
                    <div className="w-3 h-3 bg-violet-900/60 rounded-[3px]"></div>
                    <div className="w-3 h-3 bg-violet-700 rounded-[3px]"></div>
                    <div className="w-3 h-3 bg-violet-500 rounded-[3px]"></div>
                    <span>More</span>
                  </div>
                </div>
                <div className="p-2">
                  {renderHeatmap()}
                </div>
              </motion.div>

              {/* Adaptive Insight Section - High Impact */}
              <AnimatePresence>
                {recData?.insight && (
                  <motion.div 
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: 'auto', opacity: 1 }}
                    className="bg-gradient-to-r from-violet-900/40 to-transparent p-12 rounded-[3.5rem] border border-violet-500/20 flex items-center gap-10 relative overflow-hidden group backdrop-blur-3xl shadow-2xl"
                  >
                    <div className="w-20 h-20 bg-white/5 rounded-3xl shadow-2xl flex items-center justify-center text-4xl shrink-0 group-hover:scale-110 group-hover:bg-white/10 transition-all border border-white/10">⚡</div>
                    <div className="relative z-10">
                      <p className="text-[11px] font-black text-violet-400 uppercase tracking-[0.3em] mb-4 flex items-center gap-3">
                        <span className="w-2 h-2 bg-white rounded-full animate-pulse shadow-[0_0_10px_white]"></span>
                        Assessment Insight
                      </p>
                      <p className="text-white font-bold text-xl leading-relaxed tracking-tight">{recData.insight}</p>
                    </div>
                    <div className="absolute right-0 top-0 -mr-20 -mt-20 w-64 h-64 bg-violet-600/10 rounded-full blur-[100px] group-hover:scale-150 transition-transform duration-1000"></div>
                  </motion.div>
                )}
              </AnimatePresence>

              {/* Suggested Domains - Unified Theme Grid */}
              <div className="space-y-10">
                <div className="flex items-center justify-between px-4">
                  <div className="space-y-2">
                    <h3 className="text-xs font-black text-slate-500 uppercase tracking-widest">Recommended Learning Path</h3>
                    <p className="text-[10px] font-bold text-slate-600 uppercase tracking-wider">Tailored for your current level</p>
                  </div>
                  <p className="text-[10px] font-black text-violet-400 uppercase cursor-pointer hover:text-violet-300 tracking-[0.2em] bg-white/5 px-6 py-3 rounded-full border border-white/5 transition-all">View All Domains</p>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                  {(recData?.suggestedDomains || []).map((domain, i) => (
                    <motion.div
                      key={domain.id}
                      initial={{ opacity: 0, x: 20 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: i * 0.1 }}
                      className="group bg-[var(--card-bg)] p-10 rounded-[3rem] border border-white/5 hover:border-violet-500/30 transition-all cursor-pointer shadow-2xl relative overflow-hidden"
                    >
                      <Link to={`/topics/${domain.id}`} className="absolute inset-0 z-0" />
                      <div className="relative z-10">
                        <div className="flex items-center justify-between mb-10">
                        <div className="w-16 h-16 bg-white/5 rounded-2xl flex items-center justify-center text-3xl group-hover:scale-110 group-hover:bg-white/10 group-hover:shadow-2xl transition-all border border-white/10">
                          {domain.name === 'Python' ? '🐍' : 
                           domain.name === 'Java' ? '☕' : 
                           domain.name === 'JavaScript' ? '📜' : 
                           domain.name === 'Machine Learning' ? '🤖' : 
                           domain.name === 'SQL' ? '📊' : '📘'}
                        </div>
                        <Link 
                          to={`/topics/${domain.id}`}
                          className="px-8 py-3 bg-violet-600 text-white rounded-2xl text-[10px] font-black hover:bg-violet-700 opacity-0 group-hover:opacity-100 transition-all uppercase tracking-[0.3em] shadow-2xl"
                        >
                          Start Study
                        </Link>
                      </div>
                      <h4 className="text-2xl font-black text-white mb-4 tracking-tighter">{domain.name}</h4>
                      <div className="flex flex-col gap-4">
                        <div className="w-full h-2 bg-white/5 rounded-full overflow-hidden border border-white/5 flex">
                           <motion.div 
                             initial={{ width: 0 }}
                             animate={{ width: `${domain.percentage}%` }}
                             className="h-full bg-violet-900/40 rounded-full" 
                           />
                           {domain.sessionPercentage > 0 && (
                             <motion.div 
                               initial={{ width: 0 }}
                               animate={{ width: `${domain.sessionPercentage}%` }}
                               className="h-full bg-violet-400 shadow-[0_0_15px_rgba(139,92,246,0.6)] rounded-full -ml-1" 
                             />
                           )}
                        </div>
                        <div className="flex justify-between items-center px-1">
                           <span className="text-[11px] font-black text-slate-500 uppercase tracking-widest">{domain.percentage}% Mastery</span>
                           {domain.sessionSolved > 0 && (
                             <span className="text-[10px] font-black text-violet-400 uppercase tracking-widest bg-violet-500/10 px-3 py-1 rounded-lg">+{domain.sessionSolved} Recents</span>
                           )}
                        </div>
                      </div>
                    </div>
                  </motion.div>
                ))}
                </div>
              </div>

               {/* Weak Points + Practice - Unified Theme */}
              <div className="bg-[var(--card-bg)] p-12 rounded-[4rem] border border-white/5 shadow-2xl transition-all hover:border-white/10">
                <div className="flex items-center justify-between mb-12">
                  <div className="space-y-2">
                    <h3 className="text-xs font-black text-[var(--text-secondary)] uppercase tracking-tighter">
                      {stats?.sessionWeakTopics?.length > 0 ? 'SESSION WEAKNESS — TARGETED DRILLS' : 'HISTORICAL WEAKNESS — TARGETED DRILLS'}
                    </h3>
                    <p className="text-[10px] font-bold text-slate-600 uppercase tracking-widest">
                      {stats?.sessionWeakTopics?.length > 0 ? 'Identified from your latest activity' : 'Precision training required'}
                    </p>
                  </div>
                  <span className={`px-6 py-2.5 text-[11px] font-black uppercase tracking-[0.2em] rounded-full border ${
                    stats?.sessionWeakTopics?.length > 0 ? 'bg-violet-500/10 text-violet-400 border-violet-500/20' : 'bg-rose-500/10 text-rose-400 border-rose-500/20'
                  }`}>
                    {(stats?.sessionWeakTopics?.length > 0 ? stats.sessionWeakTopics : stats.weakTopics)?.length || 0} Vulnerabilities
                  </span>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
                  {((stats?.sessionWeakTopics?.length > 0 ? stats.sessionWeakTopics : stats.weakTopics) || []).length > 0 ? (stats?.sessionWeakTopics?.length > 0 ? stats.sessionWeakTopics : stats.weakTopics).map((item, i) => (
                    <div key={i} className="flex flex-col p-10 bg-white/[0.04] backdrop-blur-xl rounded-[3rem] border border-white/10 hover:border-rose-500/40 transition-all group shadow-2xl relative overflow-hidden h-full">
                      {/* Card Header: Icon + Status */}
                      <div className="flex justify-between items-start mb-10">
                        <div className="w-16 h-16 bg-rose-500/10 rounded-2xl flex items-center justify-center text-4xl group-hover:scale-110 group-hover:rotate-12 transition-all duration-500 shadow-lg shadow-rose-900/20">
                          📉
                        </div>
                        <div className="text-right">
                          <span className="px-4 py-2 bg-rose-500/20 text-rose-400 text-[10px] font-black uppercase tracking-[0.2em] rounded-xl border border-rose-500/30">
                            BASELINE {Math.round(item.accuracy)}%
                          </span>
                        </div>
                      </div>

                      {/* Main Concept Identity */}
                      <div className="flex-1 mb-10">
                        <p className="text-[10px] font-black text-rose-500/60 uppercase tracking-[0.4em] mb-4">Target Concept</p>
                        <h4 className="text-xl font-black text-white mb-6 tracking-tighter leading-tight break-words uppercase">
                          {item.name}
                        </h4>
                        
                        <div className="space-y-4">
                          <div className="flex justify-between items-end mb-1">
                            <span className="text-[9px] font-black text-slate-500 uppercase tracking-widest">Growth Required</span>
                            <span className="text-sm font-black text-white tracking-tighter">{Math.round(item.accuracy)}%</span>
                          </div>
                          <div className="h-1.5 w-full bg-white/5 rounded-full overflow-hidden border border-white/5 p-0.5">
                            <motion.div 
                              initial={{ width: 0 }}
                              animate={{ width: `${item.accuracy}%` }}
                              className="h-full bg-gradient-to-r from-rose-600 to-rose-400 shadow-[0_0_20px_rgba(244,63,94,0.6)] rounded-full" 
                            />
                          </div>
                        </div>
                      </div>

                      {/* Explicit Action */}
                      <button
                        onClick={() => startPractice(item.topicId || item.topic_id, item.name)}
                        disabled={practiceLoading}
                        className="w-full py-6 bg-white text-rose-600 hover:bg-rose-500 hover:text-white text-[11px] font-black uppercase tracking-[0.5em] rounded-[1.5rem] transition-all duration-300 active:scale-95 disabled:opacity-50 shadow-2xl shadow-black/20"
                      >
                        {practiceLoading ? 'SYNCING...' : '🎯 START DRILL'}
                      </button>

                      {/* Explicit per-topic YouTube Tutorials */}
                      <LaggingTopicTutorials topicName={item.name} />
                    </div>
                  )) : (
                    <div className="col-span-1 sm:col-span-2 lg:col-span-3 text-center py-20 bg-white/5 rounded-[4rem] border border-dashed border-white/10">
                      <p className="text-7xl mb-6">🏆</p>
                      <p className="text-white font-black text-2xl tracking-tighter">MASTERY SECURED</p>
                      <p className="text-slate-500 text-sm font-bold uppercase tracking-widest mt-3 opacity-60">No critical weaknesses detected.</p>
                    </div>
                  )}
                </div>
              </div>

              {/* Practice Session Modal - High Fidelity */}
              <AnimatePresence>
                {practiceSession && (
                  <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    className="fixed inset-0 bg-[#0F172A]/80 backdrop-blur-xl z-50 flex items-center justify-center p-4 lg:p-10"
                  >
                    <motion.div 
                      initial={{ scale: 0.95, y: 30 }}
                      animate={{ scale: 1, y: 0 }}
                      className="bg-[#1E293B] rounded-[4rem] shadow-[0_0_100px_rgba(0,0,0,0.5)] w-full max-w-3xl overflow-hidden border border-white/10"
                    >
                      {/* Session Header */}
                      <div className="p-10 lg:p-12 bg-gradient-to-br from-violet-600 to-indigo-900 text-white relative">
                        <div className="flex items-center justify-between mb-6">
                          <div>
                            <p className="text-[11px] font-black uppercase tracking-[0.5em] text-violet-200 mb-2 opacity-80">Targeted Precision Practice</p>
                            <h3 className="text-4xl font-black tracking-tighter">{practiceSession.topicName}</h3>
                          </div>
                          <button onClick={closePractice} className="w-12 h-12 bg-white/10 hover:bg-white/20 rounded-2xl flex items-center justify-center text-xl transition-all border border-white/5">✕</button>
                        </div>
                        {!sessionComplete && (
                          <div className="flex items-center gap-6 mt-10">
                            <div className="flex-1 h-3 bg-black/20 rounded-full border border-white/10 overflow-hidden">
                              <motion.div 
                                initial={{ width: 0 }}
                                animate={{ width: `${((currentQIdx) / practiceSession.questions.length) * 100}%` }}
                                className="h-full bg-white rounded-full transition-all shadow-[0_0_20px_white]" 
                              />
                            </div>
                            <span className="text-[11px] font-black uppercase tracking-[0.2em] text-white whitespace-nowrap">{currentQIdx + 1} / {practiceSession.questions.length} Sessions</span>
                          </div>
                        )}
                        <div className="absolute -bottom-20 -right-20 w-80 h-80 bg-white/5 rounded-full blur-3xl pointer-events-none"></div>
                      </div>

                      <div className="p-12">
                        {sessionComplete ? (
                          // Results Screen
                          <div className="text-center space-y-12 py-8">
                            <motion.div 
                              initial={{ scale: 0, rotate: -20 }}
                              animate={{ scale: 1, rotate: 0 }}
                              transition={{ type: 'spring', damping: 10 }}
                              className="text-9xl"
                            >
                              {score >= practiceSession.questions.length * 0.8 ? '🎉' : score >= practiceSession.questions.length * 0.5 ? '⭐️' : '💪'}
                            </motion.div>
                            <div className="space-y-4">
                               <p className="text-[11px] font-black uppercase tracking-[0.5em] text-slate-500 mb-2">Final Performance Index</p>
                               <div className="flex items-center justify-center gap-6">
                                  <p className="text-8xl font-black text-white tracking-tighter">{score}</p>
                                  <span className="text-4xl text-slate-800 font-black">/</span>
                                  <p className="text-8xl font-black text-slate-700 tracking-tighter">{practiceSession.questions.length}</p>
                               </div>
                            </div>
                            <div className="p-10 rounded-[2.5rem] border-2 text-lg font-black leading-relaxed tracking-tight"
                              style={{ 
                                background: score >= practiceSession.questions.length * 0.8 ? 'rgba(16, 185, 129, 0.1)' : 'rgba(245, 158, 11, 0.1)',
                                borderColor: score >= practiceSession.questions.length * 0.8 ? 'rgba(16, 185, 129, 0.2)' : 'rgba(245, 158, 11, 0.2)',
                                color: score >= practiceSession.questions.length * 0.8 ? '#34D399' : '#FBBF24' 
                              }}>
                              {score >= practiceSession.questions.length * 0.8 ? 'EXCEPTIONAL MASTERY DEMONSTRATED. DATA POINTS SUGGEST READINESS FOR HIGHER DIFFICULTY TRACKS.' :
                               score >= practiceSession.questions.length * 0.5 ? 'SUBSTANTIAL PROGRESS LOGGED. CONTINUED ITERATION WILL SOLIDIFY CORE CONCEPT RETENTION.' :
                               'VALUABLE DATA ACQUIRED. MASTERY IS AN ITERATIVE PROCESS. RE-SYNC WITH STUDY MODULES RECOMMENDED.'}
                            </div>
                            <div className="flex gap-6 pt-6">
                              <button onClick={() => startPractice(practiceSession.topicId, practiceSession.topicName)} className="flex-1 py-6 bg-violet-600 text-white font-black text-[12px] uppercase tracking-[0.3em] rounded-[2rem] hover:bg-violet-700 transition-all shadow-2xl">🔄 RE-RUN DRILL</button>
                              <button onClick={closePractice} className="flex-1 py-6 bg-white/5 text-white font-black text-[12px] uppercase tracking-[0.3em] rounded-[2rem] hover:bg-white/10 transition-all border border-white/10">✓ COMPLETE SESSION</button>
                            </div>
                          </div>
                        ) : (() => {
                          const q = practiceSession.questions[currentQIdx];
                          const options = typeof q.options === 'string' ? JSON.parse(q.options) : q.options;
                          const optArray = Array.isArray(options) ? options : Object.values(options);
                          return (
                            <div className="space-y-12">
                              {/* Question Section */}
                              <div className="space-y-6">
                                <span className="px-5 py-2 bg-violet-500/10 text-violet-400 text-[10px] font-black uppercase tracking-[0.4em] rounded-xl border border-violet-500/20">Operational Scenario {currentQIdx + 1}</span>
                                <h4 className="text-3xl font-black text-white leading-[1.1] tracking-tighter">{q.question}</h4>
                              </div>

                              {/* Options Grid */}
                              <div className="grid gap-4">
                                {optArray.map((option, oIdx) => {
                                  const isSelected = selectedAnswer === option;
                                  const isCorrect = option === q.correct_answer;
                                  let style = 'border-white/5 bg-white/5 hover:bg-white/10 hover:border-violet-500/50 hover:shadow-2xl';
                                  if (answered) {
                                    if (isCorrect) style = 'border-emerald-500/50 bg-emerald-500/10 shadow-[0_0_30px_rgba(16,185,129,0.1)]';
                                    else if (isSelected) style = 'border-rose-500/50 bg-rose-500/10 shadow-[0_0_30px_rgba(244,63,94,0.1)]';
                                    else style = 'border-white/5 opacity-20 grayscale scale-[0.98]';
                                  }
                                  return (
                                    <button
                                      key={oIdx}
                                      onClick={() => handleAnswer(option)}
                                      disabled={answered}
                                      className={`flex items-center gap-6 p-6 rounded-[2rem] border-2 text-left transition-all disabled:cursor-default group ${style}`}
                                    >
                                      <span className={`w-12 h-12 rounded-2xl flex items-center justify-center font-black text-sm flex-shrink-0 transition-all ${
                                        answered && isCorrect ? 'bg-emerald-500 text-white shadow-[0_0_15px_rgba(16,185,129,0.5)] rotate-[360deg]' :
                                        answered && isSelected ? 'bg-rose-500 text-white shadow-[0_0_15px_rgba(244,63,94,0.5)]' :
                                        'bg-white/10 text-slate-500 group-hover:text-white'
                                      }`}>
                                        {answered ? (isCorrect ? '✓' : isSelected ? '✕' : String.fromCharCode(65 + oIdx)) : String.fromCharCode(65 + oIdx)}
                                      </span>
                                      <span className={`text-lg font-black tracking-tight ${
                                        answered && isCorrect ? 'text-emerald-400' :
                                        answered && isSelected && !isCorrect ? 'text-rose-400' :
                                        'text-slate-200'
                                      }`}>{option}</span>
                                    </button>
                                  );
                                })}
                              </div>

                              {/* Feedback + Next Action */}
                              {answered && (
                                <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="space-y-8">
                                  {q.explanation && (
                                    <div className="p-8 bg-white/5 rounded-[2.5rem] border border-white/5 flex gap-6 backdrop-blur-3xl shadow-2xl">
                                      <span className="text-4xl pt-1">💡</span>
                                      <div className="flex-1">
                                        <p className="text-[11px] font-black text-violet-400 uppercase tracking-[0.3em] mb-3">Module Context Update</p>
                                        <p className="text-base text-slate-300 font-bold leading-relaxed tracking-tight">{q.explanation}</p>
                                      </div>
                                    </div>
                                  )}
                                  <button
                                    onClick={handleNext}
                                    className="w-full py-6 bg-white text-violet-900 font-black text-[12px] uppercase tracking-[0.4em] rounded-[2.5rem] hover:bg-violet-50 transition-all active:scale-95 shadow-[0_20px_40px_rgba(255,255,255,0.1)]"
                                  >
                                    {currentQIdx + 1 >= practiceSession.questions.length ? '🏁 TERMINATE & ANALYZE' : 'NEXT SEQUENCE →'}
                                  </button>
                                </motion.div>
                              )}
                            </div>
                          );
                        })()}
                      </div>
                    </motion.div>
                  </motion.div>
                )}
              </AnimatePresence>

            </div>
          </div>
        </div>
      </div>
    </PageLayout>
  );
};

export default RecommendationsPage;
