import { motion } from 'framer-motion';

const LoadingSpinner = () => {
  return (
    <div className="flex items-center justify-center h-screen bg-[#0F172A]">
      <div className="relative">
        <motion.div
          animate={{ rotate: 360 }}
          transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}
          className="w-20 h-20 border-4 border-violet-600/20 border-t-violet-600 rounded-full shadow-[0_0_30px_rgba(139,92,246,0.1)]"
        />
        <div className="absolute inset-0 flex items-center justify-center">
          <div className="w-10 h-10 bg-violet-600/10 rounded-full blur-xl animate-pulse" />
        </div>
      </div>
    </div>
  );
};

export default LoadingSpinner;
