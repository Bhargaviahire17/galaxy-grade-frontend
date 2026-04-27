import { AuthProvider } from '@/components/providers/auth-provider';
import { SWRProvider } from '@/components/providers/swr-provider';
import { ProtectedRoute } from '@/components/auth/protected-route';
import { DashboardLayout } from '@/components/layout/dashboard-layout';
import { NotificationProvider } from '@/components/notifications/NotificationProvider';

export default function DashboardRootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <AuthProvider>
      <SWRProvider>
        <ProtectedRoute>
          <NotificationProvider>
            <DashboardLayout>{children}</DashboardLayout>
          </NotificationProvider>
        </ProtectedRoute>
      </SWRProvider>
    </AuthProvider>
  );
}
