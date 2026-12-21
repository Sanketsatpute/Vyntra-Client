
import { useEffect } from 'react';
import { useQueryClient } from '@tanstack/react-query';

import { notificationSocket } from '../services/notificationSocket';
import { useAuth } from '../../auth/context/UseAuth';

interface NotificationSocketProviderProps {
  children: React.ReactNode;
}

export default function NotificationSocketProvider({
  children,
}: NotificationSocketProviderProps) {
  const { user, organizationId, loading } = useAuth();
  const queryClient = useQueryClient();

  useEffect(() => {
    if (loading || !user || !organizationId) {
      notificationSocket.disconnect();
      return;
    }

    const handleConnect = () => {
      console.log('Notification socket connected:', notificationSocket.id);

      notificationSocket.emit('organization:join', organizationId, (response: {
        success: boolean;
        message?: string;
      }) => {
        if (!response?.success) {
          console.error('Organization room join failed:', response?.message);
        }
      });
    };

    const handleNewNotification = () => {
      console.log('New notification received');

      queryClient.invalidateQueries({
        queryKey: ['notifications', organizationId],
      });

      queryClient.invalidateQueries({
        queryKey: ['unread-notification-count', organizationId],
      });
    };

    const handleNewActivity = () => {
        console.log('New workspace activity received');

        queryClient.invalidateQueries({
            queryKey: ['organization-activities', organizationId],
        });

        queryClient.invalidateQueries({
            queryKey: ['tasks', organizationId],
        });

        queryClient.invalidateQueries({
            queryKey: ['projects', organizationId],
        });
    };

    const handleNewComment = (event: {
        action: 'created' | 'updated' | 'deleted';
        taskId: string;
        commentId: string;
    }) => {
        console.log('Real-time task comment received:', event);

        queryClient.invalidateQueries({
            queryKey: ['task-comments', organizationId, event.taskId],
        });
    };

    notificationSocket.on('connect', handleConnect);
    notificationSocket.on('notification:new', handleNewNotification);
    notificationSocket.on('activity:new', handleNewActivity);
    notificationSocket.on('comment:updated', handleNewComment);

    notificationSocket.connect();

    return () => {
      notificationSocket.off('connect', handleConnect);
      notificationSocket.off('notification:new', handleNewNotification);
      notificationSocket.off('activity:new', handleNewActivity);
      notificationSocket.off('comment:updated', handleNewComment);
      notificationSocket.disconnect();
    };
  }, [user, organizationId, loading, queryClient]);

  return <>{children}</>;
}
