'use client';

import { createContext, useContext, useState, useCallback, type ReactNode } from 'react';

interface PageHeaderState {
  title: string;
  description?: string;
  badge?: ReactNode;
  actions?: ReactNode;
}

interface PageHeaderContextValue extends PageHeaderState {
  setHeader: (state: PageHeaderState) => void;
  clearHeader: () => void;
}

const PageHeaderContext = createContext<PageHeaderContextValue | null>(null);

export function PageHeaderProvider({ children }: { children: ReactNode }) {
  const [header, setHeaderState] = useState<PageHeaderState>({ title: '' });

  const setHeader = useCallback((state: PageHeaderState) => setHeaderState(state), []);
  const clearHeader = useCallback(() => setHeaderState({ title: '' }), []);

  return (
    <PageHeaderContext.Provider value={{ ...header, setHeader, clearHeader }}>
      {children}
    </PageHeaderContext.Provider>
  );
}

export function usePageHeaderContext() {
  const ctx = useContext(PageHeaderContext);
  if (!ctx) throw new Error('usePageHeaderContext must be used within PageHeaderProvider');
  return ctx;
}
