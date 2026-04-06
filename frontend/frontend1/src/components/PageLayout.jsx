import Sidebar from './Sidebar.jsx';

const PageLayout = ({ children }) => {
  return (
    <div className="flex h-screen bg-[#0F172A]">
      <Sidebar />
      <div className="flex-1 overflow-auto">
        {children}
      </div>
    </div>
  );
};

export default PageLayout;
