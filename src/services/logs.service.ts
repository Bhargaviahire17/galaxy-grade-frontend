import api from '@/lib/api/axios';
import type { ApiResponse } from '@/lib/types';

export interface SystemLog {
  id: string;
  action: string;
  entity: string;
  entityId?: string;
  message: string;
  userId?: string;
  userEmail?: string;
  role?: string;
  metadata?: Record<string, any>;
  createdAt: string;
}

export interface LogsResponse {
  data: SystemLog[];
  total: number;
  page: number;
  limit: number;
}

export interface LogsQuery {
  page?: number;
  limit?: number;
  search?: string;
  action?: string;
  entity?: string;
}

export const logsApi = {
  async getLogs(query: LogsQuery = {}): Promise<ApiResponse<LogsResponse>> {
    try {
      const response = await api.get('/super-admin/logs', { params: query });
      const raw = response.data?.data ?? response.data;
      return { data: raw, error: null };
    } catch (error: any) {
      return { data: null, error: error.response?.data?.message || error.message || 'Failed to fetch logs' };
    }
  },

  async clearLogs(): Promise<ApiResponse<{ deleted: number }>> {
    try {
      const response = await api.delete('/super-admin/logs');
      const raw = response.data?.data ?? response.data;
      return { data: raw, error: null };
    } catch (error: any) {
      return { data: null, error: error.response?.data?.message || error.message || 'Failed to clear logs' };
    }
  },
};

export default logsApi;
