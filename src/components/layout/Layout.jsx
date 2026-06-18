import Sidebar from './Sidebar';
import Header from './Header';
import './../../App.css';

const Layout = ({ 
  children, 
  userType = 'admin', 
  currentPage = 'dashboard', 
  title = 'لوحة التحكم',
  userName = 'المستخدم',
  showSearch = true 
}) => {
  return (
    <div className="flex h-screen bg-gray-50">
      {/* Sidebar */}
      <Sidebar userType={userType} currentPage={currentPage} />
      
      {/* Main Content */}
      <div className="flex-1 flex flex-col overflow-hidden">
        {/* Header */}
        <Header title={title} userName={userName} showSearch={showSearch} />
        
        {/* Page Content */}
        <main className="flex-1 overflow-y-auto p-6">
          {children}
        </main>
      </div>
    </div>
  );
};

export default Layout;

