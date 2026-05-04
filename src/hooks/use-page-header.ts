'use client';

import { useEffect, type ReactNode } from 'react';
import { usePageHeaderContext } from '@/components/layout/page-header-context';

interface PageHeaderOptions {
  title: string;
  description?: string;
  badge?: ReactNode;
  actions?: ReactNode;
}

export function usePageHeader(options: PageHeaderOptions) {
  const { setHeader, clearHeader } = usePageHeaderContext();

  useEffect(() => {
    setHeader(options);
    return () => clearHeader();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [options.title, options.description, options.badge, options.actions]);
}
