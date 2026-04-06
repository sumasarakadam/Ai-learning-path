import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './hooks/useAuth';
import { ProtectedRoute } from './components/ProtectedRoute.jsx';
import { ErrorBoundary } from './components/ErrorBoundary.jsx';
import { Header } from './components/Header.jsx';
import { LoginPage } from './pages/LoginPage.jsx';
import { RegisterPage } from './pages/RegisterPage.jsx';
import ImprovedDashboard from './pages/ImprovedDashboard.jsx';
import ImprovedDomainsPage from './pages/ImprovedDomainsPage.jsx';
import TopicsPage from './pages/TopicsPage.jsx';
import ImprovedQuizPage from './pages/ImprovedQuizPage.jsx';
import LearningMaterialPage from './pages/LearningMaterialPage.jsx';
import { RecommendationsPage } from './pages/RecommendationsPage.jsx';
import { ProfilePage } from './pages/ProfilePage.jsx';
import AssignmentsPage from './pages/AssignmentsPage.jsx';
import AssignmentSession from './pages/AssignmentSession.jsx';

function App() {
  return (
    <ErrorBoundary>
      <Router>
        <AuthProvider>
          <Routes>
            <Route path="/login" element={<LoginPage />} />
            <Route path="/register" element={<RegisterPage />} />
            <Route
              path="/dashboard"
              element={
                <ProtectedRoute>
                  <ImprovedDashboard />
                </ProtectedRoute>
              }
            />
            <Route
              path="/domains"
              element={
                <ProtectedRoute>
                  <ImprovedDomainsPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/topics/:domainId"
              element={
                <ProtectedRoute>
                  <TopicsPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/quiz/:topicId"
              element={
                <ProtectedRoute>
                  <ImprovedQuizPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/material/:topicId"
              element={
                <ProtectedRoute>
                  <LearningMaterialPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/recommendations"
              element={
                <ProtectedRoute>
                  <RecommendationsPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/profile"
              element={
                <ProtectedRoute>
                  <ProfilePage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/assignments"
              element={
                <ProtectedRoute>
                  <AssignmentsPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/assignments/session"
              element={
                <ProtectedRoute>
                  <AssignmentSession />
                </ProtectedRoute>
              }
            />
            <Route path="/" element={<Navigate to="/dashboard" replace />} />
          </Routes>
        </AuthProvider>
      </Router>
    </ErrorBoundary>
  );
}

export default App;
