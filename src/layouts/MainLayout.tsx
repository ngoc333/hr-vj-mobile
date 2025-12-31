import { Outlet } from 'react-router-dom';
import { useEffect, useRef, useState } from 'react';
import Navbar from '@/components/Navbar';
// @ts-ignore
import { useAuth } from '@/contexts/AuthContext';
// @ts-ignore
import { PageHeaderProvider, usePageHeader } from '@/contexts/PageHeaderContext';
// @ts-ignore
import { NavbarBackProvider } from '@/contexts/NavbarBackContext';

// PageHeader Component
const PageHeader = ({ onHeightChange }: { onHeightChange: (height: number) => void }) => {
  const { headerConfig } = usePageHeader();
  const navbarHeight = 56;
  const headerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!headerConfig) {
      onHeightChange(0);
      return;
    }

    let resizeObserver: ResizeObserver | null = null;
    let timeoutId: ReturnType<typeof setTimeout> | null = null;

    const updateHeight = () => {
      if (headerRef.current) {
        const height = headerRef.current.offsetHeight;
        onHeightChange(height);
      } else {
        onHeightChange(0);
      }
    };

    // Wait for next frame to ensure DOM is rendered
    timeoutId = setTimeout(() => {
      if (!headerRef.current) {
        onHeightChange(0);
        return;
      }

      // Initial measurement
      updateHeight();

      // Use ResizeObserver for dynamic height changes
      resizeObserver = new ResizeObserver(() => {
        updateHeight();
      });

      if (headerRef.current) {
        resizeObserver.observe(headerRef.current);
      }

      // Also listen to window resize for mobile/desktop transitions
      window.addEventListener('resize', updateHeight);
    }, 0);

    return () => {
      if (timeoutId) {
        clearTimeout(timeoutId);
      }
      if (resizeObserver) {
        resizeObserver.disconnect();
      }
      window.removeEventListener('resize', updateHeight);
    };
  }, [headerConfig, onHeightChange]);

  if (!headerConfig) return null;

  return (
    <div 
      ref={headerRef}
      style={{ 
        position: 'fixed',
        top: `${navbarHeight}px`,
        left: 0,
        right: 0,
        width: '100%',
        zIndex: 40,
        boxShadow: '0 2px 4px rgba(0,0,0,0.1)'
      }}
      className="bg-white dark:bg-gray-900"
    >
      <div className="container mx-auto px-4 py-4">
        <div className="max-w-4xl mx-auto">
          {/* Title with Right Action */}
          <div className="flex items-center justify-between mb-4">
            <h1 className="text-2xl sm:text-3xl font-bold text-gray-800 dark:text-gray-100 flex-1 text-center">
              {headerConfig.title}
            </h1>
            {headerConfig.rightAction && (
              <div className="flex-shrink-0 ml-4">
                {headerConfig.rightAction}
              </div>
            )}
          </div>

          {/* Custom Selector/Filter Area */}
          {headerConfig.children && (
            <div className="bg-white dark:bg-black border-2 rounded-lg p-4 sm:p-6 shadow-lg dark:shadow-gray-900/50" style={{ borderColor: '#0f005f' }}>
              {headerConfig.children}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

// Main Layout Content
const MainLayoutContent = () => {
  // @ts-ignore
  const { isAuthenticated, user } = useAuth();
  const { headerConfig } = usePageHeader();
  const navbarHeight = 56;
  const [headerHeight, setHeaderHeight] = useState(0);
  
  // Reset header height when headerConfig changes
  useEffect(() => {
    if (!headerConfig) {
      setHeaderHeight(0);
    }
  }, [headerConfig]);
  
  // Kiểm tra authentication và redirect nếu không có token/user
  useEffect(() => {
    const accessToken = localStorage.getItem('accessToken');
    const refreshToken = localStorage.getItem('refreshToken');
    const versionKey = localStorage.getItem('versionKey');
    
    // Nếu không có token, refreshToken, versionKey, hoặc user, redirect về login
    if (!accessToken || !refreshToken || !versionKey || !isAuthenticated || !user) {
      console.log('Not authenticated, redirecting to login');
      if (window.location.pathname !== '/login') {
        window.location.href = '/login';
      }
      return;
    }
  }, [isAuthenticated, user]);

  // Kiểm tra lại trước khi render để tránh flash content
  const accessToken = localStorage.getItem('accessToken');
  const refreshToken = localStorage.getItem('refreshToken');
  const versionKey = localStorage.getItem('versionKey');
  
  if (!accessToken || !refreshToken || !versionKey || !isAuthenticated || !user) {
    // Return null hoặc loading state trong khi redirect
    return null;
  }

  // Calculate top offset based on whether header exists and its actual height
  const topOffset = headerConfig ? navbarHeight + headerHeight : navbarHeight;

  return (
    <div className="min-h-screen w-full bg-white dark:bg-gray-900 transition-colors duration-200">
      {/* Fixed Navbar */}
      <Navbar />

      {/* Fixed Page Header */}
      <PageHeader onHeightChange={setHeaderHeight} />

      {/* Content - natural body scroll with padding for fixed header */}
      <div 
        className="w-full max-w-7xl mx-auto" 
        style={{ 
          paddingTop: `${topOffset}px`,
          // Add padding bottom to ensure content can scroll fully to bottom
          paddingBottom: `calc(3rem + env(safe-area-inset-bottom, 0px))`,
          minHeight: `calc(100vh - ${topOffset}px)`
        }}
      >
        <Outlet />
      </div>
    </div>
  );
};

export default function MainLayout() {
  return (
    <PageHeaderProvider>
      <NavbarBackProvider>
        <MainLayoutContent />
      </NavbarBackProvider>
    </PageHeaderProvider>
  );
}

