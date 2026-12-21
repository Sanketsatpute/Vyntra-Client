
import api from '../../../services/api';

import type {
  TaskComment,
  CreateTaskCommentPayload,
} from '../types/task-comment.types';

const getBaseUrl = (
  organizationId: string,
  taskId: string,
) =>
  `/organizations/${organizationId}/tasks/${taskId}/comments`;

export const taskCommentService = {
  // Fetch comments
  async getComments(
    organizationId: string,
    taskId: string,
  ): Promise<TaskComment[]> {
    const { data } = await api.get(
      getBaseUrl(organizationId, taskId),
    );

    return data;
  },

  // Create comment
  async createComment(
    organizationId: string,
    taskId: string,
    payload: CreateTaskCommentPayload,
  ): Promise<TaskComment> {
    const { data } = await api.post(
      getBaseUrl(organizationId, taskId),
      payload,
    );

    return data;
  },

  // Update comment
  async updateComment(
    organizationId: string,
    taskId: string,
    commentId: string,
    payload: CreateTaskCommentPayload,
  ): Promise<TaskComment> {
    const { data } = await api.patch(
      `${getBaseUrl(organizationId, taskId)}/${commentId}`,
      payload,
    );

    return data;
  },

  // Delete comment
  async deleteComment(
    organizationId: string,
    taskId: string,
    commentId: string,
  ): Promise<void> {
    await api.delete(
      `${getBaseUrl(organizationId, taskId)}/${commentId}`,
    );
  },
};
