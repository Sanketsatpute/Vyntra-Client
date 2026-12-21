import { useQuery } from '@tanstack/react-query';
import { notificationService } from '../services/notificationService';

export function useUnreadNotificationCount(
  organizationId: string | null,
) {
  return useQuery({
    queryKey: ['unread-notification-count', organizationId],
    queryFn: () =>
      notificationService.getUnreadCount(organizationId!),
    enabled: Boolean(organizationId),
  });
}