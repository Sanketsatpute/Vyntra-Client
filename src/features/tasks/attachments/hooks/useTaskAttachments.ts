
import {
  useQuery,
  useMutation,
  useQueryClient,
} from '@tanstack/react-query';

import { attachmentService } from '../services/attachmentService';

import type {
  UploadAttachmentPayload,
} from '../types/attachment.types';

export const attachmentQueryKey = (
  organizationId: string,
  taskId: string,
) => ['task-attachments', organizationId, taskId];

export function useTaskAttachments(
  organizationId: string,
  taskId: string,
) {
  const queryClient = useQueryClient();

  const query = useQuery({
    queryKey: attachmentQueryKey(organizationId, taskId),
    queryFn: () =>
      attachmentService.getAttachments(organizationId, taskId),
    enabled: Boolean(organizationId && taskId),
  });

  const uploadMutation = useMutation({
    mutationFn: ({
      payload,
      onProgress,
    }: {
      payload: UploadAttachmentPayload;
      onProgress?: (progress: number) => void;
    }) =>
      attachmentService.uploadAttachment(
        organizationId,
        taskId,
        payload,
        onProgress,
      ),
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: attachmentQueryKey(organizationId, taskId),
      });
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (attachmentId: string) =>
      attachmentService.deleteAttachment(
        organizationId,
        taskId,
        attachmentId,
      ),
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: attachmentQueryKey(organizationId, taskId),
      });
    },
  });

  return {
    ...query,
    attachments: query.data ?? [],
    uploadAttachment: uploadMutation.mutateAsync,
    isUploading: uploadMutation.isPending,
    deleteAttachment: deleteMutation.mutateAsync,
    isDeleting: deleteMutation.isPending,
  };
}
