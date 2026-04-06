import axios from 'axios';

const API_BASE_URL = import.meta.env.PROD 
  ? '/api' 
  : (import.meta.env.VITE_API_URL || 'http://localhost:5000/api');

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json'
  }
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

export const authService = {
  register: (name, email, password) =>
    api.post('/auth/register', { name, email, password }),
  login: (email, password) =>
    api.post('/auth/login', { email, password }),
  updateProfile: (userId, name) =>
    api.patch('/auth/update-profile', { userId, name }),
  changePassword: (userId, currentPassword, newPassword) =>
    api.post('/auth/change-password', { userId, currentPassword, newPassword })
};

export const domainService = {
  getDomains: () => api.get('/domains'),
  getTopics: (domainId) => api.get(`/domains/${domainId}/topics`)
};

export const quizService = {
  getQuizzes: (topicId, difficulty) => 
    api.get(`/quizzes/topic/${topicId}`, { params: { difficulty } }),
  submitQuiz: (userId, quizId, topicId, selectedAnswer, timeTaken) =>
    api.post('/quizzes/submit', { user_id: userId, quiz_id: quizId, topic_id: topicId, selected_answer: selectedAnswer, time_taken: timeTaken }),
  getResults: (userId) => api.get(`/quizzes/results/user/${userId}`)
};

export const recommendationService = {
  getRecommendations: (userId) => api.get(`/recommendations/user/${userId}`),
  getPerformanceMetrics: (userId) => api.get(`/recommendations/metrics/${userId}`),
  generateRecommendations: (userId) => api.post('/recommendations/generate', { user_id: userId }),
  getNextTopic: (userId) => api.get(`/recommendations/next/${userId}`)
};

export const aiService = {
  // RAG-based explanation
  getExplanation: (domain, difficulty, question, correctAnswer, userAnswer) =>
    api.post('/ai/explain', { domain, difficulty, question, correctAnswer, userAnswer }),
  
  // Get learning materials
  getMaterials: (domain, difficulty) =>
    api.get(`/ai/materials/${domain}/${difficulty}`),
  
  // Get available domains
  getAvailableDomains: () =>
    api.get('/ai/domains'),
  
  // Get difficulties for domain
  getDifficulties: (domain) =>
    api.get(`/ai/difficulties/${domain}`),
  
  // Get recommendation based on quiz score
  getRecommendation: (domain, difficulty, quizScore, totalQuestions) =>
    api.post('/ai/recommend', { domain, difficulty, quizScore, totalQuestions }),
  
  // Get learning path based on performance
  getLearningPath: (domain, difficulty, recentScores) =>
    api.post('/ai/learning-path', { domain, difficulty, recentScores }),
  
  // Get key concepts for a topic
  getKeyConcepts: (domain, difficulty) =>
    api.get(`/ai/concepts/${domain}/${difficulty}`),
  
  // General AI Chat
  chat: (message, history, userId) =>
    api.post('/ai/chat', { message, history, userId })
};

export const notificationService = {
  getNotifications: (userId) => api.get(`/notifications/${userId}`),
  markAsRead: (notificationId) => api.patch(`/notifications/${notificationId}/read`)
};

export default api;
