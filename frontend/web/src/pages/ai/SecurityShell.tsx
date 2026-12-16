import React from 'react';
import { DashboardLayout } from '@/layouts/DashboardLayout';
import { AdminLayout } from '@/layouts/AdminLayout';
import { Navbar } from '@/components/common/Navbar';
import { Footer } from '@/components/common/Footer';
import { useApp } from '@/context/AppContext';

export const SecurityShell: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { isAuthenticated, currentUser } = useApp();

  if (isAuthenticated && currentUser.role === 'ADMIN') {
    return <AdminLayout>{children}</AdminLayout>;
  }

  if (isAuthenticated) {
    return (
      <DashboardLayout role={currentUser.role === 'CLIENT' ? 'client' : 'freelancer'}>
        {children}
      </DashboardLayout>
    );
  }

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 dark:bg-slate-950">
      <Navbar />
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-10">
        {children}
      </main>
      <Footer />
    </div>
  );
};
