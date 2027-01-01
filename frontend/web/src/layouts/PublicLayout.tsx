import React from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import { Navbar } from '@/components/common/Navbar';
import { Footer } from '@/components/common/Footer';

interface PublicLayoutProps {
  children?: React.ReactNode;
}

export const PublicLayout: React.FC<PublicLayoutProps> = ({ children }) => {
  const location = useLocation();
  return (
    <div className="flex flex-col min-h-screen bg-surface-bg dark:bg-dark-bg text-surface-text dark:text-dark-text transition-colors">
      <Navbar />
      <main key={location.pathname} className="flex-1 flex flex-col animate-pageEnter">
        {children || <Outlet />}
      </main>
      <Footer />
    </div>
  );
};
