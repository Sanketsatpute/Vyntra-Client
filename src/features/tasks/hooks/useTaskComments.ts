
import {
  useMutation,
  useQuery,
  useQueryClient,
} from '@tanstack/react-query';

import { taskCommentService } from '../services/taskCommentService';

import type {
  CreateTaskCommentPayload,
} from '../types/task-comment.types';

export function useTaskComments(
  organizationId: string,
  taskId: string,
) {
  const queryClient = useQueryClient();

  const queryKey = [
    'task-comments',
    organizationId,
    taskId,
  ];

  // Fetch comments
  const commentsQuery = useQuery({
    queryKey,
    queryFn: () =>
      taskCommentService.getComments(
        organizationId,
        taskId,
      ),
    enabled: Boolean(organizationId && taskId),
  });

  // Create comment
  const createMutation = useMutation({
    mutationFn: (payload: CreateTaskCommentPayload) =>
      taskCommentService.createComment(
        organizationId,
        taskId,
        payload,
      ),

    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey });
    },
  });

  // Update comment
  const updateMutation = useMutation({
    mutationFn: ({
      commentId,
      payload,
    }: {
      commentId: string;
      payload: CreateTaskCommentPayload;
    }) =>
      taskCommentService.updateComment(
        organizationId,
        taskId,
        commentId,
        payload,
      ),

    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey });
    },
  });

  // Delete comment
  const deleteMutation = useMutation({
    mutationFn: (commentId: string) =>
      taskCommentService.deleteComment(
        organizationId,
        taskId,
        commentId,
      ),

    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey });
    },
  });

  return {
    comments: commentsQuery.data ?? [],
    isLoading: commentsQuery.isLoading,
    isError: commentsQuery.isError,

    createComment: createMutation.mutateAsync,
    isCreating: createMutation.isPending,

    updateComment: updateMutation.mutateAsync,
    isUpdating: updateMutation.isPending,

    deleteComment: deleteMutation.mutateAsync,
    isDeleting: deleteMutation.isPending,
  };
}
