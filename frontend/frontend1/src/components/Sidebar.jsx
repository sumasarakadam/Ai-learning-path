import { motion } from 'framer-motion';
import { useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import { NotificationBell } from './NotificationBell';

const Sidebar = () => {
  const { logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const menuItems = [
    { id: 'dashboard', label: 'Dashboard', icon: '📊', path: '/dashboard' },
    { id: 'domains', label: 'Domains', icon: '📚', path: '/domains' },
    { id: 'assignments', label: 'Assignments', icon: '🎤', path: '/assignments' },
    { id: 'recommendations', label: 'Recommendations', icon: '🎯', path: '/recommendations' },
    { id: 'profile', label: 'Profile', icon: '👤', path: '/profile' }
  ];

  const isActive = (path) => location.pathname === path;

  return (
    <motion.div
      initial={{ x: -250 }}
      animate={{ x: 0 }}
      className="w-68 bg-violet-600 text-white p-8 shadow-2xl flex flex-col relative z-20"
    >
      <div className="flex justify-between items-center mb-12">
        <h1 className="text-2xl font-black italic tracking-tighter leading-none">
          🎓 LEARNING<br/>
          <span className="text-violet-200">OPTIMIZER</span>
        </h1>
      </div>
      
      <nav className="space-y-3 mb-12 flex-1">
        {menuItems.map((item) => {
          const active = isActive(item.path);
          return (
            <motion.button
              key={item.id}
              whileHover={{ x: 5 }}
              onClick={() => navigate(item.path)}
              className={`w-full text-left px-6 py-4 rounded-2xl transition-all flex items-center gap-4 ${
                active
                  ? 'bg-white text-violet-700 shadow-xl shadow-black/10 font-black scale-105'
                  : 'hover:bg-white/10 text-violet-100 font-bold'
              }`}
            >
              <span className={`text-xl ${active ? 'opacity-100' : 'opacity-70'}`}>{item.icon}</span>
              <span className="uppercase tracking-widest text-[11px]">{item.label}</span>
            </motion.button>
          );
        })}
      </nav>

      <motion.button
        whileHover={{ scale: 1.02 }}
        whileTap={{ scale: 0.98 }}
        onClick={logout}
        className="w-full px-6 py-5 bg-[#FF4D4D] hover:bg-[#FF3333] text-white rounded-2xl font-black transition-all flex items-center justify-center gap-3 shadow-lg shadow-black/20 uppercase tracking-[0.2em] text-[10px]"
      >
        🚪 Logout
      </motion.button>
    </motion.div>
  );
};

export default Sidebar;
