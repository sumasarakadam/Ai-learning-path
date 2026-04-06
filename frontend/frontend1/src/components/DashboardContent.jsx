import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Line, Bar, Doughnut } from 'react-chartjs-2';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  ArcElement,
  Title,
  Tooltip,
  Legend,
  Filler
} from 'chart.js';
import { quizService, recommendationService } from '../services/api';
import { useNavigate } from 'react-router-dom';
import { useTheme } from '../context/ThemeContext';
import Chatbot from './Chatbot';

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  ArcElement,
  Title,
  Tooltip,
  Legend,
  Filler
);

const DashboardContent = ({ user }) => {
  const navigate = useNavigate();
  const [stats, setStats] = useState({
    totalQuizzes: 0,
    availableQuizzes: 0,
    correctAnswers: 0,
    accuracy: 0,
    mastery: 0,
    weakTopics: [],
    sessionWeakTopics: [],
    todayCount: 0,
    recentResults: [],
    activity: [],
    latestSession: { total: 0, correct: 0, accuracy: 0 }
  });
  const [recs, setRecs] = useState(null);
  const [loading, setLoading] = useState(true);
  const [selectedDomain, setSelectedDomain] = useState('Python');
  const [isChatOpen, setIsChatOpen] = useState(false);

  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        const [metricsRes, recsRes, resultsRes] = await Promise.all([
          recommendationService.getPerformanceMetrics(user.id),
          recommendationService.getRecommendations(user.id),
          quizService.getResults(user.id)
        ]);
        
        const mData = metricsRes.data.data || metricsRes.data;
        const results = Array.isArray(resultsRes.data.data) ? resultsRes.data.data : (Array.isArray(resultsRes.data) ? resultsRes.data : []);
        
        // Aggregate raw results into meaningful sessions for the chart
        const aggregateSessions = (data) => {
          if (!data || data.length === 0) return [];
          const sorted = [...data].sort((a, b) => new Date(a.attempted_at) - new Date(b.attempted_at));
          const sessions = [];
          let currentSession = null;
          
          sorted.forEach(r => {
            const time = new Date(r.attempted_at).getTime();
            // Session threshold: 10 minutes
            if (!currentSession || time - currentSession.endTime > 10 * 60 * 1000) {
              if (currentSession) sessions.push(currentSession);
              currentSession = {
                topic: r.topic_name || 'Quiz',
                startTime: time,
                endTime: time,
                correct: r.is_correct ? 1 : 0,
                total: 1,
                date: new Date(r.attempted_at).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })
              };
            } else {
              currentSession.endTime = time;
              if (r.is_correct) currentSession.correct++;
              currentSession.total++;
            }
          });
          if (currentSession) sessions.push(currentSession);
          return sessions;
        };

        const sessionResults = aggregateSessions(results);
        const sessionCount = sessionResults.length;
        
        // Calculate session-based accuracy
        const totalSessionAccuracy = sessionResults.reduce((acc, s) => acc + (s.correct / s.total), 0);
        const sessionAccuracy = sessionCount > 0 ? Math.round((totalSessionAccuracy / sessionCount) * 100) : mData.accuracy;

        setStats({
          totalQuizzes: sessionCount,
          totalQuestions: mData.totalQuizzes || 0,
          availableQuizzes: mData.availableQuizzes || 0,
          totalCorrect: mData.totalCorrect || 0,
          accuracy: sessionAccuracy,
          mastery: mData.mastery || 0,
          streak: mData.streak || 0,
          weakTopics: mData.weakTopics || [],
          sessionWeakTopics: mData.sessionWeakTopics || [],
          todayCount: mData.todayCount || 0,
          activity: mData.activity || [],
          recentResults: results,
          sessionResults: sessionResults,
          latestSession: sessionResults.length > 0 
            ? { 
                total: sessionResults[sessionResults.length - 1].total, 
                correct: sessionResults[sessionResults.length - 1].correct, 
                accuracy: Math.round((sessionResults[sessionResults.length - 1].correct / sessionResults[sessionResults.length - 1].total) * 100) 
              }
            : (mData.latestSession || { total: 0, correct: 0, accuracy: 0 })
        });
        setRecs(recsRes.data.data || recsRes.data);
      } catch (error) {
        console.error('Error fetching dashboard data:', error);
      } finally {
        setLoading(false);
      }
    };
    fetchDashboardData();
  }, [user.id]);

  const { isDark, toggleTheme } = useTheme();

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center h-full min-h-[400px]">
        <div className="w-10 h-10 border-4 border-indigo-600 border-t-transparent rounded-full animate-spin mb-4"></div>
        <p className="text-slate-500 font-bold uppercase tracking-widest text-xs">Syncing Analytics...</p>
      </div>
    );
  }

  // Charts Mappings
  const sessionResults = stats.sessionResults || [];
  const activityList = Array.isArray(stats.activity) ? stats.activity : [];
  const suggestedDomains = Array.isArray(recs?.suggestedDomains) ? recs.suggestedDomains : [];

  const scoreTrendData = {
    labels: sessionResults.length > 0 
      ? sessionResults.slice(-8).map(s => `${s.topic} (${s.date})`) 
      : ['Python', 'SQL', 'Java'],
    datasets: [{
      label: 'Performance',
      data: sessionResults.length > 0 
        ? sessionResults.slice(-8).map(s => Math.round((s.correct / s.total) * 100)) 
        : [65, 80, 75],
      fill: true,
      borderColor: '#6366F1',
      backgroundColor: 'rgba(99, 102, 241, 0.1)',
      borderWidth: 3,
      tension: 0.45,
      pointRadius: 6,
      pointHoverRadius: 9,
      pointBackgroundColor: '#fff',
      pointBorderColor: '#6366F1',
      pointBorderWidth: 3
    }]
  };

  const topicMasteryData = {
    labels: suggestedDomains.length > 0 
      ? suggestedDomains.map(d => d.name) 
      : ['Python', 'ML', 'Java', 'SQL'],
    datasets: [{
      label: 'Mastery',
      data: suggestedDomains.length > 0 
        ? suggestedDomains.map(d => d.percentage) 
        : [82, 45, 60, 30],
      backgroundColor: '#6366F1',
      borderRadius: 20,
      maxBarThickness: 32,
      hoverBackgroundColor: '#4F46E5'
    }]
  };

  const finalActivityLabels = activityList.length === 1 
    ? ['Start', new Date(activityList[0].date).toLocaleDateString('en-US', { day: 'numeric', month: 'short' })]
    : activityList.length > 0 
      ? activityList.slice(-10).map(a => new Date(a.date).toLocaleDateString('en-US', { day: 'numeric', month: 'short' })) 
      : ['Mar 1', 'Mar 3', 'Mar 5', 'Mar 7', 'Mar 9', 'Mar 11', 'Mar 13'];

  const finalActivityData = activityList.length === 1 
    ? [0, parseInt(activityList[0].count)]
    : activityList.length > 0 
      ? activityList.slice(-10).map(a => parseInt(a.count)) 
      : [2, 5, 3, 8, 4, 6, 9];

  const activityData = {
    labels: finalActivityLabels,
    datasets: [{
      label: 'Engagement',
      data: finalActivityData,
      fill: true,
      backgroundColor: 'rgba(139, 92, 246, 0.08)',
      borderColor: '#8B5CF6',
      borderWidth: 3,
      tension: 0.4,
      pointRadius: 4,
      hoverPointRadius: 8
    }]
  };

  // Snapshot Metrics (Isolate the absolute last continuous block of activity - 60s gap threshold)
  const calculateLatestAttempt = (results) => {
    if (!results || results.length === 0) return null;
    // Sort descending (newest first)
    const sorted = [...results].sort((a, b) => new Date(b.attempted_at) - new Date(a.attempted_at));
    
    let correct = 0;
    let total = 0;
    let lastTime = new Date(sorted[0].attempted_at).getTime();
    
    for (const r of sorted) {
      const currentTime = new Date(r.attempted_at).getTime();
      // Increase threshold to 10 minutes to group a full quiz attempt
      if (lastTime - currentTime > 10 * 60 * 1000) break;
      
      lastTime = currentTime;
      total++;
      if (r.is_correct) correct++;
    }
    
    return { 
      correct, 
      total, 
      accuracy: Math.round((correct / total) * 100) 
    };
  };

  const latestAttempt = calculateLatestAttempt(stats.recentResults);
  const snapshotAccuracy = latestAttempt ? latestAttempt.accuracy : stats.accuracy;
  const snapshotCorrect = latestAttempt ? latestAttempt.correct : stats.totalCorrect;
  const snapshotTotal = latestAttempt ? latestAttempt.total : stats.totalQuestions;

  const donutData = {
    labels: ['Correct Solutions', 'Needs Review'],
    datasets: [{
      data: [stats.latestSession.correct, Math.max(0, stats.latestSession.total - stats.latestSession.correct)],
      backgroundColor: ['#10B981', '#F1F5F9'],
      borderWidth: 0,
      cutout: '75%'
    }]
  };

  const chartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: { display: false },
      tooltip: {
        backgroundColor: '#1E293B',
        padding: 12,
        titleFont: { size: 14, weight: 'bold' },
        bodyFont: { size: 13 },
        cornerRadius: 8,
        displayColors: false,
        callbacks: {
           title: (context) => {
              const session = sessionResults.slice(-8)[context[0].dataIndex];
              return session ? `${session.topic}` : context[0].label;
           },
           label: (context) => {
              const session = sessionResults.slice(-8)[context.dataIndex];
              return session 
                ? [`Score: ${context.parsed.y}%`, `${session.correct}/${session.total} Correct`]
                : `Score: ${context.parsed.y}%`;
           }
        }
      }
    },
    scales: {
      y: {
        max: 100,
        beginAtZero: true,
        grid: { color: '#F1F5F9' },
        ticks: { color: '#94A3B8', font: { size: 11, weight: '600' }, callback: (v) => `${v}%` }
      },
      x: {
        grid: { display: false },
        ticks: { 
          color: '#94A3B8', 
          font: { size: 9, weight: '700' },
          maxRotation: 45,
          minRotation: 45
        }
      }
    }
  };

  return (
    <div className="p-6 lg:p-10 space-y-10 bg-[var(--bg-color)]">
      
      {/* Personalized Header */}
      <header className="flex flex-col md:flex-row md:items-end justify-between gap-6">
        <div>
          <h1 className="text-4xl font-extrabold text-[var(--text-primary)] leading-tight tracking-tight">Welcome back, {user?.name || 'Student'}! 👋</h1>
          <p className="text-[var(--text-secondary)] font-medium text-lg mt-1">Your learning journey since <span className="text-violet-400 font-bold">March 15, 2026</span></p>
        </div>
        <div className="flex gap-4">
          <div className="bg-[var(--card-bg)] px-6 py-4 rounded-[1.8rem] shadow-xl border border-white/5 flex items-center gap-3 transition-transform hover:scale-105">
             <span className="text-2xl">🔥</span>
             <div>
               <p className="text-[10px] font-black uppercase text-slate-500 leading-none mb-1">Current Streak</p>
               <p className="font-black text-orange-400 text-xl tracking-tight">{stats.streak || 0} {stats.streak === 1 ? 'Day' : 'Days'}</p>
             </div>
          </div>
          {/* Dashboard Theme Toggle */}
          <button
            onClick={toggleTheme}
            className="bg-[var(--card-bg)] px-6 py-4 rounded-[1.8rem] shadow-xl border border-white/5 flex items-center gap-3 transition-transform hover:scale-105"
            title={isDark ? "Switch to Light Mode" : "Switch to Dark Mode"}
          >
             <span className="text-2xl">{isDark ? '🌙' : '☀️'}</span>
             <div className="text-left hidden sm:block">
               <p className="text-[10px] font-black uppercase text-slate-500 leading-none mb-1">Theme</p>
               <p className="font-black text-violet-400 text-sm tracking-tight">{isDark ? 'Dark Mode' : 'Light Mode'}</p>
             </div>
          </button>
          
          <div className="bg-[var(--card-bg)] px-6 py-4 rounded-[1.8rem] shadow-xl border border-white/5 flex items-center gap-3 transition-transform hover:scale-105">
             <span className="text-2xl">🏆</span>
             <div>
               <p className="text-[10px] font-black uppercase text-slate-500 leading-none mb-1">Learning Tier</p>
               <p className="font-black text-violet-400 text-xl tracking-tight">{recs?.level || 'Novice'}</p>
             </div>
          </div>
        </div>
      </header>

      {/* Analytics Snapshot - 6 cards */}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-5">
        {[
          { label: 'Total Quiz Attempts', val: stats.totalQuizzes, desc: 'Successful log entries', icon: '📝', color: 'text-[var(--text-primary)]', bg: 'bg-[var(--card-bg)]' },
          { label: 'Latest Score', val: `${stats.latestSession.accuracy}%`, desc: 'Quiz precision', icon: '🎯', color: 'text-emerald-400', bg: 'bg-[var(--card-bg)]' },
          { label: 'Current Mastery', val: `${stats.mastery}/100`, desc: 'Career learning pts', icon: '🏆', color: 'text-violet-400', bg: 'bg-[var(--card-bg)]' },
          { label: 'Learning Tier', val: recs?.level || 'Beginner', desc: 'Overall standing', icon: '⚖️', color: 'text-amber-400', bg: 'bg-[var(--card-bg)]' },
          { label: 'Current Weakness', val: (stats.sessionWeakTopics?.[0]?.name || stats.weakTopics?.[0]?.name) || 'None!', desc: 'Needs focus', icon: '⚠️', color: 'text-rose-400', bg: 'bg-[var(--card-bg)]', highlight: true },
          { label: 'Quizzes Taken Today', val: stats.todayCount, desc: 'Engagement pulse', icon: '🔍', color: 'text-violet-400', bg: 'bg-[var(--card-bg)]' }
        ].map((item, i) => (
          <motion.div key={i} whileHover={{ y: -6 }} className={`${item.bg} p-6 rounded-[2.2rem] shadow-2xl border ${item.highlight ? 'border-rose-500/20 bg-rose-500/5' : 'border-white/5'} flex flex-col items-center justify-center text-center transition-all hover:shadow-violet-500/5`}>
             <span className="text-2xl mb-2">{item.icon}</span>
             <p className="text-[10px] font-black uppercase tracking-wider text-slate-500 mb-1">{item.label}</p>
             <p className={`text-xl font-black ${item.color} leading-none mb-1 whitespace-nowrap overflow-hidden text-ellipsis w-full px-2`}>{item.val}</p>
             <p className="text-[9px] font-bold text-slate-500 uppercase tracking-tighter opacity-60 font-inter">{item.desc}</p>
          </motion.div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        
        {/* Main Column - Charts & AI */}
        <div className="lg:col-span-8 space-y-8">
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <div className="bg-[var(--card-bg)] p-10 rounded-[3rem] shadow-2xl border border-white/5 relative overflow-hidden group">
               <div className="flex justify-between items-center mb-8">
                  <div className="space-y-1">
                    <h3 className="text-xs font-black uppercase text-slate-500 tracking-widest flex items-center gap-2">
                      <span className="w-2 h-2 bg-violet-400 rounded-full animate-pulse"></span>
                      Performance History
                    </h3>
                    <p className="text-[10px] font-bold text-emerald-400 flex items-center gap-1 pl-4">
                      <span>↑</span> 14% Improvement
                    </p>
                  </div>
                  <div className="flex gap-1">
                    {[1,2,3,4,5].map(i => <div key={i} className="w-1 h-3 bg-violet-400/20 rounded-full"></div>)}
                  </div>
               </div>
               <div className="h-64">
                 <Line 
                    data={scoreTrendData} 
                    options={{
                        ...chartOptions,
                        scales: {
                            y: { ...chartOptions.scales.y, grid: { color: 'rgba(255,255,255,0.05)' } },
                            x: { ...chartOptions.scales.x, grid: { display: false } }
                        }
                    }} 
                 />
               </div>
               <div className="mt-8 flex justify-between items-center text-[10px] font-bold text-slate-500 uppercase tracking-widest px-2">
                 <span className="opacity-40 font-black text-[var(--text-secondary)]">Older Track</span>
                 <div className="flex items-center gap-4 bg-white/5 px-6 py-3 rounded-full border border-white/5">
                    <span className="text-[var(--text-primary)]">Current Phase</span>
                    <span className="w-1 h-1 bg-white/20 rounded-full"></span>
                    <span className="text-violet-400">Latest</span>
                 </div>
               </div>
            </div>
            <div className="bg-[var(--card-bg)] p-10 rounded-[3rem] shadow-2xl border border-white/5 group">
               <div className="flex justify-between items-center mb-8">
                  <h3 className="text-xs font-black uppercase text-slate-500 tracking-widest flex items-center gap-2">
                    <span className="w-2 h-2 bg-violet-500 rounded-full"></span>
                    Skill Proficiency
                  </h3>
                  <p className="text-[10px] font-bold text-slate-500 uppercase bg-white/5 px-3 py-1 rounded-full border border-white/5 italic">By Domain</p>
               </div>
               <div className="h-64">
                 <Bar 
                    data={topicMasteryData} 
                    options={{ 
                        ...chartOptions, 
                        scales: { 
                            y: { ...chartOptions.scales.y, grid: { color: 'rgba(255,255,255,0.05)' } },
                            x: { ...chartOptions.scales.x, grid: { display: false } } 
                        } 
                    }} 
                 />
               </div>
            </div>
          </div>

          <div className="bg-[var(--card-bg)] p-10 rounded-[3rem] shadow-2xl border border-white/5 group hover:border-violet-500/20 transition-all">
             <div className="flex justify-between items-center mb-8">
                <div className="space-y-1">
                  <h3 className="text-xs font-black uppercase text-slate-500 tracking-widest flex items-center gap-2">
                    <span className="w-2 h-2 bg-purple-400 rounded-full"></span>
                    Engagement Pulse
                  </h3>
                  <p className="text-slate-400 text-[10px] font-bold uppercase tracking-wider pl-4">Interactive Learning Timeline</p>
                </div>
                <div className="text-right">
                  <p className="text-4xl font-black text-[var(--text-primary)] leading-none tracking-tighter">
                    {stats.todayCount}
                  </p>
                  <p className="text-[9px] font-bold text-violet-400 uppercase tracking-widest mt-2 bg-violet-400/10 px-3 py-1 rounded-full inline-block">Today's Pulses</p>
                </div>
             </div>
             <div className="h-72">
                <Line 
                    data={activityData} 
                    options={{ 
                        ...chartOptions, 
                        scales: { 
                            y: { display: false },
                            x: { ...chartOptions.scales.x, grid: { display: false }, ticks: { ...chartOptions.scales.x.ticks, maxRotation: 0, minRotation: 0 } }
                        } 
                    }} 
                />
             </div>
          </div>

          {/* AI Recommendation Panel - Dynamic HERO */}
          <motion.div whileHover={{ scale: 1.005 }} className="bg-gradient-to-br from-violet-600 to-indigo-700 p-12 rounded-[4rem] shadow-2xl relative overflow-hidden text-white border border-white/10">
             <div className="relative z-10 flex flex-col lg:flex-row gap-12 items-center">
                <div 
                  onClick={() => setIsChatOpen(true)}
                  className="w-40 h-40 bg-white/10 backdrop-blur-xl rounded-full flex items-center justify-center border border-white/20 shrink-0 shadow-2xl group cursor-pointer hover:bg-white/20 transition-all"
                >
                   <span className="text-8xl group-hover:scale-110 transition-transform">🤖</span>
                </div>
                <div className="space-y-8 text-center lg:text-left">
                    <div className="space-y-3">
                      <div className="flex items-center gap-3">
                        <span className="px-5 py-2 bg-white/20 backdrop-blur-md text-[11px] font-black uppercase tracking-[0.2em] rounded-full shadow-lg">AI-Powered Next Step</span>
                        {recs?.isAiPowered && (
                          <span className="px-5 py-2 bg-emerald-500/30 backdrop-blur-md text-[10px] font-black uppercase tracking-[0.2em] rounded-full border border-emerald-500/40 text-emerald-100 flex items-center gap-2">
                             <div className="w-1.5 h-1.5 bg-emerald-400 rounded-full animate-pulse shadow-[0_0_8px_white]"></div>
                             RAG + LLM Unified
                          </span>
                        )}
                      </div>
                      <h2 className="text-5xl font-black tracking-tighter leading-none mt-4">Targeting: <span className="text-violet-200">{recs?.nextTopic || 'Neural Networks'}</span></h2>
                    </div>
                   <div className="bg-black/20 p-8 rounded-[2.5rem] border border-white/10 backdrop-blur-xl group hover:bg-black/30 transition-all">
                      <p className="text-violet-200 font-bold text-[11px] uppercase mb-3 tracking-widest flex items-center gap-2">
                        <span className="w-1.5 h-1.5 bg-white rounded-full shadow-[0_0_10px_white]"></span>
                        AI Personal Coach
                      </p>
                      <p className="text-white text-xl italic opacity-95 leading-relaxed font-semibold">
                        "{recs?.reason || 'Your performance analysis is initializing. Complete more quizzes to get personalized recommendations.'}"
                      </p>
                   </div>
                   
                   {/* YouTube Tutorials Section */}
                    {recs?.tutorials && recs.tutorials.length > 0 && (
                      <div className="space-y-4">
                        <p className="text-[10px] font-black text-violet-100 uppercase tracking-[0.3em]">Supplementary Video Tutorials</p>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                          {recs.tutorials.slice(0, 2).map((video, vIdx) => (
                            <a 
                              key={vIdx}
                              href={`https://www.youtube.com/watch?v=${video.videoId}`}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="flex items-center gap-4 p-4 bg-white/10 rounded-2xl hover:bg-white/20 border border-white/10 transition-all group/yt"
                            >
                              <div className="w-20 h-12 rounded-lg overflow-hidden relative shrink-0">
                                <img src={video.thumbnail} alt={video.title} className="w-full h-full object-cover" />
                                <div className="absolute inset-0 bg-black/40 flex items-center justify-center opacity-0 group-hover/yt:opacity-100 transition-opacity">
                                  <span className="text-white text-[10px]">▶</span>
                                </div>
                              </div>
                              <div className="min-w-0">
                                <p className="text-[10px] font-black text-white truncate leading-tight group-hover/yt:text-violet-200 transition-colors">{video.title}</p>
                                <p className="text-[9px] font-bold text-violet-200/60 truncate mt-1">{video.channel}</p>
                              </div>
                            </a>
                          ))}
                        </div>
                      </div>
                    )}

                   <button onClick={() => navigate('/domains')} className="group bg-white text-violet-700 px-12 py-5 rounded-[2rem] font-black text-xs uppercase tracking-[0.3em] hover:bg-violet-50 transition-all shadow-2xl flex items-center gap-3">
                      Begin Module
                      <span className="text-violet-500 group-hover:translate-x-2 transition-transform">→</span>
                   </button>
                </div>
             </div>
             <div className="absolute top-0 right-0 -mr-20 -mt-20 w-[700px] h-[700px] bg-white/5 rounded-full blur-[150px]"></div>
             <div className="absolute bottom-0 left-0 -ml-20 -mb-20 w-[400px] h-[400px] bg-black/10 rounded-full blur-[100px]"></div>
          </motion.div>

        </div>

        {/* Sidebar Column */}
        <div className="lg:col-span-4 space-y-8">
           
           <div className="bg-[var(--card-bg)] p-10 rounded-[3rem] shadow-2xl border border-white/5 flex flex-col items-center relative">
              <h3 className="text-xs font-black uppercase text-slate-500 tracking-widest mb-10 w-full text-center">Latest Session Insight</h3>
              <div className="relative w-64 h-64 mb-10">
                 <Doughnut data={donutData} options={{ cutout: '78%', plugins: { legend: { display: false } } }} />
                 <div className="absolute inset-0 flex flex-col items-center justify-center">
                    <p className="text-7xl font-black text-[var(--text-primary)] tracking-tighter">{stats.latestSession.accuracy}%</p>
                    <p className="text-[12px] font-black text-slate-500 uppercase tracking-widest mt-1 opacity-80">Recent Precision</p>
                 </div>
              </div>
              <div className="w-full space-y-4">
                 <div className="flex justify-between items-center p-6 bg-white/5 rounded-[2rem] border border-white/5 hover:bg-white/10 transition-all">
                    <div className="flex items-center gap-3">
                      <div className="w-2.5 h-2.5 bg-emerald-400 rounded-full shadow-[0_0_10px_rgba(52,211,153,0.5)]"></div>
                      <span className="text-[11px] font-black text-slate-400 uppercase tracking-wider">Session Correct</span>
                    </div>
                    <span className="font-black text-emerald-400 text-2xl tracking-tight">{stats.latestSession.correct}</span>
                 </div>
                 <div className="flex justify-between items-center p-6 bg-white/5 rounded-[2rem] border border-white/5 hover:bg-white/10 transition-all">
                    <div className="flex items-center gap-3">
                      <div className="w-2.5 h-2.5 bg-slate-500 rounded-full"></div>
                      <span className="text-[11px] font-black text-slate-400 uppercase tracking-wider">Session Total</span>
                    </div>
                    <span className="font-black text-[var(--text-primary)] text-2xl tracking-tight">{stats.latestSession.total}</span>
                 </div>
              </div>
           </div>

            <div className="bg-[var(--card-bg)] p-10 rounded-[3rem] shadow-2xl border border-white/5">
              <h3 className="text-xs font-black uppercase text-slate-500 tracking-widest mb-8">Session Weakness Areas</h3>
              <div className="space-y-5">
                 {(stats.sessionWeakTopics?.length > 0 ? stats.sessionWeakTopics : (stats.weakTopics?.length > 0 ? stats.weakTopics : [{name: 'No active gaps', accuracy: 100}])).map((topic, i) => (
                    <div key={i} className="group flex items-center gap-4 p-6 bg-rose-500/5 rounded-[2rem] border border-rose-500/10 hover:border-rose-500/30 transition-all">
                       <div className="w-14 h-14 bg-rose-500/10 rounded-2xl flex items-center justify-center text-rose-400 border border-rose-500/20 shrink-0 font-black text-xl shadow-lg group-hover:rotate-12 transition-transform">!</div>
                       <div className="min-w-0">
                          <p className="text-base font-black text-[var(--text-primary)] tracking-tight truncate">{topic.name}</p>
                          <p className="text-[11px] font-bold text-rose-400 uppercase tracking-wider mt-1">{Math.round(topic.accuracy)}% Mastery</p>
                          <div className="mt-2 w-full h-1 bg-white/5 rounded-full overflow-hidden">
                             <div className="h-full bg-rose-500/40" style={{ width: `${topic.accuracy}%` }} />
                          </div>
                       </div>
                    </div>
                 ))}
                 <p className="text-[10px] text-slate-500 font-bold uppercase tracking-widest text-center mt-6 opacity-40 italic font-black">AI analysis refreshed 2m ago</p>
              </div>
           </div>

           <div className="bg-gradient-to-br from-violet-600 to-indigo-800 p-10 rounded-[3.5rem] shadow-2xl text-white flex flex-col gap-10 relative overflow-hidden group border border-white/10">
              <div className="relative z-10 space-y-3">
                <h3 className="text-3xl font-black tracking-tighter flex items-center gap-4">
                   <div className="p-3 bg-white/20 rounded-[1.5rem] backdrop-blur-xl shadow-inner group-hover:rotate-12 transition-transform">⚡</div>
                   Ready to Quiz?
                </h3>
                <p className="text-violet-100 text-[11px] font-bold uppercase tracking-[0.2em] opacity-70">Custom track assessment</p>
              </div>
              <div className="relative z-10 grid grid-cols-2 gap-4 mt-2">
                 {['PYTHON', 'SQL', 'JAVA', 'JS', 'MACHINE'].map((d, i) => (
                    <button 
                      key={d} 
                      onClick={() => setSelectedDomain(d)} 
                      className={`py-4 rounded-[1.5rem] text-[10px] font-black border-2 transition-all active:scale-95 shadow-lg
                        ${selectedDomain.toUpperCase() === (d === 'JS' ? 'JAVASCRIPT' : d) ? 'bg-white text-violet-700 border-white font-extrabold translate-y-[-2px]' : 'bg-white/5 text-white border-white/10 hover:bg-white/15'}
                        ${i === 4 ? 'col-span-2' : ''}`}
                    >
                       {d === 'JS' ? 'JAVASCRIPT' : (d === 'MACHINE' ? 'MACHINE LEARNING' : d)}
                    </button>
                 ))}
              </div>
              <button 
                onClick={() => navigate('/domains')} 
                className="relative z-10 w-full bg-white text-violet-800 py-6 rounded-[2rem] font-black text-xl shadow-2xl hover:shadow-white/20 hover:scale-[1.03] active:scale-[0.97] transition-all flex items-center justify-center gap-4 uppercase tracking-tighter"
              >
                 Launch Assessment <span className="text-2xl animate-pulse">🚀</span>
              </button>
              <div className="absolute top-0 left-0 -ml-20 -mt-20 w-64 h-64 bg-white/5 rounded-full blur-3xl group-hover:scale-150 transition-transform duration-1000"></div>
           </div>

        </div>

      </div>

      <Chatbot 
        isOpen={isChatOpen} 
        onClose={() => setIsChatOpen(false)} 
        user={user} 
      />
    </div>
  );
};

export default DashboardContent;
