
import { useEffect, useRef, useState } from 'react';
import {
  Paperclip,
  Upload,
  FileUp,
  Loader2,
  X,
  Download,
  ChevronLeft,
    ChevronRight,
    ZoomIn,
    ZoomOut,
    Maximize,
    Minimize,
} from 'lucide-react';

import { useTaskAttachments } from '../hooks/useTaskAttachments';
import AttachmentItem from './AttachmentItem';
import type { TaskAttachment } from '../types/attachment.types';
import { attachmentService } from '../services/attachmentService';

interface TaskAttachmentsProps {
  organizationId: string;
  taskId: string;
}

interface AttachmentPreview {
  attachment: TaskAttachment;
  url: string;
}

const MAX_FILE_SIZE = 10 * 1024 * 1024;


function TaskAttachments({
  organizationId,
  taskId,
}: TaskAttachmentsProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [isDragging, setIsDragging] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [uploadingFileName, setUploadingFileName] = useState('');
  const [errorMessage, setErrorMessage] = useState('');
  const [downloadingId, setDownloadingId] = useState<string | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  const [preview, setPreview] = useState<AttachmentPreview | null | any>(null);
  const [previewLoading, setPreviewLoading] = useState(false);
  const [zoom, setZoom] = useState(1);
  const [isFullscreen, setIsFullscreen] = useState(false);

  const {
    attachments,
    isLoading,
    isUploading,
    isDeleting,
    uploadAttachment,
    deleteAttachment,
  } = useTaskAttachments(organizationId, taskId);

  const imageAttachments = attachments.filter((attachment) => attachment.mimeType.startsWith('image/'),);

    const currentImageIndex = preview
        ? imageAttachments.findIndex(
            (attachment) => attachment._id === preview.attachment._id,
            )
        : -1;

  // Clean up temporary preview URLs.

    useEffect(() => {
        if (!preview) return;

        function handleKeyDown(event: KeyboardEvent) {
            if (event.key === 'Escape') {
            closePreview();
            return;
            }

            if (!preview.attachment.mimeType.startsWith('image/')) {
            return;
            }

            if (event.key === 'ArrowLeft') {
            event.preventDefault();
            void navigateImage(-1);
            }

            if (event.key === 'ArrowRight') {
            event.preventDefault();
            void navigateImage(1);
            }

            if (event.key === '+' || event.key === '=') {
            event.preventDefault();
            updateZoom('in');
            }

            if (event.key === '-') {
            event.preventDefault();
            updateZoom('out');
            }

            if (event.key === '0') {
            event.preventDefault();
            setZoom(1);
            }
        }

        window.addEventListener('keydown', handleKeyDown);

        return () => {
            window.removeEventListener('keydown', handleKeyDown);
        };
    }, [preview]);


  function updateZoom(direction: 'in' | 'out') {
    setZoom((current) => {
        const next = current + (direction === 'in' ? 0.25 : -0.25);
        return Math.min(3, Math.max(1, next));
    });
    }

  async function handleFileUpload(file?: File) {
    if (!file || isUploading) return;

    setErrorMessage('');

    if (file.size > MAX_FILE_SIZE) {
      setErrorMessage('File size cannot exceed 10 MB.');
      return;
    }

    setUploadingFileName(file.name);
    setUploadProgress(0);

    try {
      await uploadAttachment({
        payload: { file },
        onProgress: setUploadProgress,
      });
    } catch {
      setErrorMessage(`Could not upload ${file.name}. Please try again.`);
    } finally {
      setUploadingFileName('');
      setUploadProgress(0);

      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    }
  }

  async function handleDownload(attachment: TaskAttachment) {
    try {
      setDownloadingId(attachment._id);

      const blob = await attachmentService.downloadAttachment(
        organizationId,
        taskId,
        attachment._id,
      );

      const url = window.URL.createObjectURL(blob);
      const link = document.createElement('a');

      link.href = url;
      link.download = attachment.originalName;
      document.body.appendChild(link);
      link.click();
      link.remove();

      window.setTimeout(() => window.URL.revokeObjectURL(url), 1000);
    } catch {
      setErrorMessage('Could not download attachment.');
    } finally {
      setDownloadingId(null);
    }
  }

    async function handlePreview(attachment: TaskAttachment) {
        try {
            setErrorMessage('');
            setPreviewLoading(true);
            setZoom(1);

            const blob = await attachmentService.downloadAttachment(
            organizationId,
            taskId,
            attachment._id,
            );

            const url = window.URL.createObjectURL(blob);

            setPreview({
            attachment,
            url,
            });
        } catch {
            setErrorMessage('Could not load attachment preview.');
        } finally {
            setPreviewLoading(false);
        }
    }
    function closePreview() {
        setPreview(null);
        setZoom(1);
        setIsFullscreen(false);
    }

    function toggleFullscreen() {
        setIsFullscreen((current) => !current);
    }

    async function navigateImage(direction: -1 | 1) {
        if (currentImageIndex === -1) return;

        const nextIndex =
            (currentImageIndex + direction + imageAttachments.length) %
            imageAttachments.length;

        setZoom(1);
        await handlePreview(imageAttachments[nextIndex]);
    }

  async function handleDelete(attachment: TaskAttachment) {
    if (!window.confirm(`Delete "${attachment.originalName}"?`)) {
      return;
    }

    try {
      setDeletingId(attachment._id);
      await deleteAttachment(attachment._id);

      if (preview?.attachment._id === attachment._id) {
        closePreview();
      }
    } catch {
      setErrorMessage('Could not delete attachment.');
    } finally {
      setDeletingId(null);
    }
  }

  function handleDrop(event: React.DragEvent<HTMLDivElement>) {
    event.preventDefault();
    setIsDragging(false);

    const file = event.dataTransfer.files?.[0];
    void handleFileUpload(file);
  }

  return (
    <section className="relative flex min-h-0 flex-1 flex-col overflow-hidden">
      {/* Header */}
      <div className="flex shrink-0 items-center justify-between border-b border-slate-100 px-6 py-4">
        <div className="flex items-center gap-2">
          <Paperclip size={17} className="text-indigo-600" />
          <h4 className="text-sm font-bold text-slate-900">
            Attachments
          </h4>
          <span className="rounded-full bg-slate-100 px-2 py-0.5 text-xs font-semibold text-slate-500">
            {attachments.length}
          </span>
        </div>

        <button
          type="button"
          onClick={() => fileInputRef.current?.click()}
          disabled={isUploading}
          className="inline-flex items-center gap-2 rounded-lg bg-indigo-600 px-3 py-2 text-xs font-semibold text-white transition hover:bg-indigo-700 disabled:opacity-50"
        >
          <Upload size={14} />
          Upload file
        </button>
      </div>

      {/* Content */}
      <div className="min-h-0 flex-1 overflow-y-auto p-6">
        <input
          ref={fileInputRef}
          type="file"
          className="hidden"
          onChange={(event) =>
            void handleFileUpload(event.target.files?.[0])
          }
        />

        {/* Drop zone */}
        <div
          onDragOver={(event) => {
            event.preventDefault();
            setIsDragging(true);
          }}
          onDragLeave={() => setIsDragging(false)}
          onDrop={handleDrop}
          className={`flex flex-col items-center justify-center rounded-2xl border-2 border-dashed px-5 py-8 text-center transition ${
            isDragging
              ? 'border-indigo-500 bg-indigo-50'
              : 'border-slate-200 bg-slate-50/70 hover:border-indigo-300'
          }`}
        >
          <div className="rounded-full bg-indigo-100 p-3 text-indigo-600">
            <FileUp size={23} />
          </div>

          <p className="mt-3 text-sm font-semibold text-slate-700">
            Drag and drop files here
          </p>

          <p className="mt-1 text-xs text-slate-400">
            or click Upload file to browse
          </p>

          <p className="mt-3 text-[11px] text-slate-400">
            Maximum file size: 10 MB
          </p>
        </div>

        {/* Upload progress */}
        {isUploading && (
          <div className="mt-5 rounded-xl border border-indigo-100 bg-indigo-50/50 p-4">
            <div className="flex items-center justify-between gap-3">
              <div className="flex min-w-0 items-center gap-2">
                <Loader2
                  size={16}
                  className="shrink-0 animate-spin text-indigo-600"
                />
                <p className="truncate text-xs font-semibold text-slate-700">
                  {uploadingFileName}
                </p>
              </div>

              <span className="shrink-0 text-xs font-semibold text-indigo-600">
                {uploadProgress}%
              </span>
            </div>

            <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-indigo-100">
              <div
                className="h-full rounded-full bg-indigo-600 transition-all duration-300"
                style={{ width: `${uploadProgress}%` }}
              />
            </div>
          </div>
        )}

        {/* Preview loading */}
        {previewLoading && (
          <div className="mt-4 flex items-center gap-2 text-xs text-indigo-600">
            <Loader2 size={15} className="animate-spin" />
            Loading preview...
          </div>
        )}

        {/* Error */}
        {errorMessage && (
          <p className="mt-4 rounded-lg bg-rose-50 p-3 text-xs text-rose-700">
            {errorMessage}
          </p>
        )}

        {/* Attachment list */}
        <div className="mt-6">
          <h5 className="mb-3 text-xs font-bold uppercase tracking-wide text-slate-500">
            Uploaded files
          </h5>

          {isLoading ? (
            <div className="flex justify-center py-10">
              <Loader2
                size={22}
                className="animate-spin text-indigo-600"
              />
            </div>
          ) : attachments.length === 0 ? (
            <div className="py-8 text-center">
              <Paperclip
                size={25}
                className="mx-auto text-slate-300"
              />
              <p className="mt-2 text-sm font-medium text-slate-600">
                No attachments yet
              </p>
              <p className="mt-1 text-xs text-slate-400">
                Files uploaded to this task will appear here.
              </p>
            </div>
          ) : (
            <div className="space-y-3">
              {attachments.map((attachment) => (
                <AttachmentItem
                  key={attachment._id}
                  attachment={attachment}
                  onDownload={handleDownload}
                  onDelete={handleDelete}
                  onPreview={handlePreview}
                  isDeleting={
                    isDeleting && deletingId === attachment._id
                  }
                  isDownloading={downloadingId === attachment._id}
                />
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Preview modal */}
      {preview && (
        <div
          className={`absolute inset-0 z-50 flex items-center justify-center bg-slate-950/90 backdrop-blur-sm transition-all ${ isFullscreen ? 'p-0' : 'p-4' }`}
          onClick={closePreview}
        >
          <div
            className={`flex flex-col overflow-hidden bg-white shadow-2xl transition-all ${
            isFullscreen
                ? 'h-full w-full rounded-none'
                : 'h-full max-h-[650px] w-full max-w-4xl rounded-2xl'
            }`}
            onClick={(event) => event.stopPropagation()}
          >
            {/* Modal header */}
            <div className="flex shrink-0 items-center justify-between gap-3 border-b border-slate-100 px-5 py-4">
              <div className="min-w-0">
                <h3
                  className="truncate text-sm font-bold text-slate-900"
                  title={preview.attachment.originalName}
                >
                  {preview.attachment.originalName}
                </h3>
                <p className="mt-1 text-xs text-slate-400">
                  Attachment preview
                </p>
              </div>

              <div className="flex shrink-0 items-center gap-2">
                {preview.attachment.mimeType.startsWith('image/') &&
                    imageAttachments.length > 1 && (
                        <>
                        <button
                            type="button"
                            onClick={() => void navigateImage(-1)}
                            disabled={previewLoading}
                            className="rounded-lg p-2 text-slate-500 transition hover:bg-indigo-50 hover:text-indigo-600 disabled:opacity-40"
                            title="Previous image"
                        >
                            <ChevronLeft size={19} />
                        </button>

                        <span className="min-w-12 text-center text-xs font-semibold text-slate-500">
                            {currentImageIndex + 1} / {imageAttachments.length}
                        </span>

                        <button
                            type="button"
                            onClick={() => void navigateImage(1)}
                            disabled={previewLoading}
                            className="rounded-lg p-2 text-slate-500 transition hover:bg-indigo-50 hover:text-indigo-600 disabled:opacity-40"
                            title="Next image"
                        >
                            <ChevronRight size={19} />
                        </button>
                        </>
                    )}

                    {preview.attachment.mimeType.startsWith('image/') && (
                        <div className="flex items-center gap-1 border-r border-slate-200 pr-2 mr-1">
                            <button
                            type="button"
                            onClick={() => updateZoom('out')}
                            disabled={zoom <= 1}
                            className="rounded-lg p-2 text-slate-500 hover:bg-indigo-50 hover:text-indigo-600 disabled:opacity-30"
                            title="Zoom out"
                            >
                            <ZoomOut size={18} />
                            </button>

                            <span className="min-w-12 text-center text-xs font-semibold text-slate-600">
                            {Math.round(zoom * 100)}%
                            </span>

                            <button
                            type="button"
                            onClick={() => updateZoom('in')}
                            disabled={zoom >= 3}
                            className="rounded-lg p-2 text-slate-500 hover:bg-indigo-50 hover:text-indigo-600 disabled:opacity-30"
                            title="Zoom in"
                            >
                            <ZoomIn size={18} />
                            </button>
                        </div>
                        )}

                    {preview.attachment.mimeType.startsWith('image/') && (
                    <button
                        type="button"
                        onClick={toggleFullscreen}
                        className="rounded-lg p-2 text-slate-500 transition hover:bg-indigo-50 hover:text-indigo-600"
                        title={isFullscreen ? 'Exit fullscreen' : 'Fullscreen'}
                    >
                        {isFullscreen ? (
                        <Minimize size={18} />
                        ) : (
                        <Maximize size={18} />
                        )}
                    </button>
                    )}
                <button
                  type="button"
                  onClick={() => void handleDownload(preview.attachment)}
                  className="rounded-lg p-2 text-slate-500 transition hover:bg-indigo-50 hover:text-indigo-600"
                  title="Download"
                >
                  <Download size={18} />
                </button>

                <button
                  type="button"
                  onClick={closePreview}
                  className="rounded-lg p-2 text-slate-500 transition hover:bg-rose-50 hover:text-rose-600"
                  title="Close preview"
                >
                  <X size={19} />
                </button>
              </div>
            </div>

            {/* Preview content */}
            <div className="flex min-h-0 flex-1 items-center justify-center overflow-auto bg-slate-100 p-3">
              {preview.attachment.mimeType.startsWith('image/') ? (
                <img
                    src={preview.url}
                    alt={preview.attachment.originalName}
                    draggable={false}
                    onWheel={(event) => {
                        event.preventDefault();

                        setZoom((current) =>
                        Math.min(
                            3,
                            Math.max(1, current + (event.deltaY < 0 ? 0.2 : -0.2)),
                        ),
                        );
                    }}
                    style={{
                        transform: `scale(${zoom})`,
                    }}
                    className="max-h-full max-w-full rounded-lg object-contain transition-transform duration-200"
                    />
              ) : (
                <iframe
                  src={preview.url}
                  title={preview.attachment.originalName}
                  className="h-full w-full rounded-lg bg-white"
                />
              )}
            </div>
          </div>
        </div>
      )}
    </section>
  );
}

export default TaskAttachments;
