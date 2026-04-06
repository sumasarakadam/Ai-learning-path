import { useState, useEffect } from 'react';
import { useNavigate, useParams, Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import api, { quizService } from '../services/api';
import PageLayout from '../components/PageLayout.jsx';
import { TopicEnhancements } from '../components/TopicEnhancements.jsx';

const LearningMaterialPage = () => {
  const { topicId } = useParams();
  const [topics, setTopics] = useState([]);
  const [materials, setMaterials] = useState({});
  const [topicName, setTopicName] = useState('');
  const [domainId, setDomainId] = useState(null);
  const [difficulty, setDifficulty] = useState('');
  const [activeTab, setActiveTab] = useState('explanation');
  const [expandedConcept, setExpandedConcept] = useState(null);
  const [challengeAnswers, setChallengeAnswers] = useState({});   // idx -> typed answer
  const [submittedChallenges, setSubmittedChallenges] = useState({}); // idx -> true
  const [answerResults, setAnswerResults] = useState({}); // idx -> 'correct' | 'wrong'
  const [activeChallengeIdx, setActiveChallengeIdx] = useState(null);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  // ── Phase Quiz State ──────────────────────────────────────────────────────
  const [phaseQuiz, setPhaseQuiz] = useState(null);       // { questions }
  const [quizQIdx, setQuizQIdx] = useState(0);
  const [quizSelected, setQuizSelected] = useState(null);
  const [quizAnswered, setQuizAnswered] = useState(false);
  const [quizScore, setQuizScore] = useState(0);
  const [quizDone, setQuizDone] = useState(false);
  const [quizLoading, setQuizLoading] = useState(false);
  const [usedQuizIds, setUsedQuizIds] = useState(new Set()); // track seen questions

  const startPhaseQuiz = async () => {
    setQuizLoading(true);
    try {
      // Fetch from all difficulties in parallel for a richer question pool
      const [easyRes, medRes, hardRes] = await Promise.all([
        quizService.getQuizzes(topicId, 'easy').catch(() => ({ data: { data: [] } })),
        quizService.getQuizzes(topicId, 'medium').catch(() => ({ data: { data: [] } })),
        quizService.getQuizzes(topicId, 'hard').catch(() => ({ data: { data: [] } })),
      ]);

      const allQuestions = [
        ...(easyRes.data.data || []),
        ...(medRes.data.data || []),
        ...(hardRes.data.data || []),
      ];

      if (!allQuestions.length) {
        alert('No quiz questions available for this topic yet!');
        return;
      }

      // Remove already-used questions; reset pool when all exhausted
      let pool = allQuestions.filter(q => !usedQuizIds.has(q.id));
      let newUsed = new Set(usedQuizIds);
      if (pool.length < 5) {
        // Pool exhausted — reset rotation with full set
        pool = allQuestions;
        newUsed = new Set();
      }

      // Shuffle and pick up to 10
      const shuffled = [...pool].sort(() => Math.random() - 0.5).slice(0, 10);
      shuffled.forEach(q => newUsed.add(q.id));
      setUsedQuizIds(newUsed);

      setPhaseQuiz({ questions: shuffled });
      setQuizQIdx(0); setQuizSelected(null); setQuizAnswered(false);
      setQuizScore(0); setQuizDone(false);
    } catch (e) { console.error(e); }
    finally { setQuizLoading(false); }
  };

  const handleQuizAnswer = (opt) => {
    if (quizAnswered) return;
    setQuizSelected(opt);
    setQuizAnswered(true);
    if (opt === phaseQuiz.questions[quizQIdx].correct_answer) setQuizScore(s => s + 1);
  };

  const handleQuizNext = () => {
    if (quizQIdx + 1 >= phaseQuiz.questions.length) { setQuizDone(true); return; }
    setQuizQIdx(i => i + 1);
    setQuizSelected(null);
    setQuizAnswered(false);
  };




  useEffect(() => {
    const fetchMaterials = async () => {
      try {
        const response = await api.get(`/content/topic/${topicId}`);
        const data = response.data.data || [];
        
        if (data.length > 0) {
          setTopicName(data[0]?.topic_name || 'Learning Materials');
          setDomainId(data[0]?.domain_id);
          
          const materialsByType = {};
          data.forEach(item => {
            materialsByType[item.material_type] = item.content;
          });
          setMaterials(materialsByType);

          const name = data[0]?.topic_name || '';
          if (name.includes('Foundations')) setDifficulty('Foundations');
          else if (name.includes('Core')) setDifficulty('Core');
          else if (name.includes('Advanced') || name.includes('Architecture')) setDifficulty('Advanced');
          else setDifficulty('General');
        }
      } catch (error) {
        console.error('Error fetching materials:', error);
      } finally {
        setLoading(false);
      }
    };
    fetchMaterials();
  }, [topicId]);

  useEffect(() => {
    const fetchSisterTopics = async () => {
      if (!domainId) return;
      try {
        const response = await api.get(`/domains/${domainId}/topics`);
        setTopics(response.data.data || []);
      } catch (error) {
        console.error('Error fetching sister topics:', error);
      }
    };
    fetchSisterTopics();
  }, [domainId]);

  if (loading) return (
    <PageLayout>
      <div className="flex items-center justify-center min-h-[60vh] bg-[var(--bg-color)]">
        <div className="w-16 h-16 border-4 border-violet-600 border-t-transparent rounded-full animate-spin shadow-[0_0_20px_rgba(139,92,246,0.2)]"></div>
      </div>
    </PageLayout>
  );

  const tabs = [
    { id: 'explanation', label: 'Theory', icon: '📖' },
    { id: 'examples', label: 'Implementation', icon: '💻' },
    { id: 'exercises', label: 'Review', icon: '✏️' }
  ];

  return (
    <PageLayout>
      <div className="min-h-screen bg-[var(--bg-color)] p-6 md:p-12 transition-colors duration-300">
        <div className="max-w-7xl mx-auto flex flex-col lg:flex-row gap-10">
          
          {/* W3Schools-style Sticky Sidebar */}
          <aside className="lg:w-72 flex-shrink-0">
            <div className="sticky top-12 space-y-6">
              <button 
                onClick={() => navigate(-1)} 
                className="group flex items-center gap-2 text-slate-500 hover:text-violet-400 font-bold transition-all text-[10px] uppercase tracking-widest bg-[var(--card-bg)] px-6 py-5 rounded-2xl border border-white/5 w-full shadow-2xl relative overflow-hidden"
              >
                <span className="transform group-hover:-translate-x-1 transition-transform relative z-10">←</span> 
                <span className="relative z-10">Return to Curriculum</span>
                {/* Subtle hover glow */}
                <div className="absolute inset-0 bg-violet-600/0 group-hover:bg-violet-600/5 transition-colors" />
              </button>

              <div className="bg-[var(--card-bg)] rounded-[3rem] border border-white/5 shadow-2xl overflow-hidden">
                <div className="p-8 border-b border-white/5 bg-white/[0.02]">
                  <p className="text-[10px] font-black text-violet-500 uppercase tracking-[0.3em] mb-2">Module Nodes</p>
                  <h3 className="text-sm font-black text-white truncate uppercase tracking-tighter">
                    {difficulty} TRACK
                  </h3>
                </div>
                <div className="p-3 max-h-[60vh] overflow-y-auto custom-scrollbar space-y-1">
                  {topics.map((topic) => (
                    <Link
                      key={topic.id}
                      to={`/material/${topic.id}`}
                      className={`block px-6 py-4 rounded-2xl text-[11px] font-black uppercase tracking-widest transition-all ${
                        parseInt(topicId) === topic.id
                          ? 'bg-violet-600 text-white shadow-xl shadow-violet-900/30 ring-2 ring-white/10'
                          : 'text-slate-500 hover:bg-white/5 hover:text-white'
                      }`}
                    >
                      <div className="flex items-center gap-4">
                        <span className={`w-1.5 h-1.5 rounded-full ${parseInt(topicId) === topic.id ? 'bg-white shadow-[0_0_8px_white]' : 'bg-slate-700'}`} />
                        <span className="truncate">{topic.name}</span>
                      </div>
                    </Link>
                  ))}
                </div>
              </div>

              <div className="p-8 bg-gradient-to-br from-violet-600 to-indigo-900 rounded-[3rem] text-white shadow-2xl border border-white/10 relative overflow-hidden group">
                <div className="relative z-10">
                  <p className="text-[10px] font-black text-violet-200 uppercase tracking-[0.4em] mb-4">Mastery Check</p>
                  <Link
                    to="/assignments"
                    state={{ domainId: domainId, topicId: topicId, autoStart: true }}
                    className="block w-full py-5 bg-white text-violet-900 rounded-2xl text-center text-[10px] font-black uppercase tracking-[0.5em] transition-all hover:scale-105 shadow-2xl shadow-black/20 active:scale-95"
                  >
                    Launch Simulation
                  </Link>
                </div>
                {/* Decor accents */}
                <div className="absolute -top-10 -right-10 w-32 h-32 bg-white/10 blur-3xl rounded-full" />
                <div className="absolute -bottom-10 -left-10 w-32 h-32 bg-black/20 blur-3xl rounded-full" />
              </div>
            </div>
          </aside>

          {/* Content Area */}
          <div className="flex-1 min-w-0">
            {/* Pro Header */}
            <header className={`relative rounded-[4rem] p-12 mb-12 overflow-hidden border border-white/10 shadow-2xl ${
              difficulty === 'Foundations' ? 'bg-gradient-to-br from-emerald-600 to-teal-800' :
              difficulty === 'Core' ? 'bg-gradient-to-br from-violet-600 to-indigo-800' :
              'bg-gradient-to-br from-slate-800 to-slate-950'
            } text-white`}>
              <div className="relative z-10 space-y-6">
                <span className="px-5 py-2 bg-white/10 backdrop-blur-xl rounded-xl text-[10px] font-black uppercase tracking-[0.4em] border border-white/20 inline-block">
                  {difficulty || 'Phase Content'} MODULE
                </span>
                <h1 className="text-5xl md:text-6xl font-black mb-4 tracking-tighter uppercase leading-[0.9]">
                  {topicName}
                </h1>
                <p className="text-white/70 font-bold max-w-xl text-lg leading-relaxed">
                  Systematic concept breakdown with high-fidelity implementation patterns.
                </p>
              </div>
              <div className="absolute top-0 right-0 p-16 opacity-10 transform scale-[2] rotate-12 pointer-events-none">
                <span className="text-white font-black text-9xl">NODE</span>
              </div>
            </header>

            {/* Navigation Tabs */}
            <div className="flex gap-4 mb-10 p-2 bg-[var(--card-bg)] rounded-[2rem] border border-white/5 w-fit shadow-2xl">
              {tabs.map((tab) => (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`flex items-center gap-4 px-8 py-4 rounded-[1.5rem] font-black text-[11px] uppercase tracking-[0.3em] transition-all ${
                    activeTab === tab.id
                      ? 'bg-violet-600 text-white shadow-xl shadow-violet-900/30 scale-105 ring-2 ring-white/10'
                      : 'text-slate-500 hover:text-white hover:bg-white/5'
                  }`}
                >
                  <span className="text-lg">{tab.icon}</span> {tab.label}
                </button>
              ))}
            </div>

            <AnimatePresence mode="wait">
              <motion.div
                key={activeTab + topicId}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                className="bg-[var(--card-bg)] rounded-[4rem] shadow-2xl border border-white/5 p-8 md:p-16 mb-12 overflow-hidden relative"
              >
                {activeTab === 'explanation' && (() => {
                  const raw = materials['explanation'] || '';
                  
                  // Try to parse as structured JSON curriculum
                  let curriculum = null;
                  try { curriculum = JSON.parse(raw); } catch (e) { /* fallback to plain text */ }
                  
                  if (curriculum?.sections) {
                    // --- JSON Structured Curriculum Renderer ---
                    const totalConcepts = curriculum.sections.reduce((a, s) => a + s.concepts.length, 0);
                    return (
                      <div className="space-y-8">
                        <div className="flex items-center justify-between">
                          <h2 className="text-2xl font-black text-white flex items-center gap-4">
                            <span className="w-1.5 h-8 bg-violet-600 rounded-full shadow-[0_0_10px_rgba(139,92,246,0.3)]" />
                            Curriculum Repository
                          </h2>
                          <span className="px-5 py-2 bg-violet-600/10 text-violet-400 text-[10px] font-black uppercase tracking-widest rounded-xl border border-violet-500/20">
                            {totalConcepts} Atomic Units
                          </span>
                        </div>

                        {/* Section Dividers */}
                        {curriculum.sections.map((section, sIdx) => (
                          <div key={sIdx} className="space-y-4">
                            {/* Section Header */}
                            <div className="flex items-center gap-5 px-4 py-6 mt-6">
                              <span className="text-3xl filter drop-shadow-[0_0_8px_rgba(255,255,255,0.1)]">{section.icon}</span>
                              <div>
                                <p className="text-[10px] font-black text-violet-500 uppercase tracking-[0.2em]">{sIdx + 1}. SECTION MODULE</p>
                                <h3 className="text-xl font-black text-white uppercase tracking-tighter">{section.title}</h3>
                              </div>
                              <div className="flex-1 h-px bg-white/5 ml-4" />
                              <span className="text-[10px] text-slate-500 font-black uppercase tracking-widest">{section.concepts.length} Nodes</span>
                            </div>

                            {/* Concept Accordions */}
                            <div className="grid gap-4">
                              {section.concepts.map((concept, cIdx) => {
                                const conceptKey = `${sIdx}-${cIdx}`;
                                const isOpen = expandedConcept === conceptKey;
                                return (
                                  <motion.div
                                    key={conceptKey}
                                    layout
                                    className={`rounded-[2rem] border transition-all overflow-hidden ${
                                      isOpen
                                        ? 'border-violet-500 bg-violet-600/5 shadow-2xl shadow-violet-900/10'
                                        : 'border-white/5 bg-white/[0.02] hover:border-violet-500/30'
                                    }`}
                                  >
                                    {/* Accordion Header */}
                                    <button
                                      onClick={() => setExpandedConcept(isOpen ? null : conceptKey)}
                                      className="flex items-center gap-6 p-6 w-full text-left group"
                                    >
                                      <span className={`flex-shrink-0 w-10 h-10 rounded-2xl font-black text-xs flex items-center justify-center transition-all ${
                                        isOpen
                                          ? 'bg-violet-600 text-white shadow-xl shadow-violet-900/40 scale-110'
                                          : 'bg-white/5 text-slate-500 group-hover:bg-violet-600/10 group-hover:text-violet-400'
                                      }`}>
                                        {cIdx + 1}
                                      </span>
                                      <span className={`flex-1 text-sm font-black uppercase tracking-tight transition-colors ${
                                        isOpen ? 'text-white' : 'text-slate-400 group-hover:text-white'
                                      }`}>
                                        {concept.name}
                                      </span>
                                      <motion.span
                                        animate={{ rotate: isOpen ? 90 : 0 }}
                                        className={`text-2xl font-light transition-colors ${isOpen ? 'text-violet-500' : 'text-slate-600'}`}
                                      >›</motion.span>
                                    </button>

                                    {/* Accordion Body */}
                                    <AnimatePresence>
                                      {isOpen && (
                                        <motion.div
                                          initial={{ height: 0, opacity: 0 }}
                                          animate={{ height: 'auto', opacity: 1 }}
                                          exit={{ height: 0, opacity: 0 }}
                                          transition={{ duration: 0.3, ease: [0.23, 1, 0.32, 1] }}
                                          className="overflow-hidden"
                                        >
                                          <div className="px-8 pb-8 pt-2 border-t border-white/5 space-y-6">
                                            {/* Full Explanation */}
                                            <div className="text-sm text-slate-400 leading-relaxed whitespace-pre-line font-medium bg-black/20 p-8 rounded-[2rem] border border-white/5 relative overflow-hidden">
                                              <div className="relative z-10">{concept.explanation}</div>
                                              {/* Ambient Glow */}
                                              <div className="absolute top-0 right-0 w-32 h-32 bg-violet-600/5 blur-3xl pointer-events-none" />
                                            </div>
                                            {/* Navigation Buttons */}
                                            <div className="flex flex-wrap gap-4 pt-2">
                                              <button
                                                onClick={() => setActiveTab('examples')}
                                                className="flex items-center gap-3 px-6 py-4 bg-violet-600 text-white rounded-2xl text-[10px] font-black uppercase tracking-[0.2em] hover:scale-105 transition-all shadow-xl shadow-violet-900/20"
                                              >
                                                💻 Code Implementation
                                              </button>
                                              <button
                                                onClick={() => setActiveTab('exercises')}
                                                className="flex items-center gap-3 px-6 py-4 bg-indigo-600 text-white rounded-2xl text-[10px] font-black uppercase tracking-[0.2em] hover:scale-105 transition-all shadow-xl shadow-indigo-900/20"
                                              >
                                                ✏️ Knowledge Check
                                              </button>
                                              <button
                                                onClick={() => setExpandedConcept(null)}
                                                className="flex items-center gap-2 px-6 py-4 bg-white/5 text-slate-400 rounded-2xl text-[10px] font-black uppercase tracking-widest hover:bg-white/10 transition-all"
                                              >
                                                ✓ Synchronized
                                              </button>
                                            </div>

                                            {/* AI/YouTube Enhancements (RAG + LLM Integration) */}
                                            <TopicEnhancements 
                                              topicName={concept.name} 
                                              domainName={topicName} 
                                              difficulty={difficulty}
                                            />
                                          </div>
                                        </motion.div>
                                      )}
                                    </AnimatePresence>
                                  </motion.div>
                                );
                              })}
                            </div>
                          </div>
                        ))}
                      </div>
                    );
                  }

                  // --- Plain Text Fallback Renderer ---
                  const allLines = raw.split('\n').map(l => l.trim()).filter(Boolean);
                  const welcomeLines = allLines.filter(l => !l.startsWith('•') && !l.startsWith('-'));
                  const conceptLines = allLines.filter(l => l.startsWith('•') || l.startsWith('-'));
                  return (
                    <div className="space-y-10">
                      <h2 className="text-2xl font-black text-white flex items-center gap-4">
                        <span className="w-1.5 h-8 bg-violet-600 rounded-full shadow-[0_0_10px_rgba(139,92,246,0.3)]" />
                        Core Insight Nodes
                      </h2>
                      {welcomeLines.length > 0 && (
                        <div className="p-10 bg-gradient-to-br from-violet-600 to-indigo-900 rounded-[3rem] text-white shadow-2xl border border-white/10 relative overflow-hidden group">
                          <div className="relative z-10 flex items-start gap-8">
                            <span className="text-5xl filter drop-shadow-[0_0_15px_rgba(255,255,255,0.2)]">🎓</span>
                            <div className="space-y-4">
                              <h3 className="text-2xl font-black tracking-tighter uppercase leading-tight">{welcomeLines[0]}</h3>
                              {welcomeLines.slice(1).map((line, i) => (
                                <p key={i} className="text-violet-100/80 text-lg font-bold leading-relaxed">{line}</p>
                              ))}
                            </div>
                          </div>
                          {/* Decorative overlay */}
                          <div className="absolute top-0 right-0 p-10 opacity-5 pointer-events-none">
                            <span className="text-9xl font-black">AI</span>
                          </div>
                        </div>
                      )}
                      <div className="grid gap-4">
                        {conceptLines.map((line, idx) => {
                          const text = line.replace(/^[•\-]\s*/, '');
                          const colonIdx = text.indexOf(':');
                          const title = colonIdx > -1 ? text.slice(0, colonIdx) : text;
                          const desc = colonIdx > -1 ? text.slice(colonIdx + 1).trim() : '';
                          const isOpen = expandedConcept === idx;
                          return (
                            <div key={idx} className={`rounded-[2.5rem] border overflow-hidden transition-all ${isOpen ? 'border-violet-500 bg-violet-600/5 shadow-2xl' : 'border-white/5 bg-white/[0.02] hover:border-violet-500/20'}`}>
                              <button onClick={() => setExpandedConcept(isOpen ? null : idx)} className="flex items-center gap-6 p-7 w-full text-left group">
                                <span className={`w-10 h-10 rounded-2xl font-black text-xs flex items-center justify-center transition-all ${isOpen ? 'bg-violet-600 text-white shadow-lg shadow-violet-900/40' : 'bg-white/5 text-slate-500 group-hover:bg-violet-600/10 group-hover:text-violet-400'}`}>{idx + 1}</span>
                                <span className={`flex-1 text-sm font-black uppercase tracking-tight ${isOpen ? 'text-white' : 'text-slate-400 group-hover:text-white'}`}>{title}</span>
                                <span className={`text-2xl font-light transition-transform ${isOpen ? 'rotate-90 text-violet-500' : 'text-slate-600'}`}>›</span>
                              </button>
                              {isOpen && (
                                <div className="px-10 pb-10 pt-2 border-t border-white/5">
                                  <p className="text-sm text-slate-400 leading-relaxed font-medium bg-black/20 p-8 rounded-[2rem] border border-white/5">{desc || `Core architectural node: ${title}`}</p>
                                </div>
                              )}
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  );
                })()}


                {activeTab === 'examples' && (() => {
                  const raw = materials['examples'] || '// No code examples yet.';

                  // Try JSON structured examples
                  let parsed = null;
                  try { parsed = JSON.parse(raw); } catch (e) {}

                  if (parsed?.examples) {
                    return (
                      <div className="space-y-12">
                        {/* Header */}
                        <div className="flex items-center justify-between">
                          <h2 className="text-3xl font-black text-white flex items-center gap-5">
                            <span className="w-1.5 h-10 bg-violet-600 rounded-full shadow-[0_0_15px_rgba(139,92,246,0.4)]" />
                            Implementation Blueprint
                          </h2>
                          <span className="px-5 py-2 bg-violet-600/10 text-violet-400 text-[10px] font-black uppercase tracking-widest rounded-xl border border-violet-500/20">
                            {parsed.examples.length} Active Snippets
                          </span>
                        </div>

                        {parsed.examples.map((ex, eIdx) => (
                          <div key={eIdx} className="rounded-[3.5rem] border border-white/5 overflow-hidden shadow-2xl bg-white/[0.02] group hover:border-violet-500/20 transition-all">

                            {/* Program Title Bar */}
                            <div className="flex items-center gap-6 px-10 py-8 bg-gradient-to-r from-violet-600 to-indigo-700 text-white relative overflow-hidden">
                              <span className="w-12 h-12 bg-white/20 backdrop-blur-md rounded-2xl flex items-center justify-center font-black text-lg border border-white/10 relative z-10 shadow-xl">
                                {eIdx + 1}
                              </span>
                              <div className="relative z-10">
                                <p className="text-[10px] font-black uppercase tracking-[0.4em] text-violet-200 mb-1">SNIPPET NODE 0{eIdx + 1}</p>
                                <p className="font-black text-xl uppercase tracking-tighter">{ex.title}</p>
                              </div>
                              {/* Background Decor */}
                              <div className="absolute top-0 right-0 p-8 opacity-10 pointer-events-none transform rotate-12 scale-[1.5]">
                                <span className="text-white font-black text-7xl">CODE</span>
                              </div>
                            </div>

                            <div className="divide-y divide-white/5">

                              {/* Code Block */}
                              <div className="relative">
                                <div className="flex items-center justify-between px-10 py-4 bg-black/40 border-b border-white/5">
                                  <div className="flex gap-2">
                                    <div className="w-2.5 h-2.5 bg-rose-500 rounded-full" />
                                    <div className="w-2.5 h-2.5 bg-amber-500 rounded-full" />
                                    <div className="w-2.5 h-2.5 bg-emerald-500 rounded-full" />
                                  </div>
                                  <span className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Source Implementation</span>
                                </div>
                                <div className="bg-black/40 p-1">
                                  <pre className="bg-[#0F172A] text-violet-300 px-10 py-10 overflow-x-auto text-sm font-mono leading-relaxed selection:bg-violet-500/30">
                                    <code>{ex.code}</code>
                                  </pre>
                                </div>
                              </div>

                              {/* Technical Explanation */}
                              <div className="p-10">
                                <div className="flex items-center gap-4 mb-8">
                                  <span className="p-3 bg-violet-600/10 rounded-xl text-violet-500 text-lg border border-violet-500/20">📖</span>
                                  <p className="text-xs font-black text-white uppercase tracking-[0.2em]">Logic Decomposition</p>
                                </div>
                                <div className="rounded-[2rem] overflow-hidden border border-white/5 shadow-inner bg-black/20">
                                  <table className="w-full text-sm">
                                    <thead>
                                      <tr className="bg-white/5">
                                        <th className="px-8 py-5 text-left text-[10px] font-black text-slate-500 uppercase tracking-[0.2em] w-[40%] border-b border-white/5">Code Fragment</th>
                                        <th className="px-8 py-5 text-left text-[10px] font-black text-slate-500 uppercase tracking-[0.2em] border-b border-white/5">Functional Purpose</th>
                                      </tr>
                                    </thead>
                                    <tbody className="divide-y divide-white/5">
                                      {ex.explanation.map((item, iIdx) => (
                                        <tr key={iIdx} className="hover:bg-white/[0.02] transition-colors">
                                          <td className="px-8 py-5 font-mono text-violet-400 text-xs border-r border-white/5 align-top leading-relaxed">
                                            {item.line}
                                          </td>
                                          <td className="px-8 py-5 text-slate-400 text-xs leading-relaxed align-top font-medium">
                                            {item.desc}
                                          </td>
                                        </tr>
                                      ))}
                                    </tbody>
                                  </table>
                                </div>
                              </div>

                              {/* Runtime Simulation */}
                              <div className="p-10">
                                <div className="flex items-center gap-4 mb-6">
                                  <span className="p-3 bg-emerald-500/10 rounded-xl text-emerald-500 text-lg border border-emerald-500/20">▶</span>
                                  <p className="text-xs font-black text-white uppercase tracking-[0.2em]">Execution Output</p>
                                </div>
                                <div className="bg-black/60 rounded-[2rem] p-8 border border-white/5 shadow-inner">
                                  <pre className="text-emerald-400 font-mono text-sm leading-relaxed whitespace-pre-wrap">{ex.output}</pre>
                                </div>
                              </div>

                              {/* Crucial Insights */}
                              <div className="p-10 bg-indigo-600/5 relative overflow-hidden">
                                <div className="flex items-center gap-4 mb-8">
                                  <span className="p-3 bg-indigo-600/10 rounded-xl text-indigo-400 text-2xl border border-indigo-500/20 relative z-10">💡</span>
                                  <p className="text-xs font-black text-white uppercase tracking-[0.2em] relative z-10">Key Architectural Rules</p>
                                </div>
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 relative z-10">
                                  {ex.keyPoints.map((kp, kIdx) => (
                                    <div key={kIdx} className="flex items-start gap-4 p-6 bg-white/[0.02] rounded-[1.5rem] border border-white/5 hover:border-indigo-500/30 transition-all">
                                      <span className="flex-shrink-0 w-8 h-8 bg-indigo-600 text-white rounded-xl flex items-center justify-center font-black text-[10px] shadow-lg">
                                        {kIdx + 1}
                                      </span>
                                      <span className="text-sm text-slate-400 leading-relaxed font-bold">{kp}</span>
                                    </div>
                                  ))}
                                </div>
                                {/* Decor */}
                                <div className="absolute bottom-0 right-0 w-48 h-48 bg-indigo-600/5 blur-3xl pointer-events-none" />
                              </div>

                            </div>
                          </div>
                        ))}
                      </div>
                    );
                  }

                  // --- Fallback: Plain code block ---
                  return (
                    <div className="space-y-8">
                      <h2 className="text-2xl font-black text-white flex items-center gap-4">
                        <span className="w-1.5 h-8 bg-violet-600 rounded-full shadow-[0_0_10px_rgba(139,92,246,0.3)]" />
                        Implementation Guide
                      </h2>
                      <div className="relative rounded-[2.5rem] overflow-hidden border border-white/10 shadow-2xl">
                        <div className="flex items-center justify-between bg-black/40 px-8 py-4 border-b border-white/5">
                          <div className="flex gap-2">
                            <div className="w-2.5 h-2.5 bg-rose-500 rounded-full" />
                            <div className="w-2.5 h-2.5 bg-amber-500 rounded-full" />
                            <div className="w-2.5 h-2.5 bg-emerald-500 rounded-full" />
                          </div>
                          <span className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Source Implementation</span>
                        </div>
                        <pre className="bg-[var(--bg-color)] text-violet-300 p-10 overflow-x-auto text-sm font-mono leading-relaxed selection:bg-violet-500/30">
                          <code>{raw}</code>
                        </pre>
                      </div>
                    </div>
                  );
                })()}


                {activeTab === 'exercises' && (() => {
                  const raw = materials['exercises'] || 'No exercises yet.';
                  const exercises = raw.split('\n').map(l => l.trim()).filter(Boolean);

                  // Model answers for self-assessment (feedback after submit)
                  const modelAnswers = [
                    'Compare using == (reference) vs .equals() (value). For Strings: new String("a") == new String("a") is false, but .equals() is true. Always use .equals() for objects.',
                    'Use: javac com/example/Hello.java && java com.example.Hello. Ensure CLASSPATH includes the project root. Use -d flag for organised output: javac -d out src/**/*.java',
                    'int max = Integer.MAX_VALUE; System.out.println(max + 1); // -2147483648 (overflow). Prevent with long or BigInteger: BigInteger b = BigInteger.valueOf(max).add(BigInteger.ONE);',
                    'Override toString() returning a formatted String, equals() comparing fields, hashCode() using Objects.hash(fields). Use @Override annotation for compiler checks.',
                    'Use try-with-resources: try(FileReader fr = new FileReader("file.txt"); BufferedReader br = new BufferedReader(fr)) { String line; while((line=br.readLine())!=null) { process(line); } }'
                  ];

                  // Keywords required for each answer to be considered correct
                  const requiredKeywords = [
                    ['==', 'equals', 'reference', 'value', 'string', 'compare', 'object'],
                    ['javac', 'java', 'package', 'classpath', 'compile', 'terminal', 'class'],
                    ['overflow', 'max', 'biginteger', 'integer', 'long', 'prevent', 'value'],
                    ['tostring', 'equals', 'hashcode', 'override', 'string', 'object', 'fields'],
                    ['try', 'resources', 'file', 'reader', 'buffered', 'stream', 'close']
                  ];

                  const checkAnswer = (idx, userAnswer) => {
                    const keywords = requiredKeywords[idx] || [];
                    if (!keywords.length) return 'correct';
                    const lower = userAnswer.toLowerCase();
                    const matched = keywords.filter(kw => lower.includes(kw.toLowerCase()));
                    return matched.length >= 2 ? 'correct' : 'wrong';
                  };

                  return (
                    <div className="space-y-8">
                      <div className="flex items-center justify-between">
                        <h2 className="text-2xl font-black text-white flex items-center gap-4">
                          <span className="w-1.5 h-8 bg-violet-600 rounded-full shadow-[0_0_10px_rgba(139,92,246,0.3)]" />
                          Practice Exercises
                        </h2>
                        <span className="px-5 py-2 bg-violet-600/10 text-violet-400 text-[10px] font-black uppercase tracking-widest rounded-xl border border-violet-500/20">
                          {exercises.length} Challenges
                        </span>
                      </div>

                      <div className="grid gap-6">
                        {exercises.map((exercise, idx) => {
                          const isActive = activeChallengeIdx === idx;
                          const isSubmitted = submittedChallenges[idx];
                          const result = answerResults[idx]; // 'correct' | 'wrong' | undefined
                          const isCorrect = result === 'correct';
                          const isWrong = result === 'wrong';
                          const answer = challengeAnswers[idx] || '';

                          return (
                            <motion.div
                              key={idx}
                              layout
                              className={`rounded-[2.5rem] border overflow-hidden transition-all duration-500 ${
                                isActive
                                  ? 'border-violet-500 bg-violet-600/5 shadow-2xl shadow-violet-900/10'
                                  : isSubmitted && isCorrect
                                  ? 'border-emerald-500/50 bg-emerald-500/5 shadow-xl shadow-emerald-500/5'
                                  : isSubmitted && isWrong
                                  ? 'border-rose-500/50 bg-rose-500/5 shadow-xl shadow-rose-500/5'
                                  : 'border-white/5 bg-white/[0.02] hover:border-violet-500/30'
                              }`}
                            >
                              {/* Header Row */}
                              <button
                                onClick={() => setActiveChallengeIdx(isActive ? null : idx)}
                                className="flex items-start gap-6 p-8 w-full text-left group"
                              >
                                <span className={`flex-shrink-0 w-12 h-12 rounded-2xl flex items-center justify-center font-black text-sm transition-all duration-300 ${
                                  isSubmitted && isCorrect
                                    ? 'bg-emerald-500 text-white shadow-lg shadow-emerald-500/30'
                                    : isSubmitted && isWrong
                                    ? 'bg-rose-500 text-white shadow-lg shadow-rose-500/30'
                                    : isActive
                                    ? 'bg-violet-600 text-white shadow-lg shadow-violet-600/30 scale-110'
                                    : 'bg-white/5 text-slate-500 group-hover:bg-violet-600 text-white transition-all'
                                }`}>
                                  {isSubmitted && isCorrect ? '✓' : isSubmitted && isWrong ? '✗' : idx + 1}
                                </span>
                                <div className="flex-1 min-w-0">
                                  <p className="text-white font-bold leading-relaxed mb-3">
                                    {exercise}
                                  </p>
                                  <div className="flex items-center gap-4">
                                    <span className={`text-[10px] font-black uppercase tracking-widest ${
                                      isSubmitted && isCorrect ? 'text-emerald-400'
                                      : isSubmitted && isWrong ? 'text-rose-400'
                                      : 'text-violet-500'
                                    }`}>
                                      {isSubmitted && isCorrect ? '✓ Correct Implementation' : isSubmitted && isWrong ? '✗ Review Required' : 'Logical Challenge'}
                                    </span>
                                    <span className="text-[10px] text-slate-500 font-black uppercase tracking-widest bg-white/5 px-3 py-1 rounded-lg">
                                      {isActive ? 'Click to collapse' : 'Click to attempt'}
                                    </span>
                                  </div>
                                </div>
                              </button>

                              {/* Answer Panel */}
                              <AnimatePresence>
                                {isActive && (
                                  <motion.div
                                    initial={{ height: 0, opacity: 0 }}
                                    animate={{ height: 'auto', opacity: 1 }}
                                    exit={{ height: 0, opacity: 0 }}
                                    transition={{ duration: 0.4, ease: [0.23, 1, 0.32, 1] }}
                                    className="overflow-hidden"
                                  >
                                    <div className="px-8 pb-8 pt-2 border-t border-white/5 space-y-6">

                                      {!isSubmitted ? (
                                        <>
                                          <div className="bg-black/20 p-8 rounded-[2rem] border border-white/5">
                                            <label className="text-[10px] font-black text-violet-500 uppercase tracking-[0.2em] block mb-4">
                                              ✏️ Your Implementation Node
                                            </label>
                                            <textarea
                                              value={answer}
                                              onChange={e => setChallengeAnswers(prev => ({ ...prev, [idx]: e.target.value }))}
                                              placeholder={`Type your answer for: "${exercise.slice(0, 60)}..."`}
                                              rows={6}
                                              className="w-full p-6 bg-[#0F172A] border border-white/10 rounded-2xl text-sm text-slate-200 focus:outline-none focus:border-violet-500 transition-all resize-none font-mono leading-relaxed placeholder:text-slate-600"
                                            />
                                          </div>
                                          <div className="flex gap-4">
                                            <button
                                              disabled={!answer.trim()}
                                              onClick={() => {
                                                const result = checkAnswer(idx, answer);
                                                setAnswerResults(prev => ({ ...prev, [idx]: result }));
                                                setSubmittedChallenges(prev => ({ ...prev, [idx]: true }));
                                              }}
                                              className="flex-1 py-5 bg-violet-600 hover:bg-violet-700 text-white font-black text-[10px] uppercase tracking-[0.4em] rounded-2xl transition-all shadow-xl shadow-violet-900/20 active:scale-95 disabled:opacity-40"
                                            >
                                              Submit Challenge
                                            </button>
                                            <button
                                              onClick={() => setChallengeAnswers(prev => ({ ...prev, [idx]: '' }))}
                                              className="px-8 py-5 bg-white/5 text-slate-500 font-black text-[10px] uppercase tracking-widest rounded-2xl hover:bg-white/10 transition-all border border-white/5"
                                            >
                                              Reset
                                            </button>
                                          </div>
                                        </>
                                      ) : (
                                        <div className="space-y-6">
                                          {/* Result Banner */}
                                          <div className={`flex items-center gap-6 p-8 rounded-[2rem] border ${
                                            isCorrect
                                              ? 'bg-emerald-500/10 border-emerald-500/30'
                                              : 'bg-rose-500/10 border-rose-500/30'
                                          }`}>
                                            <span className="text-4xl filter drop-shadow-[0_0_10px_rgba(255,255,255,0.1)]">{isCorrect ? '🎉' : '❌'}</span>
                                            <div>
                                              <p className={`text-lg font-black uppercase tracking-tighter ${ isCorrect ? 'text-emerald-400' : 'text-rose-400' }`}>
                                                {isCorrect ? 'Execution Successful' : 'Logic Mismatch'}
                                              </p>
                                              <p className="text-xs text-slate-500 font-medium mt-1">
                                                {isCorrect ? 'Your implementation covers all required architectural patterns.' : 'Components missing. Review the model blueprint below.'}
                                              </p>
                                            </div>
                                          </div>

                                          {/* Your answer */}
                                          <div className="space-y-3">
                                            <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest pl-2">User Implementation</p>
                                            <div className="p-8 bg-black/40 border border-white/5 rounded-[2rem] text-sm font-mono text-slate-300 whitespace-pre-wrap leading-relaxed">
                                              {challengeAnswers[idx]}
                                            </div>
                                          </div>

                                          {/* Model answer */}
                                          <div className="p-8 bg-violet-600/5 border border-violet-500/20 rounded-[2rem] relative overflow-hidden">
                                            <p className="text-[10px] font-black text-violet-400 uppercase tracking-widest mb-4">💡 Master Blueprint</p>
                                            <p className="text-sm text-slate-300 leading-relaxed font-mono whitespace-pre-wrap relative z-10">
                                              {modelAnswers[idx] || 'Refer to the curriculum nodes for detailed implementation patterns.'}
                                            </p>
                                            <div className="absolute top-0 right-0 p-6 opacity-[0.03] pointer-events-none">
                                              <span className="text-6xl font-black">AI</span>
                                            </div>
                                          </div>

                                          <button
                                            onClick={() => {
                                              setSubmittedChallenges(prev => ({ ...prev, [idx]: false }));
                                              setChallengeAnswers(prev => ({ ...prev, [idx]: '' }));
                                              setAnswerResults(prev => ({ ...prev, [idx]: undefined }));
                                            }}
                                            className="w-full py-5 bg-white/5 text-slate-400 font-black text-[10px] uppercase tracking-widest rounded-2xl hover:bg-white/10 transition-all border border-white/5"
                                          >
                                            🔄 Retry Challenge Node
                                          </button>
                                        </div>
                                      )}
                                    </div>
                                  </motion.div>
                                )}
                              </AnimatePresence>
                            </motion.div>
                          );
                        })}
                      </div>
                    </div>
                  );
                })()}
              </motion.div>
            </AnimatePresence>

            {/* Action Footer */}
            <div className="space-y-5">

              {/* Phase Quiz Banner */}
              <div className="relative overflow-hidden rounded-[2rem] bg-gradient-to-r from-emerald-500 via-teal-500 to-cyan-600 p-8 text-white shadow-2xl shadow-emerald-500/20">
                <div className="absolute top-0 right-0 p-6 opacity-10 text-9xl">🎯</div>
                <div className="relative z-10 flex flex-col md:flex-row items-start md:items-center gap-6">
                  <div className="flex-1">
                    <p className="text-[10px] font-black uppercase tracking-widest text-emerald-200 mb-1">Phase Complete?</p>
                    <h3 className="text-2xl font-black mb-2">🎓 Test Your Knowledge!</h3>
                    <p className="text-sm text-emerald-100 leading-relaxed">
                      You've covered all the basics of <strong>{topicName}</strong>. Take a quick quiz to check your understanding and earn your confidence boost!
                    </p>
                    <div className="mt-3 flex items-center gap-4 text-[10px] font-black text-emerald-200 uppercase tracking-wider">
                      <span>⏱ ~5 Minutes</span>
                      <span>•</span>
                      <span>📝 Up to 10 Questions</span>
                      <span>•</span>
                      <span>🏆 Earn Your Badge</span>
                    </div>
                  </div>
                  <button
                    onClick={startPhaseQuiz}
                    disabled={quizLoading}
                    className="flex-shrink-0 px-8 py-4 bg-white text-emerald-700 hover:bg-emerald-50 rounded-2xl font-black text-sm uppercase tracking-widest shadow-xl transition-all active:scale-95 disabled:opacity-60"
                  >
                    {quizLoading ? '⏳ Loading...' : '🚀 Start Phase Quiz'}
                  </button>
                </div>
              </div>

              {/* Exam Button */}
              <Link
                to="/assignments"
                state={{ domainId: domainId, topicId: topicId, autoStart: true }}
                className="flex items-center justify-center gap-3 px-8 py-5 bg-blue-600 text-white rounded-[2rem] hover:bg-blue-700 transition-all font-black text-xs uppercase tracking-[0.2em] text-center shadow-xl shadow-blue-500/20 active:scale-95"
              >
                🎙️ Validate Knowledge via Full Exam
              </Link>
            </div>

            <p className="text-center mt-12 text-[10px] font-black text-gray-400 uppercase tracking-widest leading-none">
              Deep Learning Mode • Premium Curriculum Access
            </p>
          </div>
        </div>
      </div>

      {/* ── Phase Quiz Modal ─────────────────────────────────────────────── */}
      <AnimatePresence>
        {phaseQuiz && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/70 backdrop-blur-sm z-50 flex items-center justify-center p-4 overflow-y-auto"
          >
            <motion.div
              initial={{ scale: 0.9, y: 30 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.9, y: 30 }}
              className="bg-white dark:bg-gray-900 rounded-[2.5rem] shadow-2xl w-full max-w-2xl overflow-hidden my-4"
            >
              {/* Quiz Header */}
              <div className="p-6 bg-gradient-to-r from-emerald-600 to-teal-600 text-white">
                <div className="flex items-center justify-between mb-3">
                  <div>
                    <p className="text-[10px] font-black uppercase tracking-widest text-emerald-200">Phase Quiz</p>
                    <h3 className="text-xl font-black">{topicName}</h3>
                  </div>
                  <button
                    onClick={() => setPhaseQuiz(null)}
                    className="w-9 h-9 bg-white/20 hover:bg-white/30 rounded-full flex items-center justify-center font-black transition-all"
                  >✕</button>
                </div>
                {!quizDone && (
                  <div className="flex items-center gap-3">
                    <div className="flex-1 h-2 bg-white/20 rounded-full">
                      <motion.div
                        className="h-full bg-white rounded-full"
                        animate={{ width: `${(quizQIdx / phaseQuiz.questions.length) * 100}%` }}
                        transition={{ duration: 0.4 }}
                      />
                    </div>
                    <span className="text-[11px] font-black text-white/80">{quizQIdx + 1} / {phaseQuiz.questions.length}</span>
                    <span className="px-3 py-1 bg-white/20 rounded-full text-[10px] font-black">Score: {quizScore}</span>
                  </div>
                )}
              </div>

              <div className="p-8">
                {quizDone ? (
                  /* ── Results Screen ─────────────────────────────────── */
                  <div className="text-center space-y-6">
                    <motion.div
                      initial={{ scale: 0 }}
                      animate={{ scale: 1 }}
                      transition={{ type: 'spring', stiffness: 300 }}
                      className="text-7xl"
                    >
                      {quizScore / phaseQuiz.questions.length >= 0.8 ? '🏆' :
                       quizScore / phaseQuiz.questions.length >= 0.5 ? '🎉' : '💪'}
                    </motion.div>
                    <div>
                      <p className="text-4xl font-black text-gray-800 dark:text-white">
                        {quizScore} <span className="text-xl text-gray-400">/ {phaseQuiz.questions.length}</span>
                      </p>
                      <p className="text-gray-400 font-bold mt-1">Questions Answered Correctly</p>
                    </div>
                    {/* Score Badge */}
                    <div className={`inline-block px-6 py-3 rounded-2xl font-black text-sm ${
                      quizScore / phaseQuiz.questions.length >= 0.8 ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-300' :
                      quizScore / phaseQuiz.questions.length >= 0.5 ? 'bg-yellow-100 text-yellow-700 dark:bg-yellow-900/30 dark:text-yellow-300' :
                      'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-300'
                    }`}>
                      {quizScore / phaseQuiz.questions.length >= 0.8 ? '🏅 Excellent! Phase Mastered!' :
                       quizScore / phaseQuiz.questions.length >= 0.5 ? '👍 Good Progress! Keep studying.' :
                       '📚 Needs Review — Revisit the material.'}
                    </div>
                    {/* Accuracy Bar */}
                    <div className="w-full bg-gray-100 dark:bg-gray-800 rounded-full h-3">
                      <motion.div
                        initial={{ width: 0 }}
                        animate={{ width: `${(quizScore / phaseQuiz.questions.length) * 100}%` }}
                        transition={{ duration: 1, ease: 'easeOut' }}
                        className={`h-full rounded-full ${
                          quizScore / phaseQuiz.questions.length >= 0.8 ? 'bg-emerald-500' :
                          quizScore / phaseQuiz.questions.length >= 0.5 ? 'bg-yellow-500' : 'bg-red-500'
                        }`}
                      />
                    </div>
                    <div className="flex gap-3 pt-2">
                      <button
                        onClick={startPhaseQuiz}
                        className="flex-1 py-3.5 bg-emerald-600 text-white font-black text-[10px] uppercase tracking-widest rounded-2xl hover:bg-emerald-700 transition-all"
                      >🔄 Retry Quiz</button>
                      <button
                        onClick={() => setPhaseQuiz(null)}
                        className="flex-1 py-3.5 bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-300 font-black text-[10px] uppercase tracking-widest rounded-2xl hover:bg-gray-200 transition-all"
                      >✓ Done</button>
                    </div>
                  </div>
                ) : (() => {
                  /* ── Question Screen ─────────────────────────────────── */
                  const q = phaseQuiz.questions[quizQIdx];
                  const opts = (() => { try { const o = typeof q.options === 'string' ? JSON.parse(q.options) : q.options; return Array.isArray(o) ? o : Object.values(o); } catch { return []; } })();
                  return (
                    <div className="space-y-5">
                      {/* Question */}
                      <div className="p-5 bg-gray-50 dark:bg-gray-800/60 rounded-2xl border border-gray-100 dark:border-gray-700">
                        <p className="text-[10px] font-black text-emerald-600 uppercase tracking-widest mb-2">Question {quizQIdx + 1}</p>
                        <p className="text-base font-bold text-gray-800 dark:text-white leading-relaxed">{q.question}</p>
                      </div>
                      {/* Options */}
                      <div className="grid gap-3">
                        {opts.map((opt, oi) => {
                          const isSelected = quizSelected === opt;
                          const isCorrect  = opt === q.correct_answer;
                          let cls = 'border-gray-100 dark:border-gray-700 bg-white dark:bg-gray-800/50 hover:border-emerald-400';
                          if (quizAnswered) {
                            if (isCorrect) cls = 'border-emerald-500 bg-emerald-50 dark:bg-emerald-900/20';
                            else if (isSelected) cls = 'border-red-500 bg-red-50 dark:bg-red-900/20';
                          }
                          return (
                            <button
                              key={oi}
                              onClick={() => handleQuizAnswer(opt)}
                              disabled={quizAnswered}
                              className={`flex items-center gap-4 p-4 rounded-2xl border-2 text-left transition-all disabled:cursor-default ${cls}`}
                            >
                              <span className={`w-8 h-8 rounded-xl flex items-center justify-center font-black text-xs flex-shrink-0 ${
                                quizAnswered && isCorrect ? 'bg-emerald-500 text-white' :
                                quizAnswered && isSelected ? 'bg-red-500 text-white' :
                                'bg-gray-100 dark:bg-gray-700 text-gray-500'
                              }`}>
                                {quizAnswered ? (isCorrect ? '✓' : isSelected ? '✗' : String.fromCharCode(65+oi)) : String.fromCharCode(65+oi)}
                              </span>
                              <span className={`text-sm font-semibold ${
                                quizAnswered && isCorrect ? 'text-emerald-700 dark:text-emerald-300' :
                                quizAnswered && isSelected && !isCorrect ? 'text-red-700 dark:text-red-300' :
                                'text-gray-700 dark:text-gray-200'
                              }`}>{opt}</span>
                            </button>
                          );
                        })}
                      </div>
                      {/* Post-answer: explanation + next */}
                      <AnimatePresence>
                        {quizAnswered && (
                          <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="space-y-3">
                            {q.explanation && (
                              <div className="p-4 bg-blue-50 dark:bg-blue-900/10 rounded-2xl border border-blue-100 dark:border-blue-900/20">
                                <p className="text-[10px] font-black text-blue-600 uppercase tracking-widest mb-1">💡 Explanation</p>
                                <p className="text-sm text-gray-600 dark:text-gray-300 leading-relaxed">{q.explanation}</p>
                              </div>
                            )}
                            <button
                              onClick={handleQuizNext}
                              className="w-full py-4 bg-emerald-600 hover:bg-emerald-700 text-white font-black text-[10px] uppercase tracking-widest rounded-2xl transition-all active:scale-95"
                            >
                              {quizQIdx + 1 >= phaseQuiz.questions.length ? '🏁 View Results' : '→ Next Question'}
                            </button>
                          </motion.div>
                        )}
                      </AnimatePresence>
                    </div>
                  );
                })()}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </PageLayout>
  );
};

export default LearningMaterialPage;
