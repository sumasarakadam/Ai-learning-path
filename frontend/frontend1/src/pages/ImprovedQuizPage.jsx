import { useState, useEffect } from 'react';
import { useParams, useNavigate, useSearchParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import { quizService } from '../services/api';
import { useAuth } from '../hooks/useAuth';
import PageLayout from '../components/PageLayout.jsx';
import AIExplanation from '../components/AIExplanation.jsx';

const ImprovedQuizPage = () => {
  const { topicId } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const [searchParams] = useSearchParams();
  const queryDifficulty = searchParams.get('difficulty');
  const domain = searchParams.get('domain');

  const [quizzes, setQuizzes] = useState([]);
  const [selectedDifficulty, setSelectedDifficulty] = useState(queryDifficulty || null);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [selectedAnswer, setSelectedAnswer] = useState(null);
  const [timeLeft, setTimeLeft] = useState(60);
  const [score, setScore] = useState(0);
  const [loading, setLoading] = useState(true);
  const [submitted, setSubmitted] = useState(false);
  const [feedback, setFeedback] = useState(null);

  useEffect(() => {
    if (!selectedDifficulty) return;

    const fetchQuizzes = async () => {
      try {
        const response = await quizService.getQuizzes(topicId, selectedDifficulty);
        console.log('Quiz endpoint response:', response.data);
        setQuizzes(response.data.data || []);
      } catch (error) {
        console.error('Error fetching quizzes:', error);
      } finally {
        setLoading(false);
      }
    };
    fetchQuizzes();
  }, [topicId, selectedDifficulty]);

  useEffect(() => {
    if (timeLeft <= 0 || submitted) return;
    const timer = setInterval(() => setTimeLeft(t => t - 1), 1000);
    return () => clearInterval(timer);
  }, [timeLeft, submitted]);

  const handleDifficultySelect = (difficulty) => {
    setSelectedDifficulty(difficulty);
    setLoading(true);
  };

  const handleSubmit = async () => {
    if (!selectedAnswer) return;

    try {
      const response = await quizService.submitQuiz(
        user.id,
        quizzes[currentIndex].id,
        topicId,
        selectedAnswer,
        60 - timeLeft
      );

      if (response.data.is_correct) {
        setScore(score + 1);
        setFeedback({ correct: true, message: '✓ Correct!' });
      } else {
        setFeedback({ correct: false, message: '✗ Incorrect', explanation: response.data.feedback });
      }

      setSubmitted(true);
    } catch (error) {
      console.error('Error submitting quiz:', error);
    }
  };

  const handleNext = () => {
    if (currentIndex < quizzes.length - 1) {
      setCurrentIndex(currentIndex + 1);
      setSelectedAnswer(null);
      setTimeLeft(60);
      setSubmitted(false);
      setFeedback(null);
    } else {
      navigate('/dashboard');
    }
  };

  if (!selectedDifficulty) {
    return (
      <PageLayout>
        <div className="min-h-screen bg-[#0F172A] p-8 lg:p-12 relative overflow-hidden">
          {/* Animated Background Accents */}
          <div className="absolute top-0 right-0 w-96 h-96 bg-violet-600/10 blur-[150px] rounded-full -translate-y-1/2 translate-x-1/2" />
          <div className="absolute bottom-0 left-0 w-96 h-96 bg-indigo-600/10 blur-[150px] rounded-full translate-y-1/2 -translate-x-1/2" />

          <motion.div initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} className="max-w-4xl mx-auto relative z-10 text-center space-y-12 py-10">
            <div className="space-y-4">
               <span className="px-6 py-2 bg-violet-600/10 text-violet-400 text-[10px] font-black uppercase tracking-[0.5em] rounded-full border border-violet-500/20">Mission Selection</span>
               <h1 className="text-6xl font-black text-white tracking-tighter uppercase leading-[0.9]">Select Proficiency <br/><span className="text-violet-600">Threshold</span></h1>
               <p className="text-slate-500 font-bold max-w-lg mx-auto text-lg leading-relaxed">Choose your assessment intensity. Higher difficulty yields exponentially greater performance data.</p>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
              {['easy', 'medium', 'hard'].map((level) => (
                <motion.button
                  key={level}
                  whileHover={{ scale: 1.05, y: -10 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={() => handleDifficultySelect(level)}
                  className={`relative p-12 rounded-[3.5rem] font-black text-lg transition-all border-2 flex flex-col items-center gap-6 group overflow-hidden ${
                    level === 'easy'
                      ? 'bg-[#1E293B] border-emerald-500/20 hover:border-emerald-500 text-emerald-400 shadow-2xl shadow-emerald-900/10'
                      : level === 'medium'
                      ? 'bg-[#1E293B] border-amber-500/20 hover:border-amber-500 text-amber-400 shadow-2xl shadow-amber-900/10'
                      : 'bg-[#1E293B] border-rose-500/20 hover:border-rose-500 text-rose-400 shadow-2xl shadow-rose-900/10'
                  }`}
                >
                  <div className={`p-6 rounded-[2rem] text-4xl mb-2 transition-transform group-hover:rotate-12 ${
                     level === 'easy' ? 'bg-emerald-500/10' : level === 'medium' ? 'bg-amber-500/10' : 'bg-rose-500/10'
                  }`}>
                    {level === 'easy' && '🌱'}
                    {level === 'medium' && '🚀'}
                    {level === 'hard' && '🔥'}
                  </div>
                  <div className="space-y-2">
                    <p className="uppercase tracking-widest text-[12px] opacity-60">Level</p>
                    <p className="text-3xl tracking-tighter uppercase">{level}</p>
                  </div>
                  <div className="text-[10px] font-black uppercase tracking-[0.2em] opacity-40 mt-4 px-6 py-2 bg-white/5 rounded-full">20 SEQUENCE DRILL</div>
                  
                  {/* Decorative background glow */}
                  <div className={`absolute -bottom-10 -right-10 w-32 h-32 blur-3xl opacity-0 group-hover:opacity-20 transition-opacity ${
                    level === 'easy' ? 'bg-emerald-500' : level === 'medium' ? 'bg-amber-500' : 'bg-rose-500'
                  }`} />
                </motion.button>
              ))}
            </div>
          </motion.div>
        </div>
      </PageLayout>
    );
  }

  if (loading) return (
    <PageLayout>
      <div className="flex flex-col items-center justify-center h-screen bg-[#0F172A] gap-8">
        <div className="w-16 h-16 border-4 border-violet-600 border-t-transparent rounded-full animate-spin shadow-[0_0_20px_rgba(139,92,246,0.3)]"></div>
        <div className="text-center space-y-2">
          <p className="text-slate-500 font-black uppercase tracking-[0.5em] text-[10px]">Initializing Assessment</p>
          <p className="text-white font-black text-2xl tracking-tighter">SYNCHRONIZING DOMAIN</p>
        </div>
      </div>
    </PageLayout>
  );

  if (quizzes.length === 0) return (
    <PageLayout>
      <div className="flex flex-col items-center justify-center h-screen bg-[#0F172A] p-10 text-center">
        <div className="text-8xl mb-10">📂</div>
        <h2 className="text-4xl font-black text-white mb-6 tracking-tighter uppercase">No Simulation Modules Found</h2>
        <p className="text-slate-500 font-bold max-w-sm mb-12">Our AI synthesis engines are currently populating this domain with fresh assessment sequences. Please return shortly.</p>
        <button onClick={() => navigate('/recommendations')} className="px-12 py-5 bg-white text-violet-900 rounded-[2rem] font-black text-[11px] uppercase tracking-[0.4em] hover:scale-105 transition-all shadow-2xl">Return to Control Center</button>
      </div>
    </PageLayout>
  );

  const currentQuiz = quizzes[currentIndex];
  const progress = ((currentIndex + 1) / quizzes.length) * 100;

  return (
    <PageLayout>
      <div className="min-h-screen bg-[#0F172A] p-6 lg:p-12 relative overflow-hidden">
        {/* Ambient Glows */}
        <div className="absolute top-1/2 left-0 w-[500px] h-[500px] bg-violet-600/5 blur-[150px] rounded-full pointer-events-none" />
        <div className="absolute bottom-0 right-0 w-[400px] h-[400px] bg-indigo-600/5 blur-[150px] rounded-full pointer-events-none" />

        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="max-w-4xl mx-auto relative z-10">
          <div className="mb-12 space-y-10">
            <header className="flex flex-col md:flex-row justify-between items-start md:items-end gap-8">
              <div className="space-y-4">
                <p className="text-[10px] font-black uppercase tracking-[0.5em] text-slate-500 opacity-60">Operational Assessment Phase</p>
                <div className="flex items-center gap-6">
                  <h1 className="text-5xl font-black text-white tracking-tighter uppercase leading-none">Sequence <span className="text-violet-600">Alpha</span></h1>
                  <span className={`px-5 py-2 rounded-xl text-[10px] font-black uppercase tracking-[0.3em] border-2 shadow-2xl ${
                    selectedDifficulty === 'easy' ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20' :
                    selectedDifficulty === 'medium' ? 'bg-amber-500/10 text-amber-400 border-amber-500/20' :
                    'bg-rose-500/10 text-rose-400 border-rose-500/20'
                  }`}>{selectedDifficulty} SYSTEM INTENSITY</span>
                </div>
              </div>

              <motion.div
                animate={{ scale: timeLeft < 10 ? 1.05 : 1 }}
                className={`flex items-center gap-8 px-10 py-6 rounded-[2.5rem] bg-[#1E293B] shadow-2xl border-2 transition-all relative overflow-hidden group ${
                  timeLeft < 10 ? 'border-rose-500 shadow-rose-900/20' : 'border-white/5'
                }`}
              >
                <div className="relative z-10 flex items-center gap-6">
                   <div className="text-4xl group-hover:rotate-12 transition-transform">⌛</div>
                   <div>
                      <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest mb-1">Time Remaining</p>
                      <p className={`text-4xl font-black tracking-tighter ${timeLeft < 10 ? 'text-rose-500 animate-pulse' : 'text-white'}`}>
                        {Math.max(0, timeLeft)}<span className="text-lg ml-1 opacity-40">s</span>
                      </p>
                   </div>
                </div>
                {/* Timer backdrop pulse */}
                {timeLeft < 10 && <div className="absolute inset-0 bg-rose-500/5 animate-pulse" />}
              </motion.div>
            </header>

            <div className="space-y-4">
              <div className="flex justify-between items-end px-2">
                 <p className="text-[10px] font-black text-slate-500 uppercase tracking-[0.3em]">Progress Efficiency</p>
                 <p className="text-sm font-black text-white tracking-tighter underline decoration-violet-600 decoration-4 underline-offset-8">NODE {currentIndex + 1} OF {quizzes.length}</p>
              </div>
              <div className="w-full bg-white/5 rounded-full h-4 p-1 border border-white/10 shadow-inner">
                <motion.div
                  initial={{ width: 0 }}
                  animate={{ width: `${progress}%` }}
                  className="bg-gradient-to-r from-violet-600 to-indigo-600 h-full rounded-full shadow-[0_0_20px_rgba(139,92,246,0.6)] relative"
                >
                   <div className="absolute top-0 right-0 w-2 h-full bg-white/50 blur-sm rounded-full" />
                </motion.div>
              </div>
            </div>
          </div>

          <AnimatePresence mode="wait">
            <motion.div
              key={currentIndex}
              initial={{ opacity: 0, x: 50 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -50 }}
              className="bg-[#1E293B] rounded-[4rem] shadow-2xl p-10 lg:p-16 mb-12 border border-white/5 relative overflow-hidden"
            >
              <div className="relative z-10 space-y-12">
                <div className="space-y-4">
                   <span className="text-violet-500 text-[10px] font-black uppercase tracking-[0.5em] block">Scenario Context</span>
                   <h2 className="text-3xl lg:text-4xl font-black text-white leading-[1.1] tracking-tighter">{currentQuiz.question}</h2>
                </div>

                {currentQuiz.code && (
                  <div 
                    className="mt-8 p-8 bg-zinc-900/80 rounded-[2rem] border-2 border-violet-500/20 font-mono text-lg text-violet-300 overflow-x-auto whitespace-pre leading-relaxed shadow-2xl"
                    style={{ minHeight: '100px', display: 'block', visibility: 'visible' }}
                  >
                    <div className="text-[10px] text-violet-500/50 mb-4 font-black uppercase tracking-[0.3em] border-b border-violet-500/10 pb-2">Technical Snippet</div>
                    {currentQuiz.code}
                  </div>
                )}

                <div className="grid gap-4">
                  {currentQuiz.options.map((option, idx) => {
                    const isSelected = selectedAnswer === option;
                    let stateStyles = 'border-white/5 bg-white/5 hover:border-violet-500/30 hover:bg-white/10 text-slate-300';
                    if (isSelected) stateStyles = 'border-violet-600 bg-violet-600/10 text-white shadow-[0_0_30px_rgba(139,92,246,0.15)] ring-4 ring-violet-600/10';
                    if (submitted) stateStyles += ' opacity-50 cursor-default';

                    return (
                      <motion.button
                        key={idx}
                        whileHover={!submitted ? { x: 10 } : {}}
                        onClick={() => !submitted && setSelectedAnswer(option)}
                        disabled={submitted}
                        className={`group relative w-full p-8 text-left rounded-[2rem] border-2 transition-all flex items-center gap-8 ${stateStyles}`}
                      >
                         <span className={`w-12 h-12 rounded-2xl flex items-center justify-center font-black text-sm flex-shrink-0 transition-all ${
                            isSelected ? 'bg-violet-600 text-white shadow-lg' : 'bg-white/5 text-slate-500 group-hover:text-white'
                         }`}>
                           {String.fromCharCode(65 + idx)}
                         </span>
                         <span className="text-xl font-bold tracking-tight flex-1">{option}</span>
                         {isSelected && <motion.div layoutId="selected-check" className="text-violet-500 text-2xl">⚡</motion.div>}
                      </motion.button>
                    );
                  })}
                </div>

                <div className="flex gap-6 pt-6">
                  {!submitted ? (
                    <button
                      onClick={handleSubmit}
                      disabled={!selectedAnswer}
                      className="flex-1 py-7 bg-white text-violet-900 rounded-[2.5rem] font-black text-[12px] uppercase tracking-[0.4em] hover:bg-violet-50 transition-all disabled:opacity-30 disabled:grayscale active:scale-95 shadow-2xl"
                    >
                      COMMIT ANALYSIS
                    </button>
                  ) : (
                    <button
                      onClick={handleNext}
                      className="flex-1 py-7 bg-violet-600 text-white rounded-[2.5rem] font-black text-[12px] uppercase tracking-[0.4em] hover:bg-violet-700 transition-all active:scale-95 shadow-2xl shadow-violet-900/40"
                    >
                      {currentIndex < quizzes.length - 1 ? 'LOAD NEXT NODE →' : 'TERMINATE & FINISH'}
                    </button>
                  )}
                </div>
              </div>

              {/* Decorative background mark */}
              <div className="absolute top-0 right-0 p-12 opacity-[0.02] pointer-events-none">
                 <span className="text-[180px] font-black leading-none uppercase">Q{currentIndex + 1}</span>
              </div>
            </motion.div>
          </AnimatePresence>

          {/* Feedback & AI Explanation Integration */}
          <AnimatePresence>
            {submitted && feedback && (
              <motion.div
                initial={{ opacity: 0, y: 50, scale: 0.95 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: 20, scale: 0.95 }}
                className={`p-10 lg:p-14 rounded-[4rem] border-2 relative overflow-hidden shadow-2xl ${
                  feedback.correct 
                    ? 'bg-emerald-500/10 border-emerald-500/20 text-emerald-400 shadow-emerald-900/10' 
                    : 'bg-rose-500/10 border-rose-500/20 text-rose-400 shadow-rose-900/10'
                }`}
              >
                <div className="relative z-10 flex flex-col md:flex-row gap-10 items-start">
                  <div className={`p-8 rounded-[2.5rem] shadow-2xl text-5xl mb-4 shrink-0 border-2 ${
                    feedback.correct ? 'bg-emerald-500 bg-white border-emerald-500/20' : 'bg-rose-500 border-rose-500/20'
                  }`}>
                    {feedback.correct ? '✓' : '✗'}
                  </div>
                  <div className="space-y-6 flex-1">
                    <div>
                        <p className={`text-[11px] font-black uppercase tracking-[0.5em] mb-2 opacity-60 ${feedback.correct ? 'text-emerald-400' : 'text-rose-400'}`}>System Validation</p>
                        <h3 className="text-4xl font-black tracking-tighter text-white uppercase">{feedback.message}</h3>
                    </div>
                    
                    {!feedback.correct && feedback.explanation && (
                      <div className="bg-black/20 p-10 rounded-[3rem] border border-white/5 space-y-6">
                        <div className="flex items-center gap-4 text-rose-400">
                           <span className="text-3xl">💡</span>
                           <p className="text-[11px] font-black uppercase tracking-[0.3em]">AI Synthesis & Diagnostic</p>
                        </div>
                        <p className="text-slate-300 font-bold text-lg leading-relaxed tracking-tight">{feedback.explanation}</p>
                      </div>
                    )}
                    
                    <AIExplanation 
                      domain={domain || 'Python'}
                      difficulty={selectedDifficulty}
                      question={currentQuiz.question}
                      correctAnswer={currentQuiz.correct_answer}
                      userAnswer={selectedAnswer}
                      topicId={topicId}
                    />
                  </div>
                </div>
                
                {/* Backdrop Pulse */}
                <div className={`absolute -bottom-10 -right-10 w-64 h-64 blur-3xl opacity-20 animate-pulse ${
                  feedback.correct ? 'bg-emerald-500' : 'bg-rose-500'
                }`} />
              </motion.div>
            )}
          </AnimatePresence>

          <div className="text-center mt-12">
            <p className="text-slate-500 font-black uppercase tracking-[0.3em] text-[10px]">Current Efficiency Index: <span className="text-violet-500 text-lg ml-2">{score}/{currentIndex + (submitted ? 1 : 0)}</span></p>
          </div>
        </motion.div>
      </div>
    </PageLayout>
  );
};

export default ImprovedQuizPage;
