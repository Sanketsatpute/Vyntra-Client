import { useState } from 'react';
import { Bell, CheckCheck, Clock, Loader2 } from 'lucide-react';
import { useQueryClient } from '@tanstack/react-query';

import { useNotifications } from '../hooks/useNotifications';
import { useUnreadNotificationCount } from '../hooks/useUnreadNotificationCount';
import { notificationService } from '../services/notificationService';
import type { Notification } from '../types/notification.types';
import { useAuth } from '../../auth/context/UseAuth';
import { useNavigate } from 'react-router';

function formatTime(date: string) {
  const notificationDate = new Date(date);
  const now = new Date();
  const diff = Math.floor(
    (now.getTime() - notificationDate.getTime()) / 1000,
  );

  if (diff < 60) return 'Just now';
  if (diff < 3600) return `${Math.floor(diff / 60)}m ago`;
  if (diff < 86400) return `${Math.floor(diff / 3600)}h ago`;

  return notificationDate.toLocaleDateString();
}

function NotificationBell() {
  const { organizationId } = useAuth();
  const queryClient = useQueryClient();
  const [isOpen, setIsOpen] = useState(false);
  const navigate = useNavigate();

  const {
    data: notifications = [],
    isLoading,
    isError,
  } = useNotifications(organizationId);

  const { data: unreadCount = 0 } = useUnreadNotificationCount(organizationId);

  const invalidateNotifications = () => {
    queryClient.invalidateQueries({
      queryKey: ['notifications', organizationId],
    });

    queryClient.invalidateQueries({
      queryKey: ['unread-notification-count', organizationId],
    });
  };

  const handleMarkAsRead = async (notification: Notification) => {
    if (notification.isRead || !organizationId) return;

    await notificationService.markAsRead(
      organizationId,
      notification._id,
    );

    invalidateNotifications();
  };

  const handleMarkAllAsRead = async () => {
    if (!organizationId || unreadCount === 0) return;

    await notificationService.markAllAsRead(organizationId);
    invalidateNotifications();
  };


    const handleNotificationClick = async (
    notification: Notification,
    ) => {
    await handleMarkAsRead(notification);
    setIsOpen(false);

    // Existing comment mention navigation
    if (
        notification.type === 'user_mentioned' &&
        notification.taskId?._id &&
        notification.commentId
    ) {
        const params = new URLSearchParams({
        taskId: notification.taskId._id,
        commentId: notification.commentId,
        tab: 'comments',
        });

        navigate(`/app/tasks?${params.toString()}`);
        return;
    }

    // Task deadline and overdue notifications
    if (
        (notification.type === 'task_deadline_reminder' ||
        notification.type === 'task_overdue') &&
        notification.taskId?._id
    ) {
        navigate(
        `/app/tasks?taskId=${notification.taskId._id}`,
        );
        return;
    }

    // Milestone deadline and overdue notifications
    if (
        (notification.type === 'milestone_deadline_reminder' ||
        notification.type === 'milestone_overdue') &&
        notification.milestoneId?.projectId
    ) {
        navigate(
        `/app/projects/${notification.milestoneId.projectId}`,
        );
    }
    };


  return (
    <div className="relative">
      <button
        type="button"
        onClick={() => setIsOpen((previous) => !previous)}
        className="relative rounded-xl p-2.5 text-slate-500 transition hover:bg-slate-100 hover:text-slate-900"
        aria-label="Notifications"
      >
        <Bell size={20} />

        {unreadCount > 0 && (
          <span className="absolute -right-0.5 -top-0.5 flex h-5 min-w-5 items-center justify-center rounded-full bg-rose-500 px-1 text-[10px] font-bold text-white">
            {unreadCount > 99 ? '99+' : unreadCount}
          </span>
        )}
      </button>

      {isOpen && (
        <>
          <button
            type="button"
            aria-label="Close notifications"
            className="fixed inset-0 z-40 cursor-default"
            onClick={() => setIsOpen(false)}
          />

          <div className="absolute right-0 z-50 mt-3 w-[min(360px,calc(100vw-2rem))] overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xl">
            <div className="flex items-center justify-between border-b border-slate-100 px-4 py-4">
              <div>
                <h3 className="font-bold text-slate-900">
                  Notifications
                </h3>
                <p className="mt-0.5 text-xs text-slate-500">
                  {unreadCount} unread notifications
                </p>
              </div>

              <button
                type="button"
                disabled={unreadCount === 0}
                onClick={handleMarkAllAsRead}
                className="flex items-center gap-1.5 text-xs font-semibold text-indigo-600 transition hover:text-indigo-800 disabled:cursor-not-allowed disabled:opacity-40"
              >
                <CheckCheck size={15} />
                Mark all read
              </button>
            </div>

            <div className="max-h-[420px] overflow-y-auto">
              {isLoading ? (
                <div className="flex justify-center py-12">
                  <Loader2
                    size={22}
                    className="animate-spin text-indigo-600"
                  />
                </div>
              ) : isError ? (
                <p className="px-4 py-10 text-center text-sm text-rose-500">
                  Could not load notifications.
                </p>
              ) : notifications.length === 0 ? (
                <div className="px-4 py-12 text-center">
                  <Bell
                    size={28}
                    className="mx-auto text-slate-300"
                  />
                  <p className="mt-3 text-sm font-medium text-slate-700">
                    You're all caught up!
                  </p>
                  <p className="mt-1 text-xs text-slate-400">
                    No notifications yet.
                  </p>
                </div>
              ) : (
                notifications.map((notification) => (
                  <NotificationItem
                    key={notification._id}
                    notification={notification}
                    onClick={() =>
                      handleNotificationClick(notification)
                    }
                  />
                ))
              )}
            </div>
          </div>
        </>
      )}
    </div>
  );
}

interface NotificationItemProps {
  notification: Notification;
  onClick: () => void;
}

function NotificationItem({
  notification,
  onClick,
}: NotificationItemProps) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`flex w-full gap-3 border-b border-slate-100 px-4 py-4 text-left transition hover:bg-slate-50 ${
        notification.isRead ? 'bg-white' : 'bg-indigo-50/50'
      }`}
    >
      <div className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-indigo-100 text-indigo-600">
        <Bell size={16} />
      </div>

      <div className="min-w-0 flex-1">
        <p className="text-sm leading-5 text-slate-700">
          {notification.message}
        </p>

        <div className="mt-2 flex items-center gap-1.5 text-xs text-slate-400">
          <Clock size={12} />
          {formatTime(notification.createdAt)}
        </div>
      </div>

      {!notification.isRead && (
        <span className="mt-2 h-2 w-2 shrink-0 rounded-full bg-indigo-600" />
      )}
    </button>
  );
}

export default NotificationBell;