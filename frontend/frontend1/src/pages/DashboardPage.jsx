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
import { useAuth } from '../hooks/useAuth';
import { domainService, quizService, recommendationService } from '../services/api';
import api from '../services/api';
import { useNavigate } from 'react-router-dom';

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

export const DashboardPage = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [metrics, setMetrics] = useState(null);
  const [recommendations, setRecommendations] = useState(null);
  const [results, setResults] = useState([]);
  const [selectedDomain, setSelectedDomain] = useState('Python');

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [metricsRes, resultsRes, recsRes] = await Promise.all([
          recommendationService.getPerformanceMetrics(user.id),
          quizService.getResults(user.id),
          recommendationService.getRecommendations(user.id)
        ]);
        setMetrics(metricsRes.data);
        setResults(resultsRes.data);
        setRecommendations(recsRes.data);
      } catch (error) {
        console.error('Error fetching dashboard data:', error);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [user.id]);

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center h-screen bg-gray-50">
        <div className="w-12 h-12 border-4 border-blue-600 border-t-transparent rounded-full animate-spin mb-4"></div>
        <p className="text-gray-600 font-medium tracking-tight">Syncing your progress...</p>
      </div>
    );
  }

  // 1. Quiz Score Trend (Line Chart)
  // Aggregate raw results into meaningful sessions for the chart (Simple 10m window)
  const aggregateSessions = (data) => {
    if (!data || data.length === 0) return [];
    const sessions = [];
    let current = null;
    data.forEach(r => {
      const time = new Date(r.attempted_at).getTime();
      if (!current || Math.abs(time - current.time) > 10 * 60 * 1000) {
        if (current) sessions.push(current);
        current = { score: r.is_correct ? 1 : 0, total: 1, time, date: new Date(r.attempted_at).toLocaleDateString() };
      } else {
        if (r.is_correct) current.score++;
        current.total++;
      }
    });
    if (current) sessions.push(current);
    return sessions.slice(-10);
  };

  const scoreSessions = aggregateSessions(results);

  const scoreTrendData = {
    labels: scoreSessions.map((s, i) => `S${i + 1}`),
    datasets: [{
      label: 'Score %',
      data: scoreSessions.map(s => (s.score / s.total) * 100),
      fill: true,
      borderColor: '#3B82F6',
      backgroundColor: 'rgba(59, 130, 246, 0.1)',
      tension: 0.4,
      pointRadius: 4,
      pointBackgroundColor: '#3B82F6'
    }]
  };

  // 2. Topic Mastery Levels (Bar Chart)
  const masteryLabels = recommendations?.suggestedDomains?.map(d => d.name) || ['Python', 'ML', 'SQL', 'Java'];
  const masteryValues = recommendations?.suggestedDomains?.map(d => d.percentage) || [80, 50, 30, 45];
  
  const topicMasteryData = {
    labels: masteryLabels,
    datasets: [{
      label: 'Mastery %',
      data: masteryValues,
      backgroundColor: masteryValues.map(v => v > 70 ? '#10B981' : v > 40 ? '#F59E0B' : '#EF4444'),
      borderRadius: 8,
      barThickness: 24
    }]
  };

  // 3. Learning Activity (Area Chart)
  const activityData = {
    labels: metrics?.activity?.slice(-7).map(a => new Date(a.date).toLocaleDateString('en-US', { weekday: 'short' })) || ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
    datasets: [{
      label: 'Activity Count',
      data: metrics?.activity?.slice(-7).map(a => parseInt(a.count)) || [2, 5, 3, 8, 4, 6, 9],
      fill: true,
      backgroundColor: 'rgba(139, 92, 246, 0.15)',
      borderColor: '#8B5CF6',
      tension: 0.4
    }]
  };

  // Donut Detail Check
  const donutData = {
    labels: ['Correct', 'Incorrect'],
    datasets: [{
      data: [metrics?.totalCorrect || 15, (metrics?.totalQuizzes || 20) - (metrics?.totalCorrect || 15)],
      backgroundColor: ['#10B981', '#F1F5F9'],
      borderWidth: 0,
      cutout: '80%'
    }]
  };

  const domains = ['Python', 'DevOps', 'Java', 'Machine Learning', 'SQL'];

  return (
    <div className="min-h-screen bg-[#F8FAFC] text-slate-800 font-sans p-4 md:p-8">
      <div className="max-w-7xl mx-auto space-y-8">
        
        {/* Header Section */}
        <header className="flex flex-col md:flex-row md:items-end justify-between gap-6">
          <div>
            <h1 className="text-4xl font-extrabold tracking-tight text-slate-900">Dashboard</h1>
            <p className="text-slate-500 font-medium mt-1">Suma, tracking your path to mastery.</p>
          </div>
          <div className="flex gap-3">
            <div className="bg-white p-3 rounded-2xl shadow-sm border border-slate-200 flex items-center gap-3">
              <span className="text-2xl">🔥</span>
              <div>
                <p className="text-[10px] uppercase font-bold text-slate-400 leading-none">Streak</p>
                <p className="text-lg font-black text-orange-500 leading-tight">{metrics?.streak || 0} Days</p>
              </div>
            </div>
            <div className="bg-white p-3 rounded-2xl shadow-sm border border-slate-200 flex items-center gap-3">
              <span className="text-2xl">🏆</span>
              <div>
                <p className="text-[10px] uppercase font-bold text-slate-400 leading-none">Level</p>
                <p className="text-lg font-black text-blue-600 leading-tight">{recommendations?.level || 'New'}</p>
              </div>
            </div>
          </div>
        </header>

        {/* Stats Grid - 6 Cards */}
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
          {[
            { label: 'Attempted', value: metrics?.totalQuizzes || 0, color: 'text-slate-900', icon: '📝' },
            { label: 'Accuracy', value: `${metrics?.accuracy || 0}%`, color: 'text-emerald-600', icon: '🎯' },
            { label: 'Mastery', value: metrics?.mastery || 0, color: 'text-blue-600', icon: '💎' },
            { label: 'Difficulty', value: recommendations?.level || 'Med', color: 'text-amber-600', icon: '⚖️' },
            { label: 'Weakness', value: metrics?.weakTopics?.[0]?.name || 'N/A', color: 'text-rose-600', icon: '⚠️' },
            { label: 'Streak', value: metrics?.streak || 0, color: 'text-orange-600', icon: '🔥' }
          ].map((stat, i) => (
            <motion.div 
              key={i}
              whileHover={{ y: -4 }}
              className="bg-white p-4 rounded-3xl shadow-sm border border-slate-100 flex flex-col items-center justify-center text-center group transition-all hover:shadow-md"
            >
              <span className="text-xl mb-1">{stat.icon}</span>
              <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400 group-hover:text-slate-500">{stat.label}</p>
              <p className={`text-xl font-black ${stat.color}`}>{stat.value}</p>
            </motion.div>
          ))}
        </div>

        {/* Main Analytics Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          
          {/* Left Column: Progress & Activity */}
          <div className="lg:col-span-8 space-y-6">
            
            {/* Row 1: Trends & Mastery */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="bg-white p-6 rounded-[2.5rem] shadow-sm border border-slate-100">
                <h3 className="text-sm font-bold uppercase text-slate-400 tracking-widest mb-4 flex items-center gap-2">
                  <span className="w-2 h-2 bg-blue-500 rounded-full"></span>
                  Quiz Score Trend
                </h3>
                <div className="h-48">
                  <Line data={scoreTrendData} options={{ maintainAspectRatio: false, plugins: { legend: { display: false } }, scales: { y: { display: false } } }} />
                </div>
              </div>
              <div className="bg-white p-6 rounded-[2.5rem] shadow-sm border border-slate-100">
                <h3 className="text-sm font-bold uppercase text-slate-400 tracking-widest mb-4 flex items-center gap-2">
                  <span className="w-2 h-2 bg-emerald-500 rounded-full"></span>
                  Topic Mastery
                </h3>
                <div className="h-48">
                  <Bar data={topicMasteryData} options={{ maintainAspectRatio: false, plugins: { legend: { display: false } }, scales: { y: { display: false } } }} />
                </div>
              </div>
            </div>

            {/* Row 2: Learning Activity Area Chart */}
            <div className="bg-white p-8 rounded-[2.5rem] shadow-sm border border-slate-100">
              <div className="flex justify-between items-center mb-6">
                <h3 className="text-sm font-bold uppercase text-slate-400 tracking-widest flex items-center gap-2">
                  <span className="w-2 h-2 bg-purple-500 rounded-full"></span>
                  Learning Activity
                </h3>
                <div className="text-right">
                  <p className="text-2xl font-black text-slate-900">Total: {metrics?.totalQuizzes || 0}</p>
                  <p className="text-[10px] font-bold text-slate-400 uppercase">Interactive Sessions</p>
                </div>
              </div>
              <div className="h-64">
                <Line data={activityData} options={{ 
                  maintainAspectRatio: false, 
                  plugins: { legend: { display: false } },
                  scales: { 
                    x: { grid: { display: false } },
                    y: { beginAtZero: true, grid: { color: '#F1F5F9' } }
                  } 
                }} />
              </div>
            </div>

            {/* AI Recommendation Panel (The "Hero") */}
            <motion.div 
               whileHover={{ scale: 1.01 }}
               className="bg-gradient-to-br from-[#1E293B] to-[#0F172A] p-10 rounded-[3rem] shadow-2xl relative overflow-hidden"
            >
              <div className="relative z-10 flex flex-col md:flex-row gap-10 items-center">
                <div className="flex-shrink-0 w-32 h-32 bg-blue-500/10 rounded-full flex items-center justify-center border border-white/10">
                   <span className="text-6xl">🤖</span>
                </div>
                <div className="flex-grow space-y-4">
                  <div>
                    <span className="px-3 py-1 bg-blue-600 text-[10px] font-black uppercase tracking-tighter rounded-full text-white">AI Priority Path</span>
                    <h2 className="text-3xl font-black text-white mt-2">Next Suggestion: <span className="text-blue-400 text-4xl block md:inline ml-2">{recommendations?.nextTopic || 'Neural Networks'}</span></h2>
                  </div>
                  <div className="bg-white/5 border border-white/10 p-5 rounded-2xl backdrop-blur-sm">
                    <p className="text-slate-400 font-bold text-xs uppercase mb-2">Insight Intelligence</p>
                    <p className="text-slate-200 text-lg italic leading-relaxed">
                      "{recommendations?.reason || 'Neural Networks will bridge this conceptual gap.'}"
                    </p>
                  </div>
                  <button className="bg-blue-600 hover:bg-blue-500 text-white px-8 py-3 rounded-2xl font-black text-sm transition-all shadow-lg shadow-blue-900/40 uppercase tracking-widest">
                    Unlock Module
                  </button>
                </div>
              </div>
              <div className="absolute -bottom-20 -right-20 w-80 h-80 bg-blue-500/10 rounded-full blur-[100px]"></div>
            </motion.div>

          </div>

          {/* Right Column: Mini Stats & Action */}
          <div className="lg:col-span-4 space-y-6">
            
            {/* Donut Performance Insight */}
            <div className="bg-white p-8 rounded-[2.5rem] shadow-sm border border-slate-100 flex flex-col items-center">
              <h3 className="text-sm font-bold uppercase text-slate-400 tracking-widest mb-8">Performance Snapshot</h3>
              <div className="relative w-48 h-48 mb-8">
                <Doughnut data={donutData} />
                <div className="absolute inset-0 flex flex-col items-center justify-center">
                  <p className="text-4xl font-black text-slate-900 leading-none">{metrics?.accuracy || 75}%</p>
                  <p className="text-[10px] font-bold text-slate-400 uppercase mt-1">Accuracy</p>
                </div>
              </div>
              <div className="w-full grid grid-cols-2 gap-3">
                 <div className="bg-slate-50 p-4 rounded-2xl text-center">
                    <p className="text-xl font-black text-emerald-600">{metrics?.totalCorrect || 0}</p>
                    <p className="text-[10px] font-bold text-slate-400 uppercase">Correct</p>
                 </div>
                 <div className="bg-slate-50 p-4 rounded-2xl text-center">
                    <p className="text-xl font-black text-rose-500">{(metrics?.totalQuizzes || 0) - (metrics?.totalCorrect || 0)}</p>
                    <p className="text-[10px] font-bold text-slate-400 uppercase">Incorrect</p>
                 </div>
                 <div className="bg-slate-50 p-4 rounded-2xl text-center col-span-2">
                    <p className="text-xl font-black text-blue-600">42s</p>
                    <p className="text-[10px] font-bold text-slate-400 uppercase">Avg Response Time</p>
                 </div>
              </div>
            </div>

            {/* Quick Quiz Area */}
            <div className="bg-indigo-600 p-8 rounded-[2.5rem] shadow-xl text-white">
               <h3 className="text-xl font-black mb-6 flex items-center gap-3">
                  <span className="p-2 bg-white/10 rounded-xl">📝</span>
                  Ready to Quiz?
               </h3>
               <div className="space-y-4">
                  <div>
                    <p className="text-[10px] font-bold uppercase text-indigo-200 mb-2">Subject Selection</p>
                    <div className="grid grid-cols-2 gap-2">
                       {domains.map(d => (
                         <button 
                            key={d} 
                            onClick={() => setSelectedDomain(d)}
                            className={`py-2 px-3 rounded-xl text-[11px] font-black transition-all border ${selectedDomain === d ? 'bg-white text-indigo-600 border-white' : 'bg-transparent text-white border-white/20 hover:bg-white/5'}`}
                         >
                           {d}
                         </button>
                       ))}
                    </div>
                  </div>
                  <button 
                    onClick={() => navigate('/domains')}
                    className="w-full bg-white text-indigo-600 py-4 rounded-3xl font-black text-lg hover:shadow-2xl transition-all active:scale-95 flex items-center justify-center gap-2"
                  >
                    Launch <span className="animate-pulse">🚀</span>
                  </button>
               </div>
            </div>

            {/* Weak Topics Feed */}
            <div className="bg-white p-8 rounded-[2.5rem] shadow-sm border border-slate-100">
               <h3 className="text-sm font-bold uppercase text-slate-400 tracking-widest mb-6">Improvement Areas</h3>
               <div className="space-y-4">
                  {(metrics?.weakTopics?.length > 0 ? metrics.weakTopics : [{name: 'Recursion', accuracy: 42}, {name: 'Tree Traversal', accuracy: 55}]).map((topic, i) => (
                    <div key={i} className="flex justify-between items-center bg-slate-50 px-5 py-4 rounded-2xl border border-slate-100">
                       <div>
                          <p className="text-sm font-bold text-slate-900">{topic.name}</p>
                          <p className="text-[10px] font-bold text-rose-500 uppercase">Current Mastery: {topic.accuracy}%</p>
                       </div>
                       <div className="w-10 h-10 bg-white shadow-sm border border-slate-200 rounded-full flex items-center justify-center text-rose-500">
                          <span className="text-xs font-black">!</span>
                       </div>
                    </div>
                  ))}
               </div>
            </div>

          </div>
        </div>

      </div>
    </div>
  );
};
