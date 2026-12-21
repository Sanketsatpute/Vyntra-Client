import { useQuery } from '@tanstack/react-query';
import { notificationService } from '../services/notificationService';

export function useNotifications(organizationId: string | null) {
 return useQuery({
    queryKey: ['notifications', organizationId],
    queryFn: () =>
      notificationService.getNotifications(organizationId!),
    enabled: Boolean(organizationId),
  });
}