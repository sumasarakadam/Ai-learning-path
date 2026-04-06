import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { recommendationService } from '../services/api';
import { useAuth } from '../hooks/useAuth';

const AIRecommendationsPage = () => {
  const { user } = useAuth();
  const [recommendations, setRecommendations] = useState([]);
  const [metrics, setMetrics] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [recsRes, metricsRes] = await Promise.all([
          recommendationService.getRecommendations(user.id),
          recommendationService.getPerformanceMetrics(user.id)
        ]);
        setRecommendations(recsRes.data);
        setMetrics(metricsRes.data);
      } catch (error) {
        console.error('Error fetching recommendations:', error);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [user.id]);

  if (loading) return <div className="p-8 text-center">Analyzing your performance...</div>;

  const difficultyColors = {
    'easy': 'bg-green-100 text-green-800',
    'medium': 'bg-yellow-100 text-yellow-800',
    'hard': 'bg-red-100 text-red-800'
  };

  const difficultyIcons = {
    'easy': '⭐',
    'medium': '⭐⭐',
    'hard': '⭐⭐⭐'
  };

  return (
    <div className="min-h-screen bg-[var(--bg-color)] p-8">
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="max-w-6xl mx-auto">
        <h1 className="text-4xl font-bold text-gray-800 mb-2">🤖 AI-Powered Learning Path</h1>
        <p className="text-gray-600 mb-8">Personalized recommendations based on your performance analysis</p>

        {/* Performance Summary */}
        {metrics && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8"
          >
            <div className="bg-white p-6 rounded-lg shadow-lg">
              <p className="text-sm text-gray-600">Overall Accuracy</p>
              <p className="text-3xl font-bold text-blue-600">{Math.round(metrics.accuracy || 0)}%</p>
            </div>
            <div className="bg-white p-6 rounded-lg shadow-lg">
              <p className="text-sm text-gray-600">Consistency</p>
              <p className="text-3xl font-bold text-green-600">{Math.round(metrics.consistency || 0)}%</p>
            </div>
            <div className="bg-white p-6 rounded-lg shadow-lg">
              <p className="text-sm text-gray-600">Speed Score</p>
              <p className="text-3xl font-bold text-purple-600">{Math.round(metrics.speed || 0)}</p>
            </div>
            <div className="bg-white p-6 rounded-lg shadow-lg">
              <p className="text-sm text-gray-600">Mastery Score</p>
              <p className="text-3xl font-bold text-orange-600">{Math.round(metrics.mastery_score || 0)}</p>
            </div>
          </motion.div>
        )}

        {/* Recommendations */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-white rounded-lg shadow-lg p-8 mb-8"
        >
          <h2 className="text-2xl font-bold text-gray-800 mb-6">📚 Recommended Topics</h2>
          
          {recommendations.length > 0 ? (
            <div className="space-y-4">
              {recommendations.map((rec, idx) => (
                <motion.div
                  key={rec.id}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: idx * 0.1 }}
                  whileHover={{ scale: 1.02 }}
                  className="p-6 border-l-4 border-blue-500 bg-gradient-to-r from-blue-50 to-transparent rounded-lg hover:shadow-lg transition-all"
                >
                  <div className="flex justify-between items-start mb-3">
                    <div>
                      <h3 className="text-xl font-bold text-gray-800">{rec.topic_name}</h3>
                      <p className="text-gray-600 text-sm mt-1">{rec.reason}</p>
                    </div>
                    <span className={`px-3 py-1 rounded-full text-sm font-medium ${difficultyColors[rec.difficulty?.toLowerCase()] || 'bg-gray-100'}`}>
                      {difficultyIcons[rec.difficulty?.toLowerCase()] || '⭐'} {rec.difficulty || 'Medium'}
                    </span>
                  </div>
                  
                  <div className="flex gap-3">
                    <Link
                      to={`/quiz/${rec.topic_id}`}
                      className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors font-medium"
                    >
                      Start Quiz
                    </Link>
                    <button className="px-4 py-2 bg-gray-200 text-gray-800 rounded-lg hover:bg-gray-300 transition-colors">
                      View Material
                    </button>
                  </div>
                </motion.div>
              ))}
            </div>
          ) : (
            <p className="text-gray-600 text-center py-8">No recommendations yet. Complete more quizzes to get personalized recommendations!</p>
          )}
        </motion.div>

        {/* Learning Tips */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-gradient-to-r from-green-50 to-blue-50 border-2 border-green-200 rounded-lg p-8"
        >
          <h2 className="text-2xl font-bold text-gray-800 mb-4">💡 Learning Tips</h2>
          <ul className="space-y-3">
            <li className="flex items-start gap-3">
              <span className="text-2xl">✓</span>
              <span className="text-gray-700">Focus on recommended topics to improve weak areas</span>
            </li>
            <li className="flex items-start gap-3">
              <span className="text-2xl">✓</span>
              <span className="text-gray-700">Practice consistently to build muscle memory</span>
            </li>
            <li className="flex items-start gap-3">
              <span className="text-2xl">✓</span>
              <span className="text-gray-700">Review explanations after each quiz</span>
            </li>
            <li className="flex items-start gap-3">
              <span className="text-2xl">✓</span>
              <span className="text-gray-700">Progress from Easy → Medium → Hard difficulty levels</span>
            </li>
          </ul>
        </motion.div>
      </motion.div>
    </div>
  );
};

export default AIRecommendationsPage;
