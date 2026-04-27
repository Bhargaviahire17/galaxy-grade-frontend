'use client';

import { ProtectedRoute } from './protected-route';

interface SuperAdminRouteProps {
  children: React.ReactNode;
}

export function SuperAdminRoute({ children }: SuperAdminRouteProps) {
  return (
    <ProtectedRoute allowedRoles={['SUPER_ADMIN']} redirectTo="/dashboard">
      {children}
    </ProtectedRoute>
  );
}

export default SuperAdminRoute;
