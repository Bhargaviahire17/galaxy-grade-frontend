'use client';

import { useCallback, useState } from 'react';
import useSWR from 'swr';
import { orgApi, type OrgNode, type CreateOrgNodeData, type UpdateOrgNodeData } from '@/lib/api/org';

export function useOrgTree() {
  const {
    data: orgTree,
    error,
    isLoading,
    mutate,
  } = useSWR<OrgNode | null>(
    'org-tree',
    async () => {
      const response = await orgApi.getOrgTree();
      if (response.error) throw new Error(response.error);
      return response.data ?? null;
    },
    {
      revalidateOnFocus: false,
    }
  );

  const refresh = useCallback(async () => {
    await mutate();
  }, [mutate]);

  return {
    orgTree,
    isLoading,
    error: error?.message ?? null,
    refresh,
  };
}

export function useOrgNode() {
  const [isLoading, setIsLoading] = useState(false);

  const createNode = useCallback(async (data: CreateOrgNodeData) => {
    setIsLoading(true);
    try {
      const response = await orgApi.createNode(data);
      if (response.error) {
        return { success: false, error: response.error };
      }
      return { success: true, node: response.data };
    } finally {
      setIsLoading(false);
    }
  }, []);

  const updateNode = useCallback(async (id: string, data: UpdateOrgNodeData) => {
    setIsLoading(true);
    try {
      const response = await orgApi.updateNode(id, data);
      if (response.error) {
        return { success: false, error: response.error };
      }
      return { success: true, node: response.data };
    } finally {
      setIsLoading(false);
    }
  }, []);

  const deleteNode = useCallback(async (id: string) => {
    setIsLoading(true);
    try {
      const response = await orgApi.deleteNode(id);
      if (response.error) {
        return { success: false, error: response.error };
      }
      return { success: true };
    } finally {
      setIsLoading(false);
    }
  }, []);

  return {
    createNode,
    updateNode,
    deleteNode,
    isLoading,
  };
}
