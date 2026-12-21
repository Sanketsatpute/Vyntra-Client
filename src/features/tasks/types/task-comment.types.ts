export interface TaskCommentAuthor {
  _id: string;
  fullName: string;
  email: string;
}

export interface TaskComment {
  _id: string;
  organizationId: string;
  taskId: string;
  authorId: TaskCommentAuthor | string;
  content: string;
  mentionedUserIds: string[];
  createdAt: string;
  updatedAt: string;
}

export interface CreateTaskCommentPayload {
  content: string;
  mentionedUserIds?: string[];
}