import api from '../../../services/api';
import type { Notification } from '../types/notification.types';

export const notificationService = {
  async getNotifications(
    organizationId: string,
  ): Promise<Notification[]> {
    const { data } = await api.get(
      `/organizations/${organizationId}/notifications`,
    );

    return data;
  },

  async getUnreadCount(organizationId: string): Promise<number> {
    const { data } = await api.get(
      `/organizations/${organizationId}/notifications/unread-count`,
    );

    return typeof data === 'number' ? data : data.count;
  },

  async markAsRead(
    organizationId: string,
    notificationId: string,
  ) {
    const { data } = await api.patch(
      `/organizations/${organizationId}/notifications/${notificationId}/read`,
    );

    return data;
  },

  async markAllAsRead(organizationId: string) {
    const { data } = await api.patch(
      `/organizations/${organizationId}/notifications/read-all`,
    );

    return data;
  },
};