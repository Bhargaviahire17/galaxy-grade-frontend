import api from './axios';
import type { ApiResponse } from './types';

export type OrgNodeType = 'company' | 'division' | 'department' | 'team';

export interface OrgNode {
  id: string;
  name: string;
  type: OrgNodeType;
  parentId: string | null;
  tenantId?: string;
  createdAt?: string;
  children: OrgNode[];
  userCount?: number;
  users: {
    id: string;
    name: string;
    email: string;
    role: string;
    avatar_url?: string;
  }[];
  parent?: {
    id: string;
    name: string;
    type: OrgNodeType;
  } | null;
}

export interface CreateOrgNodeData {
  name: string;
  type: OrgNodeType;
  parentId: string | null;
}

export interface UpdateOrgNodeData {
  name?: string;
  type?: OrgNodeType;
  parentId?: string | null;
}

// Helper to unwrap backend response structure
const unwrapResponse = <T>(response: any): T => {
  return response?.data ?? response;
};

export const orgApi = {
  /**
   * Get organization hierarchy tree
   * GET /org/tree - Returns array of root org units
   */
  async getOrgTree(): Promise<ApiResponse<OrgNode[]>> {
    try {
      const response = await api.get('/org/tree');
      const data = unwrapResponse<OrgNode[]>(response.data);
      // Handle both array and single object responses
      const treeData = Array.isArray(data) ? data : data ? [data] : [];
      return { data: treeData, error: null };
    } catch (error: any) {
      const message = error.response?.data?.data?.message || error.response?.data?.message || error.message;
      return { data: null, error: message };
    }
  },

  /**
   * Create a new org node
   * POST /org
   */
  async createNode(data: CreateOrgNodeData): Promise<ApiResponse<OrgNode>> {
    try {
      const response = await api.post('/org', data);
      return { data: unwrapResponse<OrgNode>(response.data), error: null };
    } catch (error: any) {
      const message = error.response?.data?.data?.message || error.response?.data?.message || error.message;
      return { data: null, error: message };
    }
  },

  /**
   * Update an org node
   * PUT /org/:id
   */
  async updateNode(id: string, data: UpdateOrgNodeData): Promise<ApiResponse<OrgNode>> {
    try {
      const response = await api.put(`/org/${id}`, data);
      return { data: unwrapResponse<OrgNode>(response.data), error: null };
    } catch (error: any) {
      const message = error.response?.data?.data?.message || error.response?.data?.message || error.message;
      return { data: null, error: message };
    }
  },

  /**
   * Delete an org node
   * DELETE /org/:id
   */
  async deleteNode(id: string): Promise<ApiResponse<void>> {
    try {
      const response = await api.delete(`/org/${id}`);
      return { data: unwrapResponse<void>(response.data), error: null };
    } catch (error: any) {
      const message = error.response?.data?.data?.message || error.response?.data?.message || error.message;
      return { data: null, error: message };
    }
  },
};

export default orgApi;
