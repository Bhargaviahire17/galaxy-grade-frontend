'use client';

import { ReactNode } from 'react';
import { SWRConfig } from 'swr';

export function SWRProvider({ children }: { children: ReactNode }) {
  return (
    <SWRConfig
      value={{
        revalidateOnFocus: false,
        revalidateOnReconnect: false,
        refreshInterval: 0,
        dedupingInterval: 30000,
        shouldRetryOnError: false,
        keepPreviousData: true,
        onError: (error: any) => {
          if (error?.response?.status === 429) {
            console.warn('[SWR] Rate limited (429)');
          }
        },
      }}
    >
      {children}
    </SWRConfig>
  );
}

export default SWRProvider;
