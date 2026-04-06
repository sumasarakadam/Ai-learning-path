import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { domainService } from '../services/api';

export const DomainPage = () => {
  const { domainId } = useParams();
  const [topics, setTopics] = useState([]);
  const [domainName, setDomainName] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchTopics = async () => {
      try {
        const domainsRes = await domainService.getDomains();
        const domain = domainsRes.data.find(d => d.id === parseInt(domainId));
        setDomainName(domain?.name || '');

        const topicsRes = await domainService.getTopics(domainId);
        setTopics(topicsRes.data);
      } catch (error) {
        console.error('Error fetching topics:', error);
      } finally {
        setLoading(false);
      }
    };
    fetchTopics();
  }, [domainId]);

  if (loading) {
    return <div className="flex items-center justify-center h-screen">Loading topics...</div>;
  }

  const difficultyColors = {
    'easy': 'bg-green-100 text-green-800',
    'medium': 'bg-yellow-100 text-yellow-800',
    'hard': 'bg-red-100 text-red-800'
  };

  const container = {
    hidden: { opacity: 0 },
    show: {
      opacity: 1,
      transition: {
        staggerChildren: 0.1
      }
    }
  };

  const item = {
    hidden: { opacity: 0, y: 20 },
    show: { opacity: 1, y: 0 }
  };

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        className="max-w-4xl mx-auto"
      >
        <Link to="/domains" className="text-blue-600 hover:underline mb-6 inline-block">
          ← Back to Domains
        </Link>

        <h1 className="text-4xl font-bold text-gray-800 mb-8">
          {domainName} Topics
        </h1>

        {topics.length === 0 ? (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="card text-center py-12"
          >
            <p className="text-xl text-gray-600">No topics available yet</p>
          </motion.div>
        ) : (
          <motion.div
            variants={container}
            initial="hidden"
            animate="show"
            className="space-y-4"
          >
            {topics.map((topic) => (
              <motion.div
                key={topic.id}
                variants={item}
                whileHover={{ scale: 1.02 }}
                className="card border-l-4 border-blue-600 hover:shadow-lg transition-shadow"
              >
                <div className="flex justify-between items-start mb-4">
                  <div>
                    <h3 className="text-2xl font-bold text-gray-800 mb-2">
                      {topic.name}
                    </h3>
                    <p className="text-gray-600">
                      {topic.description || 'Master this topic with our comprehensive quizzes'}
                    </p>
                  </div>
                  <span className={`px-3 py-1 rounded-full text-sm font-medium ${difficultyColors[topic.difficulty?.toLowerCase()] || 'bg-gray-100 text-gray-800'}`}>
                    {topic.difficulty || 'Medium'}
                  </span>
                </div>

                <div className="flex gap-3">
                  <Link
                    to={`/quiz/${topic.id}`}
                    className="btn-primary"
                  >
                    Take Quiz
                  </Link>
                  <button className="px-4 py-2 bg-gray-200 text-gray-800 rounded-lg hover:bg-gray-300 transition-colors">
                    View Materials
                  </button>
                </div>
              </motion.div>
            ))}
          </motion.div>
        )}
      </motion.div>
    </div>
  );
};
