'use client';

import { useState } from 'react';
import { Sidebar } from './sidebar';
import { Navbar } from './navbar';
import { PageHeaderProvider } from './page-header-context';
import { QuickLaunchModal } from '@/components/modals/QuickLaunchModal';
import { GalaxyBackground } from '@/components/ui/GalaxyBackground';
import { Sheet, SheetContent } from '@/components/ui/sheet';
import { Button } from '@/components/ui/button';
import { Menu } from 'lucide-react';

interface DashboardLayoutProps {
  children: React.ReactNode;
}

export function DashboardLayout({ children }: DashboardLayoutProps) {
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <PageHeaderProvider>
      <div className="flex min-h-screen text-white">
        <GalaxyBackground />
        <QuickLaunchModal />

        {/* Desktop sidebar */}
        <aside className="w-64 fixed left-0 top-0 h-full z-50 border-r border-white/10 bg-[#020617]/90 hidden lg:block">
          <Sidebar className="w-full h-full" />
        </aside>

        {/* Mobile sidebar */}
        <Sheet open={mobileOpen} onOpenChange={setMobileOpen}>
          <SheetContent side="left" className="p-0 w-64 border-r border-white/10 bg-[#020617]/95">
            <Sidebar className="w-full h-full" />
          </SheetContent>
        </Sheet>

        <div className="relative z-10 flex-1 flex flex-col lg:ml-64 min-h-screen">
          {/* Mobile hamburger — injected before navbar content */}
          <div className="lg:hidden absolute top-0 left-0 h-16 flex items-center pl-4 z-50">
            <Button
              variant="ghost"
              size="icon"
              className="text-[#90A1B9] hover:text-white hover:bg-[#1E293B]/60"
              onClick={() => setMobileOpen(true)}
            >
              <Menu className="h-5 w-5" />
            </Button>
          </div>

          <Navbar />

          <main className="flex-1 overflow-y-auto p-4 sm:p-6 lg:p-8 scroll-smooth">
            <div className="max-w-[1600px] mx-auto space-y-6">
              {children}
            </div>
          </main>
        </div>
      </div>
    </PageHeaderProvider>
  );
}

export default DashboardLayout;
