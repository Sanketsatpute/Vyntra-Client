
import { useEffect, useRef, useState } from 'react';
import {
  MessageSquare,
  Pencil,
  Trash2,
  Send,
  X,
} from 'lucide-react';

import type { TeamMember } from '../../team/types/team.types';
import { useTaskComments } from '../hooks/useTaskComments';

interface TaskCommentsSectionProps {
  organizationId: string;
  taskId: string;
  currentUserId: string;
  teamMembers: TeamMember[];
  targetCommentId?: string | null;
}

function TaskCommentsSection({
  organizationId,
  taskId,
  currentUserId,
  teamMembers,
  targetCommentId
}: TaskCommentsSectionProps) {
  const {
    comments,
    isLoading,
    isError,
    createComment,
    isCreating,
    updateComment,
    isUpdating,
    deleteComment,
    isDeleting,
  } = useTaskComments(organizationId, taskId);

  const [content, setContent] = useState('');
  const [editingCommentId, setEditingCommentId] = useState<string | null>(null);
  const [editingContent, setEditingContent] = useState('');
  const [errorMessage, setErrorMessage] = useState('');

  // Mention states
  const [mentionSearch, setMentionSearch] = useState<string | null>(null);
  const [selectedMentions, setSelectedMentions] = useState<string[]>([]);
  const [mentionIndex, setMentionIndex] = useState(0);
  const [selectedMember, setSelectedMember] = useState<TeamMember | null>(null);
  const [popoverPosition, setPopoverPosition] = useState<{
    top: number;
    left: number;
  }>({ top: 0, left: 0 });

  const [highlightedCommentId, setHighlightedCommentId] =
  useState<string | null>(null);

  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const commentsListRef = useRef<HTMLDivElement>(null);


  // Filter organization members based on the mention search.
  const filteredMembers = teamMembers.filter((member) => {
    if (mentionSearch === null) return false;

    return (
      member.userId._id !== currentUserId &&
      member.userId.fullName
        .toLowerCase()
        .includes(mentionSearch.toLowerCase())
    );
  });

    useEffect(() => {
        if (!targetCommentId || isLoading || !comments.length) return;

        const targetElement = document.getElementById(
            `comment-${targetCommentId}`
        );

        if (!targetElement) return;

        targetElement.scrollIntoView({
            behavior: 'smooth',
            block: 'center',
        });

        setHighlightedCommentId(targetCommentId);

        const timeout = window.setTimeout(() => {
            setHighlightedCommentId(null);
        }, 4000);

        return () => window.clearTimeout(timeout);
    }, [targetCommentId, isLoading, comments]);

    function renderCommentContent(
        content: string,
        teamMembers: TeamMember[]
    ) {
        const memberNames = teamMembers
            .map((member) => member.userId.fullName)
            .sort((a, b) => b.length - a.length);

        if (memberNames.length === 0) return content;

        const escapedNames = memberNames.map((name) =>
            name.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
        );

        const mentionRegex = new RegExp(
            `(@(?:${escapedNames.join('|')}))(?=$|\\s|[.,!?;:])`,
            'g'
        );

        return content.split(mentionRegex).map((part, index) => {
            const isMention = part.startsWith('@') &&
            memberNames.some((name) => part === `@${name}`);

            if (isMention) {
            return (
                <button
                    key={index}
                    type="button"
                    style={{cursor:'pointer'}}
                    onClick={(event) => {
                        const memberName = part.slice(1);

                        const member = teamMembers.find(
                            (item) => item.userId.fullName === memberName
                        );

                        if (member) {
                            const rect = event.currentTarget.getBoundingClientRect();

                            setPopoverPosition({
                            top: rect.bottom + 8,
                            left: rect.left,
                            });

                            setSelectedMember(member);
                        }
                    }}
                    className="rounded bg-indigo-50 px-1 font-semibold text-indigo-600 hover:bg-indigo-100"
                    >
                    {part}
                    </button>
            );
            }

            return <span key={index}>{part}</span>;
        });
    }

  // Detect @mentions while typing.
  function handleCommentChange(value: string) {
    setContent(value);

    setSelectedMentions((previous) =>
        previous.filter((userId) => {
            const member = teamMembers.find(
            (item) => item.userId._id === userId
            );

            return member
            ? value.includes(`@${member.userId.fullName}`)
            : false;
        })
    );

    const textarea = textareaRef.current;

    if (!textarea) return;

    const cursorPosition = textarea.selectionStart;
    const textBeforeCursor = value.slice(0, cursorPosition);

    const match = textBeforeCursor.match(/(?:^|\s)@([a-zA-Z0-9 ]*)$/);

    if (match) {
      setMentionSearch(match[1].trimStart());
      setMentionIndex(0);
    } else {
      setMentionSearch(null);
    }
  }

  // Insert the selected member's name into the comment.
  function selectMention(member: TeamMember) {
    const textarea = textareaRef.current;

    if (!textarea) return;

    const cursorPosition = textarea.selectionStart;
    const textBeforeCursor = content.slice(0, cursorPosition);
    const textAfterCursor = content.slice(cursorPosition);

    const mentionMatch = textBeforeCursor.match(
      /(?:^|\s)@([a-zA-Z0-9 ]*)$/
    );

    if (!mentionMatch) return;

    const mentionStart =
      cursorPosition -
      mentionMatch[0].length +
      (mentionMatch[0].startsWith(' ') ? 1 : 0);

    const updatedContent =
      content.slice(0, mentionStart) +
      `@${member.userId.fullName} ` +
      textAfterCursor;

    setContent(updatedContent);

    setSelectedMentions((previous) =>
      previous.includes(member.userId._id)
        ? previous
        : [...previous, member.userId._id]
    );

    setMentionSearch(null);

    requestAnimationFrame(() => {
      textarea.focus();

      const nextPosition =
        mentionStart + member.userId.fullName.length + 2;

      textarea.setSelectionRange(nextPosition, nextPosition);
    });
  }

  // Keyboard navigation for the autocomplete dropdown.
  const handleMentionKeyDown = (
    event: React.KeyboardEvent<HTMLTextAreaElement>
  ) => {
    if (mentionSearch === null || filteredMembers.length === 0) return;

    if (event.key === 'ArrowDown') {
      event.preventDefault();

      setMentionIndex(
        (previous) => (previous + 1) % filteredMembers.length
      );
    }

    if (event.key === 'ArrowUp') {
      event.preventDefault();

      setMentionIndex(
        (previous) =>
          (previous - 1 + filteredMembers.length) %
          filteredMembers.length
      );
    }

    if (event.key === 'Enter' && filteredMembers[mentionIndex]) {
      event.preventDefault();
      selectMention(filteredMembers[mentionIndex]);
    }

    if (event.key === 'Escape') {
      setMentionSearch(null);
    }
  };

  // Scroll to the latest comment when the list changes.
  useEffect(() => {
    if (commentsListRef.current) {
      commentsListRef.current.scrollTop =
        commentsListRef.current.scrollHeight;
    }
  }, [comments.length]);

  // Create a new comment.
  async function handleCreateComment() {
    if (!content.trim()) return;

    try {
      setErrorMessage('');

      await createComment({
        content: content.trim(),
        mentionedUserIds: selectedMentions,
    });

      setContent('');
      setSelectedMentions([]);
      setMentionSearch(null);
    } catch {
      setErrorMessage('Could not post comment. Please try again.');
    }
  }

  // Start editing a comment.
  function startEditing(commentId: string, existingContent: string) {
    setEditingCommentId(commentId);
    setEditingContent(existingContent);
    setErrorMessage('');
  }

  // Update an existing comment.
  async function handleUpdateComment(commentId: string) {
    if (!editingContent.trim()) return;

    try {
      setErrorMessage('');

      await updateComment({
        commentId,
        payload: {
          content: editingContent.trim(),
        },
      });

      setEditingCommentId(null);
      setEditingContent('');
    } catch {
      setErrorMessage('Could not update comment. Please try again.');
    }
  }

  // Delete a comment.
  async function handleDeleteComment(commentId: string) {
    if (!window.confirm('Are you sure you want to delete this comment?')) {
      return;
    }

    try {
      setErrorMessage('');
      await deleteComment(commentId);
    } catch {
      setErrorMessage('Could not delete comment. Please try again.');
    }
  }

  return (
    <section className="flex min-h-0 flex-1 flex-col overflow-hidden">

      {/* Comments Header */}
      <div className="flex shrink-0 items-center justify-between border-b border-slate-100 px-6 py-4">
        <div className="flex items-center gap-2">
          <MessageSquare size={17} className="text-indigo-600" />

          <h4 className="text-sm font-bold text-slate-900">
            Comments
          </h4>

          <span className="rounded-full bg-slate-100 px-2 py-0.5 text-xs font-semibold text-slate-500">
            {comments.length}
          </span>
        </div>
      </div>

      {/* Scrollable Comments List */}
      <div
        ref={commentsListRef}
        className="min-h-0 flex-1 overflow-y-auto px-6 py-4"
      >
        {isLoading && (
          <p className="py-5 text-center text-sm text-slate-400">
            Loading comments...
          </p>
        )}

        {isError && (
          <p className="py-5 text-center text-sm text-rose-600">
            Unable to load comments.
          </p>
        )}

        {!isLoading && !isError && comments.length === 0 && (
          <div className="flex h-full flex-col items-center justify-center text-center">
            <div className="rounded-full bg-slate-100 p-4">
              <MessageSquare size={24} className="text-slate-400" />
            </div>

            <p className="mt-3 text-sm font-semibold text-slate-700">
              No comments yet
            </p>

            <p className="mt-1 text-xs text-slate-400">
              Start the conversation on this task.
            </p>
          </div>
        )}

        <div className="space-y-5">
          {comments.map((comment) => {
            const author =
              typeof comment.authorId === 'string'
                ? null
                : comment.authorId;

            const isOwnComment =
              typeof comment.authorId === 'string'
                ? comment.authorId === currentUserId
                : comment.authorId._id === currentUserId;

            const isEditing = editingCommentId === comment._id;

            const initials = author?.fullName
              .split(' ')
              .filter(Boolean)
              .slice(0, 2)
              .map((name) => name[0].toUpperCase())
              .join('');

            return (
              <article
                id={`comment-${comment._id}`}
                key={comment._id}
                className={`rounded-xl border p-5 transition-all duration-300 ${
                    highlightedCommentId === comment._id
                    ? 'border-indigo-400 bg-indigo-50 ring-2 ring-indigo-200'
                    : 'border-slate-200 bg-white'
                }`}
                >
                <div className="flex items-start justify-between gap-3">
                  <div className="flex min-w-0 items-center gap-2">
                    <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-indigo-100 text-xs font-bold text-indigo-700">
                      {initials || '?'}
                    </div>

                    <div className="min-w-0">
                      <p className="truncate text-xs font-semibold text-slate-800">
                        {author?.fullName || 'Unknown user'}

                        {isOwnComment && (
                          <span className="ml-2 font-normal text-indigo-500">
                            You
                          </span>
                        )}
                      </p>

                      <p className="text-[10px] text-slate-400">
                        {new Date(comment.createdAt).toLocaleString()}
                        {comment.updatedAt !== comment.createdAt && ' · Edited'}
                      </p>
                    </div>
                  </div>

                  {isOwnComment && !isEditing && (
                    <div className="flex shrink-0 items-center gap-1">
                      <button
                        type="button"
                        onClick={() =>
                          startEditing(comment._id, comment.content)
                        }
                        className="rounded-lg p-1.5 text-slate-400 hover:bg-indigo-50 hover:text-indigo-600"
                        aria-label="Edit comment"
                      >
                        <Pencil size={13} />
                      </button>

                      <button
                        type="button"
                        onClick={() => handleDeleteComment(comment._id)}
                        disabled={isDeleting}
                        className="rounded-lg p-1.5 text-slate-400 hover:bg-rose-50 hover:text-rose-600 disabled:opacity-50"
                        aria-label="Delete comment"
                      >
                        <Trash2 size={13} />
                      </button>
                    </div>
                  )}
                </div>

                {isEditing ? (
                  <div className="mt-3">
                    <textarea
                      value={editingContent}
                      onChange={(event) =>
                        setEditingContent(event.target.value)
                      }
                      maxLength={5000}
                      rows={3}
                      className="w-full resize-none rounded-lg border border-slate-200 p-3 text-sm outline-none focus:border-indigo-500"
                    />

                    <div className="mt-2 flex justify-end gap-2">
                      <button
                        type="button"
                        onClick={() => setEditingCommentId(null)}
                        className="inline-flex items-center gap-1 rounded-lg px-3 py-2 text-xs font-medium text-slate-500 hover:bg-slate-100"
                      >
                        <X size={13} />
                        Cancel
                      </button>

                      <button
                        type="button"
                        onClick={() => handleUpdateComment(comment._id)}
                        disabled={!editingContent.trim() || isUpdating}
                        className="rounded-lg bg-indigo-600 px-3 py-2 text-xs font-semibold text-white hover:bg-indigo-700 disabled:opacity-50"
                      >
                        {isUpdating ? 'Saving...' : 'Save'}
                      </button>
                    </div>
                  </div>
                ) : (
                  <p className="mt-3 whitespace-pre-wrap break-words text-sm leading-6 text-slate-600">
                    {renderCommentContent(comment.content, teamMembers)}
                  </p>
                )}
              </article>
            );
          })}
        </div>
      </div>

      {/* Fixed Comment Composer */}
      <div className="shrink-0 border-t border-slate-200 bg-white p-4">
        {errorMessage && (
          <p className="mb-3 rounded-lg bg-rose-50 p-3 text-xs text-rose-700">
            {errorMessage}
          </p>
        )}

        <div className="relative rounded-xl border border-slate-200 bg-slate-50 p-3 focus-within:border-indigo-300 focus-within:bg-white">

          {/* Mention Autocomplete Dropdown */}
          {mentionSearch !== null && filteredMembers.length > 0 && (
            <div className="absolute bottom-full left-0 z-50 mb-2 max-h-48 w-full overflow-y-auto rounded-lg border border-gray-200 bg-white shadow-lg">
              {filteredMembers.map((member, index) => (
                <button
                  key={member.userId._id}
                  type="button"
                  onClick={() => selectMention(member)}
                  className={`flex w-full items-center gap-3 px-3 py-2 text-left ${
                    index === mentionIndex
                      ? 'bg-blue-50'
                      : 'hover:bg-gray-50'
                  }`}
                >
                  <div className="flex h-8 w-8 items-center justify-center rounded-full bg-blue-100 text-sm font-medium text-blue-700">
                    {member.userId.fullName.charAt(0).toUpperCase()}
                  </div>

                  <div className="min-w-0">
                    <p className="truncate text-sm font-medium">
                      {member.userId.fullName}
                    </p>

                    <p className="truncate text-xs text-gray-500">
                      {member.userId.email}
                    </p>
                  </div>
                </button>
              ))}
            </div>
          )}

          {/* Comment Input */}
          <textarea
            ref={textareaRef}
            value={content}
            onChange={(event) => handleCommentChange(event.target.value)}
            onKeyDown={handleMentionKeyDown}
            placeholder="Write a comment... Use @ to mention someone"
            maxLength={5000}
            rows={3}
            className="w-full resize-none bg-transparent text-sm text-slate-700 outline-none placeholder:text-slate-400"
          />

          <div className="flex items-center justify-between border-t border-slate-200 pt-3">
            <span className="text-xs text-slate-400">
              {content.length}/5000
            </span>

            <button
              type="button"
              onClick={handleCreateComment}
              disabled={!content.trim() || isCreating}
              className="inline-flex items-center gap-2 rounded-lg bg-indigo-600 px-3 py-2 text-xs font-semibold text-white transition hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-50"
            >
              <Send size={13} />
              {isCreating ? 'Posting...' : 'Post comment'}
            </button>
          </div>
        </div>
      </div>

      {selectedMember && (
        <>
            <div
            className="fixed inset-0 z-[60]"
            onClick={() => setSelectedMember(null)}
            />

            <div
                className="fixed z-[70] w-80 rounded-xl border border-slate-200 bg-white p-4 shadow-xl"
                style={{
                    top: Math.min(popoverPosition.top, window.innerHeight - 240),
                    left: Math.min(popoverPosition.left, window.innerWidth - 340),
                }}
            >
            <div className="flex items-center gap-3">
                <div className="flex h-12 w-12 items-center justify-center rounded-full bg-indigo-100 text-lg font-bold text-indigo-700">
                {selectedMember.userId.fullName
                    .split(' ')
                    .map((name) => name[0])
                    .slice(0, 2)
                    .join('')
                    .toUpperCase()}
                </div>

                <div className="min-w-0 flex-1">
                <h3 className="truncate text-sm font-bold text-slate-900">
                    {selectedMember.userId.fullName}
                </h3>

                <p className="truncate text-xs text-slate-500">
                    {selectedMember.userId.email}
                </p>
                </div>

                <button
                type="button"
                onClick={() => setSelectedMember(null)}
                className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100"
                >
                <X size={16} />
                </button>
            </div>

            <div className="mt-4 border-t border-slate-100 pt-3">
                <p className="text-xs text-slate-500">Organization role</p>

                <span className="mt-1 inline-block rounded-full bg-indigo-50 px-2.5 py-1 text-xs font-semibold capitalize text-indigo-700">
                {selectedMember.role}
                </span>
            </div>
            </div>
        </>
        )}
    </section>
  );
}

export default TaskCommentsSection;
