
export type NotificationType =
  | 'task_assigned'
  | 'task_reassigned'
  | 'task_updated'
  | 'task_status_changed'
  | 'user_mentioned'
  | 'task_deadline_reminder'
  | 'task_overdue'
  | 'milestone_deadline_reminder'
  | 'milestone_overdue';

export interface NotificationUser {
  _id: string;
  fullName: string;
  email: string;
}

export interface NotificationTask {
  _id: string;
  title: string;
  status: string;
}

export interface NotificationMilestone {
  _id: string;
  name: string;
  status: string;
  projectId?: string;
}

export interface Notification {
  _id: string;
  organizationId: string;
  recipientId: string;
  actorId: NotificationUser | null;
  taskId: NotificationTask | null;
  milestoneId: NotificationMilestone | null;
  type: NotificationType;
  message: string;
  isRead: boolean;
  readAt: string | null;
  createdAt: string;
  commentId?: string | null;
}

export interface UnreadNotificationCount {
  count: number;
}
