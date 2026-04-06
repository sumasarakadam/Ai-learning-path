import { useState } from 'react';
import { motion } from 'framer-motion';
import { aiService } from '../services/api';

const AIExplanation = ({ domain, difficulty, question, correctAnswer, userAnswer, topicId }) => {
  const [showExplanation, setShowExplanation] = useState(false);
  const [explanation, setExplanation] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const handleGetExplanation = async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await aiService.getExplanation(
        domain,
        difficulty,
        question,
        correctAnswer,
        userAnswer
      );
      setExplanation(response.data);
      setShowExplanation(true);
    } catch (err) {
      setError('Failed to generate explanation');
      console.error('Error:', err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="mt-6">
      <motion.button
        whileHover={{ scale: 1.02 }}
        onClick={handleGetExplanation}
        disabled={loading}
        className="px-6 py-3 bg-purple-600 text-white rounded-lg hover:bg-purple-700 disabled:opacity-50 transition-colors font-bold flex items-center gap-2"
      >
        {loading ? (
          <>
            <span className="animate-spin">⚙️</span>
            Generating AI Explanation...
          </>
        ) : (
          <>
            🤖 AI Explanation (RAG)
          </>
        )}
      </motion.button>

      {error && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="mt-4 p-4 bg-red-100 border border-red-400 text-red-800 rounded-lg"
        >
          {error}
        </motion.div>
      )}

      {showExplanation && explanation && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mt-4 p-6 bg-gradient-to-r from-purple-50 to-blue-50 border-2 border-purple-300 rounded-lg"
        >
          <div className="flex justify-between items-center mb-4">
            <h3 className="text-xl font-bold text-purple-800">🤖 AI Tutor Explanation (RAG-Based)</h3>
            <motion.button
              whileHover={{ scale: 1.1 }}
              onClick={() => setShowExplanation(false)}
              className="text-gray-500 hover:text-gray-700 text-2xl"
            >
              ✕
            </motion.button>
          </div>

          <div className="space-y-4">
            {/* Main Explanation */}
            <div className="bg-white p-4 rounded-lg border-l-4 border-purple-500">
              <p className="text-gray-800 whitespace-pre-line leading-relaxed font-medium">
                {explanation.explanation}
              </p>
            </div>

            {/* Key Concepts */}
            {explanation.keyConcepts && explanation.keyConcepts.length > 0 && (
              <div className="bg-white p-4 rounded-lg border-l-4 border-blue-500">
                <h4 className="font-bold text-blue-800 mb-3">📌 Key Concepts:</h4>
                <ul className="space-y-2">
                  {explanation.keyConcepts.map((concept, idx) => (
                    <li key={idx} className="flex items-start gap-2 text-gray-700">
                      <span className="text-blue-600 font-bold">{idx + 1}.</span>
                      <span>{concept}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {/* Relevance Scores */}
            {explanation.retrievedMaterials && (
              <div className="bg-white p-4 rounded-lg border-l-4 border-green-500">
                <h4 className="font-bold text-green-800 mb-3">📊 RAG Relevance Scores:</h4>
                <div className="space-y-2">
                  <div className="flex justify-between items-center">
                    <span className="text-gray-700">Overall Relevance:</span>
                    <div className="flex items-center gap-2">
                      <div className="w-32 bg-gray-200 rounded-full h-2">
                        <div
                          className="bg-green-500 h-2 rounded-full"
                          style={{ width: `${explanation.retrievedMaterials.relevanceScore}%` }}
                        />
                      </div>
                      <span className="font-bold text-green-600">{explanation.retrievedMaterials.relevanceScore}%</span>
                    </div>
                  </div>
                  <div className="flex justify-between items-center text-sm">
                    <span className="text-gray-600">Explanation Match:</span>
                    <span className="text-gray-700">{explanation.retrievedMaterials.explanationScore}%</span>
                  </div>
                  <div className="flex justify-between items-center text-sm">
                    <span className="text-gray-600">Examples Match:</span>
                    <span className="text-gray-700">{explanation.retrievedMaterials.examplesScore}%</span>
                  </div>
                </div>
              </div>
            )}

            {/* Status Badge */}
            <div className="flex justify-center">
              {explanation.isCorrect ? (
                <span className="px-4 py-2 bg-green-100 text-green-800 rounded-full font-bold">
                  ✓ Correct Answer
                </span>
              ) : (
                <span className="px-4 py-2 bg-red-100 text-red-800 rounded-full font-bold">
                  ✗ Incorrect - Review the explanation above
                </span>
              )}
            </div>
          </div>

          <motion.button
            whileHover={{ scale: 1.02 }}
            onClick={() => setShowExplanation(false)}
            className="mt-4 w-full px-4 py-2 bg-gray-300 text-gray-800 rounded-lg hover:bg-gray-400 transition-colors font-bold"
          >
            Close
          </motion.button>
        </motion.div>
      )}
    </div>
  );
};

export default AIExplanation;
