import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { orgApi, type OrgNode, type CreateOrgNodeData, type UpdateOrgNodeData } from '@/lib/api/org';
import { usersApi } from '@/lib/api/users';
import type { UserRole, User } from '@/lib/types';

// User with children for org tree structure
export interface OrgUser extends Omit<User, 'managerId'> {
  children: OrgUser[];
  managerId: string | null;
}

interface OrgState {
  // State
  orgTree: OrgUser[] | null;
  selectedNode: OrgUser | null;
  isLoading: boolean;
  error: string | null;
  lastFetched: number | null;
  expandedNodes: Set<string>;
  selectedNodeId: string | null;

  // Actions
  fetchOrgTree: (force?: boolean) => Promise<void>;
  refreshOrgTree: () => Promise<void>;
  clearError: () => void;
  toggleNode: (nodeId: string) => void;
  expandNode: (nodeId: string) => void;
  collapseNode: (nodeId: string) => void;
  expandAll: () => void;
  collapseAll: () => void;
  selectNode: (nodeId: string | null) => void;
  createNode: (data: CreateOrgNodeData) => Promise<{ success: boolean; error?: string }>;
  updateNode: (id: string, data: UpdateOrgNodeData) => Promise<{ success: boolean; error?: string }>;
  deleteNode: (id: string) => Promise<{ success: boolean; error?: string }>;
  
  // Role-based helpers
  canModifyOrg: (role: UserRole) => boolean;
  canViewFullOrg: (role: UserRole) => boolean;
}

// Cache duration: 5 minutes
const CACHE_DURATION = 5 * 60 * 1000;

export const useOrgStore = create<OrgState>()(
  persist(
    (set, get): OrgState => ({
      // Initial state
      orgTree: null,
      selectedNode: null,
      isLoading: false,
      error: null,
      lastFetched: null,
      expandedNodes: new Set(),
      selectedNodeId: null,

      // Fetch org tree with caching
      fetchOrgTree: async (force = false) => {
        const { lastFetched, orgTree } = get();
        const now = Date.now();

        // Return cached data if valid and not forced
        if (!force && orgTree && lastFetched && (now - lastFetched) < CACHE_DURATION) {
          return;
        }

        set({ isLoading: true, error: null });

        try {
          const response = await usersApi.getOrgTree();
          
          if (response.error) {
            set({ isLoading: false, error: response.error });
            return;
          }

          const treeData = response.data as OrgUser[] | null;
          
          // Auto-expand first 2 levels
          const expandedNodes = new Set<string>();
          const collectNodeIds = (nodes: OrgUser[], depth = 0) => {
            nodes.forEach(node => {
              if (depth < 2) {
                expandedNodes.add(node.id);
              }
              if (node.children?.length) {
                collectNodeIds(node.children, depth + 1);
              }
            });
          };

          if (treeData?.length) {
            collectNodeIds(treeData);
          }

          set({
            orgTree: treeData || null,
            isLoading: false,
            error: null,
            lastFetched: now,
            expandedNodes,
          });
        } catch (error) {
          const message = error instanceof Error ? error.message : 'Failed to fetch organization data';
          set({ isLoading: false, error: message });
        }
      },

      // Force refresh
      refreshOrgTree: async () => {
        await get().fetchOrgTree(true);
      },

      // Clear error
      clearError: () => set({ error: null }),

      // Toggle node expansion
      toggleNode: (nodeId: string) => {
        const { expandedNodes } = get();
        const newExpanded = new Set(expandedNodes);
        if (newExpanded.has(nodeId)) {
          newExpanded.delete(nodeId);
        } else {
          newExpanded.add(nodeId);
        }
        set({ expandedNodes: newExpanded });
      },

      // Expand specific node
      expandNode: (nodeId: string) => {
        const { expandedNodes } = get();
        const newExpanded = new Set(expandedNodes);
        newExpanded.add(nodeId);
        set({ expandedNodes: newExpanded });
      },

      // Collapse specific node
      collapseNode: (nodeId: string) => {
        const { expandedNodes } = get();
        const newExpanded = new Set(expandedNodes);
        newExpanded.delete(nodeId);
        set({ expandedNodes: newExpanded });
      },

      // Expand all nodes
      expandAll: () => {
        const { orgTree } = get();
        if (!orgTree) return;

        const allIds = new Set<string>();
        const collectIds = (nodes: OrgUser[]) => {
          nodes.forEach(node => {
            allIds.add(node.id);
            if (node.children?.length) {
              collectIds(node.children);
            }
          });
        };
        collectIds(orgTree);
        set({ expandedNodes: allIds });
      },

      // Collapse all nodes
      collapseAll: () => {
        set({ expandedNodes: new Set() });
      },

      // Select node
      selectNode: (nodeId: string | null) => {
        const { orgTree } = get();
        let selectedNode: OrgUser | null = null;
        
        if (nodeId && orgTree) {
          const findNode = (nodes: OrgUser[]): OrgUser | null => {
            for (const node of nodes) {
              if (node.id === nodeId) return node;
              if (node.children?.length) {
                const found = findNode(node.children);
                if (found) return found;
              }
            }
            return null;
          };
          selectedNode = findNode(orgTree);
        }
        
        set({ selectedNodeId: nodeId, selectedNode });
      },

      // Create node
      createNode: async (data: CreateOrgNodeData) => {
        try {
          const response = await orgApi.createNode(data);
          if (response.error) {
            return { success: false, error: response.error };
          }
          await get().refreshOrgTree();
          return { success: true };
        } catch (error) {
          const message = error instanceof Error ? error.message : 'Failed to create node';
          return { success: false, error: message };
        }
      },

      // Update node
      updateNode: async (id: string, data: UpdateOrgNodeData) => {
        try {
          const response = await orgApi.updateNode(id, data);
          if (response.error) {
            return { success: false, error: response.error };
          }
          await get().refreshOrgTree();
          return { success: true };
        } catch (error) {
          const message = error instanceof Error ? error.message : 'Failed to update node';
          return { success: false, error: message };
        }
      },

      // Delete node
      deleteNode: async (id: string) => {
        try {
          const response = await orgApi.deleteNode(id);
          if (response.error) {
            return { success: false, error: response.error };
          }
          await get().refreshOrgTree();
          return { success: true };
        } catch (error) {
          const message = error instanceof Error ? error.message : 'Failed to delete node';
          return { success: false, error: message };
        }
      },

      // Role-based permissions
      // Only SUPER_ADMIN can create/modify org structure
      canModifyOrg: (role: UserRole) => {
        return role === 'SUPER_ADMIN';
      },

      canViewFullOrg: (role: UserRole) => {
        return role === 'ADMIN' || role === 'HEAD' || role === 'LEAD';
      },
    }),
    {
      name: 'org-storage',
      partialize: (state) => ({
        expandedNodes: Array.from(state.expandedNodes),
        selectedNodeId: state.selectedNodeId,
      }),
      onRehydrateStorage: () => (state) => {
        if (state) {
          // Convert array back to Set
          state.expandedNodes = new Set(state.expandedNodes as unknown as string[]);
        }
      },
    }
  )
);
