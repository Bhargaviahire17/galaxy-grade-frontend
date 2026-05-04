'use client';

import { useEffect, type ReactNode } from 'react';
import { usePageHeaderContext } from '@/components/layout/page-header-context';

interface DashboardHeaderProps {
  pageTitle: string;
  description?: string;
  badge?: ReactNode;
  actions?: ReactNode;
  /** Legacy props — accepted but unused */
  userRole?: string;
  userRoleType?: string;
}

export function DashboardHeader({ pageTitle, description, badge, actions }: DashboardHeaderProps) {
  const { setHeader, clearHeader } = usePageHeaderContext();

  useEffect(() => {
    setHeader({ title: pageTitle, description, badge, actions });
    return () => clearHeader();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pageTitle, description, badge, actions]);

  return null;
}
