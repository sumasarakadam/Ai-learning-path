import { useAuth } from '../hooks/useAuth';
import Sidebar from '../components/Sidebar.jsx';
import DashboardContent from '../components/DashboardContent.jsx';

export const ImprovedDashboard = () => {
  const { user } = useAuth();

  return (
    <div className="flex h-screen bg-[var(--bg-color)]">
      <Sidebar />
      <div className="flex-1 overflow-auto text-[var(--text-primary)]">
        {user && <DashboardContent user={user} />}
      </div>
    </div>
  );
};

export default ImprovedDashboard;
