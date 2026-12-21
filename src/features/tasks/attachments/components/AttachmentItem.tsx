
import {
  File,
  FileImage,
  FileText,
  FileSpreadsheet,
  Download,
  Trash2,
  Loader2,
  Eye,
} from 'lucide-react';

import type { TaskAttachment } from '../types/attachment.types';

interface AttachmentItemProps {
  attachment: TaskAttachment;
  onDownload: (attachment: TaskAttachment) => void;
  onDelete: (attachment: TaskAttachment) => void;
  onPreview: (attachment: TaskAttachment) => void;
  isDeleting?: boolean;
  isDownloading?: boolean;
}

function formatFileSize(bytes: number) {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) {
    return `${(bytes / 1024).toFixed(1)} KB`;
  }
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

function getFileIcon(mimeType: string) {
  if (mimeType.startsWith('image/')) return FileImage;

  if (mimeType.includes('pdf') || mimeType.includes('word')) {
    return FileText;
  }

  if (
    mimeType.includes('spreadsheet') ||
    mimeType.includes('excel')
  ) {
    return FileSpreadsheet;
  }

  return File;
}

function AttachmentItem({
  attachment,
  onDownload,
  onDelete,
  onPreview,
  isDeleting = false,
  isDownloading = false,
}: AttachmentItemProps) {
  const FileIcon = getFileIcon(attachment.mimeType);

  const canPreview =
    attachment.mimeType.startsWith('image/') ||
    attachment.mimeType === 'application/pdf';

  const uploader =
    typeof attachment.uploadedBy === 'string'
      ? 'Unknown user'
      : attachment.uploadedBy.fullName;

  return (
    <div className="flex items-center gap-3 rounded-xl border border-slate-200 bg-white p-3 transition hover:border-indigo-200 hover:bg-slate-50/70">
      <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600">
        <FileIcon size={21} />
      </div>

      <div className="min-w-0 flex-1">
        <p
          className="truncate text-sm font-semibold text-slate-800"
          title={attachment.originalName}
        >
          {attachment.originalName}
        </p>

        <p className="mt-1 text-xs text-slate-400">
          {formatFileSize(attachment.size)} · {uploader} ·{' '}
          {new Date(attachment.createdAt).toLocaleDateString()}
        </p>
      </div>

      <div className="flex shrink-0 items-center gap-1">
        {canPreview && (
          <button
            type="button"
            onClick={() => onPreview(attachment)}
            className="rounded-lg p-2 text-slate-400 transition hover:bg-indigo-50 hover:text-indigo-600"
            aria-label="Preview attachment"
            title="Preview"
          >
            <Eye size={17} />
          </button>
        )}

        <button
          type="button"
          onClick={() => onDownload(attachment)}
          disabled={isDownloading}
          className="rounded-lg p-2 text-slate-400 transition hover:bg-indigo-50 hover:text-indigo-600 disabled:opacity-50"
          aria-label="Download attachment"
        >
          {isDownloading ? (
            <Loader2 size={17} className="animate-spin" />
          ) : (
            <Download size={17} />
          )}
        </button>

        <button
          type="button"
          onClick={() => onDelete(attachment)}
          disabled={isDeleting}
          className="rounded-lg p-2 text-slate-400 transition hover:bg-rose-50 hover:text-rose-600 disabled:opacity-50"
          aria-label="Delete attachment"
        >
          {isDeleting ? (
            <Loader2 size={17} className="animate-spin" />
          ) : (
            <Trash2 size={17} />
          )}
        </button>
      </div>
    </div>
  );
}

export default AttachmentItem;
