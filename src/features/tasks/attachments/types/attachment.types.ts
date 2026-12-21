export interface AttachmentUploader {
  _id: string;
  fullName: string;
  email: string;
}

export interface TaskAttachment {
  _id: string;
  organizationId: string;
  taskId: string;
  uploadedBy: AttachmentUploader | string;
  originalName: string;
  storageKey: string;
  mimeType: string;
  size: number;
  createdAt: string;
  updatedAt: string;
}

export interface UploadAttachmentPayload {
  file: File;
}