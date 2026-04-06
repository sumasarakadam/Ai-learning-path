import React, { useState, useEffect } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import api from '../services/api';
import PageLayout from '../components/PageLayout';
import LoadingSpinner from '../components/LoadingSpinner';
import { useAuth } from '../hooks/useAuth';

const AssignmentSession = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const { user } = useAuth();
  const { assignmentId, questions } = location.state || {};
  const safeQuestions = Array.isArray(questions) ? questions : [];

  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [answers, setAnswers] = useState({});
  const [timeLeft, setTimeLeft] = useState(20 * 60);
  const [loading, setLoading] = useState(false);
  const [showResults, setShowResults] = useState(false);
  const [results, setResults] = useState(null);
  const [showQuitModal, setShowQuitModal] = useState(false);
  const [feedbackRating, setFeedbackRating] = useState(0);
  const [feedbackComments, setFeedbackComments] = useState('');
  const [feedbackSubmitted, setFeedbackSubmitted] = useState(false);

  useEffect(() => {
    if (!assignmentId || safeQuestions.length === 0) {
      navigate('/assignments');
      return;
    }

    const timer = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          handleSubmit();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    // Browser-level quit protection
    const handleBeforeUnload = (e) => {
      if (showResults) return;
      e.preventDefault();
      e.returnValue = '';
    };
    window.addEventListener('beforeunload', handleBeforeUnload);

    return () => {
      clearInterval(timer);
      window.removeEventListener('beforeunload', handleBeforeUnload);
    };
  }, [assignmentId, safeQuestions.length, navigate, showResults]);

  const formatTime = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  const handleAnswerSelect = (questionId, answer) => {
    setAnswers(prev => ({ ...prev, [questionId]: answer }));
  };

  const handleNext = () => {
    if (currentQuestionIndex < safeQuestions.length - 1) {
      setCurrentQuestionIndex(prev => prev + 1);
    }
  };

  const handlePrevious = () => {
    if (currentQuestionIndex > 0) {
      setCurrentQuestionIndex(prev => prev - 1);
    }
  };

  const answeredCount = Object.keys(answers).length;
  const currentQuestion = safeQuestions[currentQuestionIndex];

  const handleSubmit = async () => {
    setLoading(true);
    try {
      const answerArray = Object.entries(answers).map(([questionId, answer]) => ({
        questionId: parseInt(questionId),
        answer
      }));

      const response = await api.post('/assignments/submit', {
        assignmentId,
        userId: user?.id,
        answers: answerArray
      });

      setResults(response.data);
      setShowResults(true);
    } catch (error) {
      console.error('Error submitting assignment:', error);
      alert('Failed to submit assignment. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleFeedbackSubmit = async () => {
    if (feedbackRating === 0) return;
    try {
      await api.post('/assignments/feedback', {
        assignmentId,
        rating: feedbackRating,
        comments: feedbackComments
      });
      setFeedbackSubmitted(true);
    } catch (error) {
      console.error('Error submitting feedback:', error);
    }
  };

  if (showResults && results) {
    return (
      <PageLayout>
        <div className="min-h-screen bg-[#0F172A] transition-colors duration-300 pb-24 relative overflow-hidden">
          {/* Ambient Glows */}
          <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-violet-600/10 blur-[150px] rounded-full -translate-y-1/2 translate-x-1/2" />
          <div className="absolute bottom-0 left-0 w-[500px] h-[500px] bg-indigo-600/10 blur-[150px] rounded-full translate-y-1/2 -translate-x-1/2" />

          <div className="max-w-5xl mx-auto px-8 py-16 relative z-10">
            <motion.div 
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              className="bg-[#1E293B] rounded-[4rem] shadow-2xl border border-white/5 overflow-hidden"
            >
              <div className="bg-gradient-to-br from-violet-600 to-indigo-900 p-16 text-center text-white relative">
                <motion.div
                  initial={{ y: 20, opacity: 0 }}
                  animate={{ y: 0, opacity: 1 }}
                  transition={{ delay: 0.1 }}
                  className="inline-block px-6 py-2 bg-white/10 backdrop-blur-2xl rounded-full text-[10px] font-black uppercase tracking-[0.4em] mb-8 border border-white/20"
                >
                  Assessment Cycle Completed
                </motion.div>
                <motion.h1 
                  initial={{ y: 20, opacity: 0 }}
                  animate={{ y: 0, opacity: 1 }}
                  transition={{ delay: 0.2 }}
                  className="text-8xl font-black mb-6 tracking-tighter leading-none"
                >
                  {results.score}<span className="text-4xl opacity-40 ml-2">/ {results.maxScore}</span>
                </motion.h1>
                <div className="flex justify-center items-center gap-12 mt-10">
                  <div className="text-center group">
                    <p className="text-[10px] font-black opacity-50 uppercase tracking-[0.3em] mb-2 group-hover:opacity-100 transition-opacity">Accuracy Index</p>
                    <p className="text-3xl font-black tracking-tight">{results.percentage}%</p>
                  </div>
                  <div className="w-px h-12 bg-white/10"></div>
                  <div className="text-center group">
                    <p className="text-[10px] font-black opacity-50 uppercase tracking-[0.3em] mb-2 group-hover:opacity-100 transition-opacity">Proficiency Rank</p>
                    <p className="text-3xl font-black tracking-tight">
                      {results.percentage >= 80 ? 'EXPERT' : results.percentage >= 50 ? 'PROFICIENT' : 'INITIATE'}
                    </p>
                  </div>
                </div>
              </div>

              <div className="p-12 md:p-20 space-y-20">
                {results.analysis && (
                  <div className="space-y-10">
                    <div className="flex items-center gap-6">
                      <span className="p-5 bg-violet-600/10 rounded-[1.5rem] text-3xl shadow-inner">🧠</span>
                      <div>
                        <h3 className="text-2xl font-black text-white uppercase tracking-tighter">AI Behavioral Synthesis</h3>
                        <p className="text-slate-500 font-bold uppercase text-[10px] tracking-widest">Cognitive performance mapping</p>
                      </div>
                    </div>
                    
                    <p className="text-slate-300 text-xl leading-relaxed font-bold tracking-tight bg-white/[0.02] p-10 rounded-[2.5rem] border border-white/5">
                      {results.analysis.message}
                    </p>
                    
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                      <div className="p-10 bg-emerald-500/5 rounded-[3rem] border border-emerald-500/10 relative overflow-hidden group">
                        <p className="text-[10px] font-black text-emerald-400 uppercase tracking-[0.3em] mb-6">Optimization Path</p>
                        <ul className="space-y-5">
                          {results.analysis.suggestions.map((s, i) => (
                            <li key={i} className="flex gap-4 text-sm font-bold text-slate-300">
                              <span className="text-emerald-500">⚡</span> {s}
                            </li>
                          ))}
                        </ul>
                      </div>
                      <div className="p-10 bg-violet-500/5 rounded-[3rem] border border-violet-500/10 relative overflow-hidden group">
                        <p className="text-[10px] font-black text-violet-400 uppercase tracking-[0.3em] mb-6">Next Deployment</p>
                        <ul className="space-y-5">
                          {results.analysis.recommendedNextSteps.map((step, i) => (
                            <li key={i} className="flex gap-4 text-sm font-bold text-slate-300">
                              <span className="text-violet-500">🛰️</span> {step}
                            </li>
                          ))}
                        </ul>
                      </div>
                    </div>
                  </div>
                )}

                <div className="pt-20 border-t border-white/5">
                  {!feedbackSubmitted ? (
                    <div className="p-12 bg-white/[0.02] rounded-[4rem] border border-white/5 text-center relative overflow-hidden">
                      <h3 className="text-xl font-black text-white mb-10 uppercase tracking-[0.4em]">Validation Protocol</h3>
                      <div className="flex justify-center gap-6 mb-12">
                        {[1, 2, 3, 4, 5].map((star) => (
                          <button
                            key={star}
                            onClick={() => setFeedbackRating(star)}
                            className={`text-6xl transition-all hover:scale-125 ${feedbackRating >= star ? 'text-violet-500 scale-110 drop-shadow-[0_0_15px_rgba(139,92,246,0.3)]' : 'text-slate-700'}`}
                          >
                            ★
                          </button>
                        ))}
                      </div>
                      <textarea
                        value={feedbackComments}
                        onChange={(e) => setFeedbackComments(e.target.value)}
                        className="w-full p-8 bg-black/20 rounded-[2.5rem] border-2 border-white/5 focus:border-violet-600 text-white font-bold mb-8 transition-all outline-none text-lg"
                        rows="4"
                        placeholder="Commit your assessment experience to memory..."
                      />
                      <button
                        onClick={handleFeedbackSubmit}
                        disabled={feedbackRating === 0}
                        className="w-full py-6 bg-white text-violet-900 rounded-[2rem] font-black text-sm uppercase tracking-[0.5em] transition-all hover:scale-105 active:scale-95 disabled:opacity-30"
                      >
                        SUBMIT VALIDATION
                      </button>
                    </div>
                  ) : (
                    <motion.div 
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      className="p-10 bg-emerald-500/10 text-emerald-400 rounded-[3rem] text-center font-black uppercase tracking-widest text-sm border border-emerald-500/20"
                    >
                      ✓ Protocol Synchronized. Calibration Confirmed. Thank you for your feedback!
                    </motion.div>
                  )}
                </div>

                <div className="flex flex-col md:flex-row gap-6 pt-10">
                  <button
                    onClick={() => navigate('/assignments')}
                    className="flex-1 py-7 bg-transparent border-2 border-white/10 rounded-[2rem] text-white font-black text-[10px] uppercase tracking-[0.4em] hover:bg-white/5 transition-all"
                  >
                    REPEAT SIMULATION
                  </button>
                  <button
                    onClick={() => navigate('/dashboard')}
                    className="flex-1 py-7 bg-violet-600 rounded-[2rem] text-white font-black text-[10px] uppercase tracking-[0.4em] shadow-2xl shadow-violet-900/20 hover:scale-105 active:scale-95 transition-all"
                  >
                    RETURN TO COMMAND
                  </button>
                </div>
              </div>
            </motion.div>
          </div>
        </div>
      </PageLayout>
    );
  }

  if (!currentQuestion) return <LoadingSpinner />;

  return (
    <PageLayout>
      <div className="min-h-screen bg-[#0F172A] transition-colors duration-300 flex flex-col relative overflow-hidden">
        {/* Animated Background Accents */}
        <div className="absolute top-0 right-0 w-[400px] h-[400px] bg-violet-600/5 blur-[120px] rounded-full pointer-events-none" />
        <div className="absolute bottom-0 left-0 w-[400px] h-[400px] bg-indigo-600/5 blur-[120px] rounded-full pointer-events-none" />

        {/* Fixed Top Bar */}
        <div className="sticky top-0 z-40 bg-[#1E293B]/80 backdrop-blur-3xl border-b border-white/5 p-6">
          <div className="max-w-6xl mx-auto flex items-center justify-between gap-12">
            <div className="flex-1">
              <div className="flex items-center justify-between mb-3">
                <span className="text-[10px] font-black text-violet-400 uppercase tracking-[0.4em]">Node Proximity</span>
                <span className="text-[10px] font-black text-slate-500 uppercase tracking-[0.4em]">Frame {currentQuestionIndex + 1} OF {safeQuestions.length}</span>
              </div>
              <div className="w-full bg-white/5 h-2.5 rounded-full overflow-hidden p-0.5 border border-white/5">
                <motion.div 
                  initial={{ width: 0 }}
                  animate={{ width: `${((currentQuestionIndex + 1) / safeQuestions.length) * 100}%` }}
                  className="bg-gradient-to-r from-violet-600 to-indigo-500 h-full rounded-full shadow-[0_0_10px_rgba(139,92,246,0.3)]"
                />
              </div>
            </div>
            
            <div className="flex items-center gap-10">
              <div className="text-right">
                <p className="text-[10px] font-black text-rose-500 uppercase tracking-[0.4em] mb-2">Sync Timeout</p>
                <p className={`text-3xl font-black font-mono tracking-tighter transition-colors ${timeLeft < 60 ? 'text-rose-500 animate-pulse' : 'text-white'}`}>
                  {formatTime(timeLeft)}
                </p>
              </div>
              <div className="w-px h-12 bg-white/5"></div>
              <button 
                onClick={() => setShowQuitModal(true)} 
                className="px-8 py-4 bg-rose-500/10 text-rose-500 rounded-2xl text-[10px] font-black hover:bg-rose-500/20 transition-all uppercase tracking-[0.3em] border border-rose-500/20"
              >
                Terminate
              </button>
            </div>
          </div>
        </div>

        {/* Main Question Area */}
        <div className="flex-1 max-w-5xl mx-auto w-full px-8 py-20 flex flex-col relative z-10">
          <AnimatePresence mode="wait">
            <motion.div
              key={currentQuestionIndex}
              initial={{ y: 20, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              exit={{ y: -20, opacity: 0 }}
              transition={{ duration: 0.4, ease: "easeOut" }}
              className="flex-1 flex flex-col"
            >
              <div className="mb-16 space-y-8">
                <span className={`inline-block px-5 py-2 rounded-xl text-[10px] font-black uppercase tracking-[0.4em] border ${
                  currentQuestion.difficulty === 'Hard' ? 'bg-rose-500/10 text-rose-400 border-rose-500/20' : 
                  currentQuestion.difficulty === 'Medium' ? 'bg-amber-500/10 text-amber-400 border-amber-500/20' : 
                  'bg-emerald-500/10 text-emerald-400 border-emerald-500/20'
                }`}>
                  SYSTEM INTENSITY: {currentQuestion.difficulty?.toUpperCase()}
                </span>
                <h2 className="text-4xl md:text-5xl font-black text-white leading-[1.1] tracking-tighter uppercase">
                  {currentQuestion.question}
                </h2>

                {currentQuestion.code && (
                  <div 
                    className="mt-8 p-8 bg-zinc-900/80 rounded-[2rem] border-2 border-violet-500/20 font-mono text-lg text-violet-300 overflow-x-auto whitespace-pre leading-relaxed shadow-2xl"
                    style={{ minHeight: '100px', display: 'block', visibility: 'visible' }}
                  >
                    <div className="text-[10px] text-violet-500/50 mb-4 font-black uppercase tracking-[0.3em] border-b border-violet-500/10 pb-2">Technical Snippet</div>
                    {currentQuestion.code}
                  </div>
                )}
              </div>

              <div className="space-y-5 mb-20 flex-1">
                {(() => {
                  let options = [];
                  if (Array.isArray(currentQuestion.options)) options = currentQuestion.options;
                  else if (typeof currentQuestion.options === 'object' && currentQuestion.options !== null) options = Object.values(currentQuestion.options);
                  else if (typeof currentQuestion.options === 'string') try { options = JSON.parse(currentQuestion.options); } catch (e) {}

                  return options.map((option, index) => (
                    <motion.div
                      key={index}
                      whileHover={{ x: 15 }}
                      whileTap={{ scale: 0.98 }}
                      className={`relative flex items-center p-8 rounded-[2.5rem] border-2 transition-all cursor-pointer group overflow-hidden ${
                        answers[currentQuestion.id] === option 
                        ? 'bg-violet-600/10 border-violet-600 shadow-2xl shadow-violet-900/20' 
                        : 'bg-white/[0.03] border-white/5 hover:border-violet-600/30'
                      }`}
                      onClick={() => handleAnswerSelect(currentQuestion.id, option)}
                    >
                      <div className={`w-12 h-12 rounded-2xl flex items-center justify-center font-black text-lg transition-all ${
                        answers[currentQuestion.id] === option 
                        ? 'bg-violet-600 text-white shadow-[0_0_15px_rgba(139,92,246,0.5)]' 
                        : 'bg-white/5 text-slate-500 group-hover:bg-white/10 group-hover:text-white'
                      }`}>
                        {String.fromCharCode(65 + index)}
                      </div>
                      <span className={`ml-8 text-xl font-bold tracking-tight transition-colors ${
                        answers[currentQuestion.id] === option ? 'text-white' : 'text-slate-400 group-hover:text-slate-200'
                      }`}>
                        {option}
                      </span>
                      {answers[currentQuestion.id] === option && (
                        <motion.div 
                          layoutId="active-indicator"
                          className="absolute right-10 text-violet-500 text-3xl"
                        >
                          ●
                        </motion.div>
                      )}
                    </motion.div>
                  ));
                })()}
              </div>

              {/* Bottom Nav */}
              <div className="flex justify-between items-center bg-[#1E293B] p-8 rounded-[3rem] mt-auto border border-white/5 shadow-2xl">
                <button
                  onClick={handlePrevious}
                  disabled={currentQuestionIndex === 0}
                  className="px-10 py-5 text-[10px] font-black text-slate-500 uppercase tracking-[0.4em] hover:text-white disabled:opacity-0 transition-all"
                >
                  ← BACKWARD
                </button>

                <div className="flex gap-4">
                  {currentQuestionIndex < safeQuestions.length - 1 ? (
                    <button
                      onClick={handleNext}
                      className="px-14 py-6 bg-white text-violet-900 rounded-[2rem] font-black text-[10px] uppercase tracking-[0.5em] shadow-2xl hover:scale-105 active:scale-95 transition-all"
                    >
                      PROCEED →
                    </button>
                  ) : (
                    <button
                      onClick={handleSubmit}
                      disabled={loading || answeredCount < safeQuestions.length}
                      className="px-14 py-6 bg-emerald-600 text-white rounded-[2rem] font-black text-[10px] uppercase tracking-[0.5em] shadow-2xl hover:scale-105 active:scale-95 transition-all disabled:opacity-30"
                    >
                      {loading ? <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div> : 'EXECUTE COMPLETE'}
                    </button>
                  )}
                </div>
              </div>
            </motion.div>
          </AnimatePresence>
        </div>
      </div>

      <AnimatePresence>
        {showQuitModal && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-6">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setShowQuitModal(false)}
              className="absolute inset-0 bg-black/60 backdrop-blur-md"
            />
            <motion.div
              initial={{ scale: 0.9, opacity: 0, y: 20 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.9, opacity: 0, y: 20 }}
              className="relative w-full max-w-lg bg-[#1E293B] rounded-[4rem] p-16 shadow-2xl border border-white/5 text-center"
            >
              <div className="w-24 h-24 bg-rose-500/10 rounded-[2rem] flex items-center justify-center text-5xl mx-auto mb-10 border border-rose-500/20">
                ⚠️
              </div>
              <h3 className="text-3xl font-black text-white mb-6 uppercase tracking-tighter">Terminate Sync?</h3>
              <p className="text-slate-400 font-bold mb-12 leading-relaxed text-lg tracking-tight">
                Session data will be purged. Are you sure you want to abort the current deployment?
              </p>
              <div className="flex flex-col gap-4">
                <button
                  onClick={() => navigate('/assignments')}
                  className="w-full py-6 bg-rose-600 text-white rounded-[2rem] font-black text-[10px] uppercase tracking-[0.4em] hover:bg-rose-700 transition-all shadow-2xl shadow-rose-900/20"
                >
                  YES, PURGE SESSION
                </button>
                <button
                  onClick={() => setShowQuitModal(false)}
                  className="w-full py-6 bg-white/5 text-slate-300 rounded-[2rem] font-black text-[10px] uppercase tracking-[0.4em] hover:bg-white/10 transition-all"
                >
                  NO, SUSTAIN CONNECTION
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </PageLayout>
  );
};

export default AssignmentSession;