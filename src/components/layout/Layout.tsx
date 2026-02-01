import React, { useState } from 'react';
import { Outlet } from 'react-router-dom';
import { useApp } from '@/context/AppContext';
import Header from './Header';
import Sidebar from './Sidebar';
import Footer from './Footer';
import { ToastContainer } from '@/components/common';

interface LayoutProps {
  children?: React.ReactNode;
  showSidebar?: boolean;
  showFooter?: boolean;
  showSearch?: boolean;
  fullWidth?: boolean;
  className?: string;
}

const Layout: React.FC<LayoutProps> = ({
  children,
  showSidebar = true,
  showFooter = true,
  showSearch = true,
  fullWidth = false,
  className = '',
}) => {
  const { isRtl } = useApp();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  
  return (
    <div className={'min-h-screen flex flex-col bg-secondary-50 ' + (isRtl ? 'rtl' : 'ltr')}>
      {/* Header */}
      <Header
        onMenuClick={() => setSidebarOpen(true)}
        showSearch={showSearch}
      />
      
      {/* Main content area */}
      <div className="flex-1 flex">
        {/* Sidebar */}
        {showSidebar && (
          <Sidebar
            isOpen={sidebarOpen}
            onClose={() => setSidebarOpen(false)}
          />
        )}
        
        {/* Page content */}
        <main className={'flex-1 ' + className}>
          <div className={fullWidth ? '' : 'max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6'}>
            {children || <Outlet />}
          </div>
        </main>
      </div>
      
      {/* Footer */}
      {showFooter && <Footer />}
      
      {/* Toast notifications */}
      <ToastContainer position={isRtl ? 'top-left' : 'top-right'} />
    </div>
  );
};

export default Layout;
