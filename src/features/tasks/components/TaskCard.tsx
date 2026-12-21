
import { useDraggable } from '@dnd-kit/core';
import { CalendarDays, GripVertical, Pencil } from 'lucide-react';
import type { Task } from '../types/task.types';

interface TaskCardProps {
  task: Task;
  onEdit?: (task: Task) => void;
  onOpen?: (task: Task) => void;
}

function TaskCard({ task, onEdit, onOpen }: TaskCardProps) {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    isDragging,
  } = useDraggable({
    id: task._id,
  });

  const style = transform
    ? {
        transform: `translate3d(${transform.x}px, ${transform.y}px, 0)`,
      }
    : undefined;

  const priorityStyles = {
    low: 'bg-slate-100 text-slate-600',
    medium: 'bg-amber-50 text-amber-700',
    high: 'bg-rose-50 text-rose-700',
  };

  const projectName =
    typeof task.projectId === 'object'
      ? task.projectId.name
      : 'Project';

  const assignee =
    task.assigneeId &&
    typeof task.assigneeId !== 'string'
      ? task.assigneeId
      : null;

  const assigneeInitials = assignee
    ? assignee.fullName
        .split(' ')
        .filter(Boolean)
        .slice(0, 2)
        .map((name) => name[0].toUpperCase())
        .join('')
    : '';

  return (
    <article
      ref={setNodeRef}
      style={style}
      {...listeners}
      {...attributes}
      onClick={() => {
            if (!isDragging) {
            onOpen?.(task);
            }
        }}
      className={`cursor-grab rounded-xl border border-slate-200 bg-white p-4 shadow-sm transition active:cursor-grabbing ${
        isDragging ? 'z-10 opacity-40 shadow-lg' : 'hover:shadow-md'
      }`}
    >
      <div className="flex items-start justify-between gap-2">

        {task.taskNumber && (
            <span className="text-xs font-semibold text-gray-500 tracking-wide">
                {task.taskNumber}
            </span>
        )}
        <h4 className="text-sm font-semibold text-slate-800">
            {task.title}
        </h4>

        <div className="flex shrink-0 items-center gap-2">
            {onEdit && (
            <button
                type="button"
                onPointerDown={(event) => event.stopPropagation()}
                onClick={(event) => {
                event.stopPropagation();
                onEdit(task);
                }}
                className="rounded-lg p-1.5 text-slate-400 transition hover:bg-indigo-50 hover:text-indigo-600"
                aria-label="Edit task"
                title="Edit task"
            >
                <Pencil size={14} />
            </button>
            )}

            <GripVertical size={16} className="text-slate-400" />
        </div>
        </div>

      <p className="mt-2 line-clamp-2 text-xs leading-5 text-slate-500">
        {task.description || 'No description provided.'}
      </p>

      {/* Labels */}
        {Array.isArray(task.labelIds) && task.labelIds.length > 0 && (
        <div className="mt-3 flex flex-wrap gap-1.5">
            {task.labelIds.map((label) => {
            if (typeof label === 'string') return null;

            return (
                <span
                key={label._id}
                className="inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[10px] font-semibold"
                style={{
                    backgroundColor: `${label.color}18`,
                    color: label.color,
                    border: `1px solid ${label.color}40`,
                }}
                >
                <span
                    className="h-1.5 w-1.5 rounded-full"
                    style={{ backgroundColor: label.color }}
                />
                {label.name}
                </span>
            );
            })}
        </div>
        )}

      {/* Project */}
      <div className="mt-3">
        <span className="text-xs text-slate-400">
          {projectName}
        </span>
      </div>

      {/* Assignee */}
      <div className="mt-3 flex items-center gap-2">
        {assignee ? (
          <>
            <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-indigo-100 text-[10px] font-bold text-indigo-700">
              {assigneeInitials}
            </div>

            <div className="min-w-0">
              <p className="truncate text-xs font-medium text-slate-700">
                {assignee.fullName}
              </p>
              <p className="text-[10px] text-slate-400">
                Assigned to
              </p>
            </div>
          </>
        ) : (
          <span className="rounded-full bg-slate-100 px-2.5 py-1 text-[10px] font-medium text-slate-500">
            Unassigned
          </span>
        )}
      </div>

      {/* Priority and deadline */}
      <div className="mt-3 flex items-center justify-between gap-2">
        <span
          className={`rounded-full px-2.5 py-1 text-xs font-semibold capitalize ${
            priorityStyles[task.priority]
          }`}
        >
          {task.priority}
        </span>

        <span className="flex items-center gap-1 text-xs text-slate-400">
          <CalendarDays size={13} />
          {task.dueDate
            ? new Date(task.dueDate).toLocaleDateString()
            : 'No deadline'}
        </span>
      </div>
    </article>
  );
}

export default TaskCard;
