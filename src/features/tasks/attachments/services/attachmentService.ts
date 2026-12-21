import api from '../../../../services/api';
import type {
  TaskAttachment,
  UploadAttachmentPayload,
} from '../types/attachment.types';

export const attachmentService = {
  async getAttachments(
    organizationId: string,
    taskId: string,
  ): Promise<TaskAttachment[]> {
    const response = await api.get(
      `/organizations/${organizationId}/tasks/${taskId}/attachments`,
    );

    return response.data;
  },

  async uploadAttachment(
    organizationId: string,
    taskId: string,
    payload: UploadAttachmentPayload,
    onProgress?: (progress: number) => void,
  ): Promise<TaskAttachment> {
    const formData = new FormData();
    formData.append('file', payload.file);

    const response = await api.post(
      `/organizations/${organizationId}/tasks/${taskId}/attachments`,
      formData,
      {
        onUploadProgress: (event) => {
          if (event.total) {
            const progress = Math.round(
              (event.loaded * 100) / event.total,
            );

            onProgress?.(progress);
          }
        },
      },
    );

    return response.data;
  },

  async downloadAttachment(
    organizationId: string,
    taskId: string,
    attachmentId: string,
  ): Promise<Blob> {
    const response = await api.get(
      `/organizations/${organizationId}/tasks/${taskId}/attachments/${attachmentId}/download`,
      {
        responseType: 'blob',
      },
    );

    return response.data;
  },

  async deleteAttachment(
    organizationId: string,
    taskId: string,
    attachmentId: string,
  ): Promise<void> {
    await api.delete(
      `/organizations/${organizationId}/tasks/${taskId}/attachments/${attachmentId}`,
    );
  },
};