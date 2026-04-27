import api from './axios';
import type { ApiResponse } from './types';
import type { Notification } from '@/lib/types';

// Helper to unwrap backend response structure
const unwrapResponse = <T>(response: any): T => {
  return response?.data ?? response;
};

export const notificationsApi = {
  /**
   * Get notifications for current user
   * GET /notifications
   */
  async getNotifications(unreadOnly = false): Promise<ApiResponse<Notification[]>> {
    try {
      const params = unreadOnly ? '?unread=true' : '';
      const response = await api.get(`/notifications${params}`);
      return { data: unwrapResponse<Notification[]>(response.data), error: null };
    } catch (error: any) {
      const message = error.response?.data?.message || error.message;
      return { data: null, error: message };
    }
  },

  /**
   * Get my unread notification count
   * GET /notifications/my-unread-count
   */
  async getUnreadCount(): Promise<ApiResponse<{ count: number }>> {
    try {
      const response = await api.get('/notifications/my-unread-count');
      // Backend returns plain number, wrap it in { count } format
      const count = typeof response.data === 'number' ? response.data : unwrapResponse<{ count: number }>(response.data)?.count ?? 0;
      return { data: { count }, error: null };
    } catch (error: any) {
      const message = error.response?.data?.message || error.message;
      console.error('[notificationsApi.getUnreadCount] Error:', message);
      return { data: null, error: message };
    }
  },

  /**
   * Mark notification as read
   * PATCH /notifications/:id/read
   */
  async markAsRead(id: string): Promise<ApiResponse<Notification>> {
    try {
      const response = await api.patch(`/notifications/${id}/read`);
      return { data: unwrapResponse<Notification>(response.data), error: null };
    } catch (error: any) {
      const message = error.response?.data?.message || error.message;
      return { data: null, error: message };
    }
  },

  /**
   * Mark all notifications as read
   * PATCH /notifications/read-all
   */
  async markAllAsRead(): Promise<ApiResponse<void>> {
    try {
      const response = await api.patch('/notifications/read-all');
      return { data: unwrapResponse<void>(response.data), error: null };
    } catch (error: any) {
      const message = error.response?.data?.message || error.message;
      return { data: null, error: message };
    }
  },

  /**
   * Delete notification
   * DELETE /notifications/:id
   */
  async deleteNotification(id: string): Promise<ApiResponse<void>> {
    try {
      const response = await api.delete(`/notifications/${id}`);
      return { data: unwrapResponse<void>(response.data), error: null };
    } catch (error: any) {
      const message = error.response?.data?.message || error.message;
      return { data: null, error: message };
    }
  },
};

export default notificationsApi;
