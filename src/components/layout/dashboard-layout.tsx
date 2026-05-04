'use client';

import { Sidebar } from './sidebar';
import { Navbar } from './navbar';
import { PageHeaderProvider } from './page-header-context';
import { QuickLaunchModal } from '@/components/modals/QuickLaunchModal';
import { GalaxyBackground } from '@/components/ui/GalaxyBackground';

interface DashboardLayoutProps {
  children: React.ReactNode;
}

export function DashboardLayout({ children }: DashboardLayoutProps) {
  return (
    <PageHeaderProvider>
      <div className="flex min-h-screen bg-[#020617] text-white">
        <GalaxyBackground />
        <QuickLaunchModal />

        <aside className="w-64 fixed left-0 top-0 h-full z-50 border-r border-white/10 bg-[#020617] hidden lg:block">
          <Sidebar className="w-full h-full" />
        </aside>

        <div className="relative z-10 flex-1 flex flex-col lg:ml-64 min-h-screen">
          <Navbar />

          <main className="flex-1 overflow-y-auto p-6 scroll-smooth">
            <div className="max-w-7xl mx-auto space-y-6">
              {children}
            </div>
          </main>
        </div>
      </div>
    </PageHeaderProvider>
  );
}

export default DashboardLayout;
