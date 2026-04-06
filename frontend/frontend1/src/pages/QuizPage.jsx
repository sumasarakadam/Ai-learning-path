import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { quizService } from '../services/api';
import { useAuth } from '../hooks/useAuth';

export const QuizPage = () => {
  const { topicId } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const [quizzes, setQuizzes] = useState([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [selectedAnswer, setSelectedAnswer] = useState(null);
  const [timeLeft, setTimeLeft] = useState(60);
  const [score, setScore] = useState(0);
  const [loading, setLoading] = useState(true);
  const [submitted, setSubmitted] = useState(false);

  useEffect(() => {
    const fetchQuizzes = async () => {
      try {
        const response = await quizService.getQuizzes(topicId);
        setQuizzes(response.data);
      } catch (error) {
        console.error('Error fetching quizzes:', error);
      } finally {
        setLoading(false);
      }
    };
    fetchQuizzes();
  }, [topicId]);

  useEffect(() => {
    if (timeLeft <= 0 || submitted) return;
    const timer = setInterval(() => setTimeLeft(t => t - 1), 1000);
    return () => clearInterval(timer);
  }, [timeLeft, submitted]);

  const handleSubmit = async () => {
    if (!selectedAnswer) return;

    try {
      const response = await quizService.submitQuiz(
        quizzes[currentIndex].id,
        topicId,
        selectedAnswer,
        60 - timeLeft
      );

      if (response.data.is_correct) {
        setScore(score + 1);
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
    } else {
      navigate('/dashboard');
    }
  };

  if (loading) {
    return <div className="flex items-center justify-center h-screen">Loading quizzes...</div>;
  }

  if (quizzes.length === 0) {
    return (
      <div className="flex items-center justify-center h-screen">
        <div className="text-center">
          <p className="text-xl text-gray-600 mb-4">No quizzes available for this topic</p>
          <button
            onClick={() => navigate('/dashboard')}
            className="btn-primary"
          >
            Back to Dashboard
          </button>
        </div>
      </div>
    );
  }

  const currentQuiz = quizzes[currentIndex];
  const progress = ((currentIndex + 1) / quizzes.length) * 100;

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-purple-50 p-6">
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        className="max-w-2xl mx-auto"
      >
        {/* Header */}
        <div className="mb-8">
          <div className="flex justify-between items-center mb-4">
            <h1 className="text-3xl font-bold text-gray-800">Quiz</h1>
            <div className="text-right">
              <p className="text-sm text-gray-600">Question {currentIndex + 1} of {quizzes.length}</p>
              <p className="text-2xl font-bold text-blue-600">{Math.max(0, timeLeft)}s</p>
            </div>
          </div>
          <div className="w-full bg-gray-200 rounded-full h-2">
            <motion.div
              initial={{ width: 0 }}
              animate={{ width: `${progress}%` }}
              className="bg-blue-600 h-2 rounded-full"
            />
          </div>
        </div>

        {/* Question Card */}
        <motion.div
          key={currentIndex}
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="card mb-8"
        >
          <h2 className="text-xl font-bold text-gray-800 mb-6">
            {currentQuiz.question}
          </h2>

          {/* Options */}
          <div className="space-y-3 mb-6">
            {currentQuiz.options.map((option, idx) => (
              <motion.button
                key={idx}
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                onClick={() => !submitted && setSelectedAnswer(option)}
                disabled={submitted}
                className={`w-full p-4 text-left rounded-lg border-2 transition-all ${
                  selectedAnswer === option
                    ? 'border-blue-600 bg-blue-50'
                    : 'border-gray-200 hover:border-blue-300'
                } ${submitted ? 'opacity-50' : ''}`}
              >
                <div className="flex items-center">
                  <div
                    className={`w-5 h-5 rounded-full border-2 mr-3 flex items-center justify-center ${
                      selectedAnswer === option
                        ? 'border-blue-600 bg-blue-600'
                        : 'border-gray-300'
                    }`}
                  >
                    {selectedAnswer === option && (
                      <div className="w-2 h-2 bg-white rounded-full" />
                    )}
                  </div>
                  <span className="font-medium text-gray-800">{option}</span>
                </div>
              </motion.button>
            ))}
          </div>

          {/* Feedback */}
          {submitted && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className={`p-4 rounded-lg mb-6 ${
                selectedAnswer === currentQuiz.correct_answer
                  ? 'bg-green-100 border border-green-400 text-green-800'
                  : 'bg-red-100 border border-red-400 text-red-800'
              }`}
            >
              <p className="font-bold mb-2">
                {selectedAnswer === currentQuiz.correct_answer ? '✓ Correct!' : '✗ Incorrect'}
              </p>
              <p className="text-sm">{currentQuiz.explanation}</p>
            </motion.div>
          )}

          {/* Actions */}
          <div className="flex gap-4">
            {!submitted ? (
              <motion.button
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                onClick={handleSubmit}
                disabled={!selectedAnswer}
                className="flex-1 btn-primary disabled:opacity-50"
              >
                Submit Answer
              </motion.button>
            ) : (
              <motion.button
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                onClick={handleNext}
                className="flex-1 btn-primary"
              >
                {currentIndex < quizzes.length - 1 ? 'Next Question' : 'Finish Quiz'}
              </motion.button>
            )}
          </div>
        </motion.div>

        {/* Score */}
        <div className="text-center text-gray-600">
          <p>Current Score: <span className="font-bold text-blue-600">{score}/{currentIndex + (submitted ? 1 : 0)}</span></p>
        </div>
      </motion.div>
    </div>
  );
};
