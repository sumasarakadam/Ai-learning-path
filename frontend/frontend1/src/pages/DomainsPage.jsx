import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { domainService } from '../services/api';
import { Link } from 'react-router-dom';

export const DomainsPage = () => {
  const [domains, setDomains] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchDomains = async () => {
      try {
        const response = await domainService.getDomains();
        setDomains(response.data);
      } catch (error) {
        console.error('Error fetching domains:', error);
      } finally {
        setLoading(false);
      }
    };
    fetchDomains();
  }, []);

  if (loading) {
    return <div className="flex items-center justify-center h-screen">Loading domains...</div>;
  }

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

  const domainIcons = {
    'Python': '🐍',
    'Java': '☕',
    'DevOps': '⚙️',
    'Data Structures': '📊',
    'Machine Learning': '🤖'
  };

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        className="max-w-6xl mx-auto"
      >
        <h1 className="text-4xl font-bold text-gray-800 mb-2">
          📚 Learning Domains
        </h1>
        <p className="text-gray-600 mb-8">
          Choose a domain to explore topics and take quizzes
        </p>

        <motion.div
          variants={container}
          initial="hidden"
          animate="show"
          className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6"
        >
          {domains.map((domain) => (
            <motion.div
              key={domain.id}
              variants={item}
              whileHover={{ scale: 1.05 }}
              className="card bg-gradient-to-br from-blue-50 to-purple-50 border-2 border-blue-200 hover:shadow-lg transition-shadow cursor-pointer"
            >
              <div className="text-5xl mb-4">
                {domainIcons[domain.name] || '📖'}
              </div>
              <h3 className="text-2xl font-bold text-gray-800 mb-2">
                {domain.name}
              </h3>
              <p className="text-gray-600 mb-6">
                {domain.description || 'Master this domain with our comprehensive learning path'}
              </p>
              <Link
                to={`/domain/${domain.id}`}
                className="inline-block btn-primary"
              >
                Explore Topics →
              </Link>
            </motion.div>
          ))}
        </motion.div>
      </motion.div>
    </div>
  );
};
