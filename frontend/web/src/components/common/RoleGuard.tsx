import React from 'react';
import { Navigate, Outlet } from 'react-router-dom';
import type { UserRole } from '@skillbridge/shared';
import { useAuth } from '@/context/AuthContext';

interface RoleGuardProps {
  allowedRoles?: UserRole[];
  children?: React.ReactNode;
}

export const RoleGuard: React.FC<RoleGuardProps> = ({ allowedRoles, children }) => {
  const { isAuthenticated, sessionUser } = useAuth();

  if (!isAuthenticated || !sessionUser) {
    const loginTarget = allowedRoles?.includes('ADMIN') && allowedRoles.length === 1 ? '/admin/login' : '/login';
    return <Navigate to={loginTarget} replace />;
  }

  if (sessionUser.accountStatus === 'SUSPENDED') {
    return <Navigate to="/account-suspended" replace />;
  }

  if (sessionUser.accountStatus === 'PENDING_VERIFICATION') {
    return <Navigate to="/account-verification-pending" replace />;
  }

  if (allowedRoles && !allowedRoles.includes(sessionUser.role)) {
    return <Navigate to="/access-denied" replace />;
  }

  return children ? <>{children}</> : <Outlet />;
};
