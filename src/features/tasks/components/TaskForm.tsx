
import { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';

import {
  taskSchema,
  type TaskFormValues,
} from '../schemas/taskSchema';

import type { Task, TaskLabel } from '../types/task.types';
import type { TeamMember } from '../../team/types/team.types';
import CustomSelect from '../../../generic/CustomSelect';

interface TaskFormProps {
  task?: Task | null;
  teamMembers: TeamMember[];
  labels: TaskLabel[];
  onSubmit: (values: TaskFormValues) => Promise<void>;
  onCancel: () => void;
  isPending: boolean;
  membersLoading: boolean;
  membersError: boolean;
  labelsLoading: boolean;
}

const inputStyles =
  'w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none transition focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100';

function getTaskLabelIds(task?: Task | null): string[] {
  return (task?.labelIds ?? []).map((label) =>
    typeof label === 'string' ? label : label._id,
  );
}

function TaskForm({
  task,
  teamMembers,
  labels,
  onSubmit,
  onCancel,
  isPending,
  membersLoading,
  membersError,
  labelsLoading,
}: TaskFormProps) {
  const {
    register,
    handleSubmit,
    reset,
    watch,
    setValue,
    formState: { errors },
  } = useForm<TaskFormValues>({
    resolver: zodResolver(taskSchema),
    defaultValues: {
      title: task?.title ?? '',
      description: task?.description ?? '',
      status: task?.status ?? 'todo',
      priority: task?.priority ?? 'medium',
      dueDate: task?.dueDate?.slice(0, 10) ?? '',
      assigneeId:
        typeof task?.assigneeId === 'string'
          ? task.assigneeId
          : task?.assigneeId?._id ?? '',
      labelIds: getTaskLabelIds(task),
    },
  });

  useEffect(() => {
    reset({
      title: task?.title ?? '',
      description: task?.description ?? '',
      status: task?.status ?? 'todo',
      priority: task?.priority ?? 'medium',
      dueDate: task?.dueDate?.slice(0, 10) ?? '',
      assigneeId:
        typeof task?.assigneeId === 'string'
          ? task.assigneeId
          : task?.assigneeId?._id ?? '',
      labelIds: getTaskLabelIds(task),
    });
  }, [task, reset]);

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
      {/* Task title */}
      <div>
        <label className="mb-1.5 block text-sm font-medium text-slate-700">
          Task title
        </label>

        <input
          {...register('title')}
          placeholder="e.g. Implement login API"
          className={inputStyles}
        />

        {errors.title && (
          <p className="mt-1 text-xs text-rose-600">
            {errors.title.message}
          </p>
        )}
      </div>

      {/* Description */}
      <div>
        <label className="mb-1.5 block text-sm font-medium text-slate-700">
          Description
        </label>

        <textarea
          {...register('description')}
          rows={3}
          placeholder="Describe what needs to be done..."
          className={inputStyles}
        />

        {errors.description && (
          <p className="mt-1 text-xs text-rose-600">
            {errors.description.message}
          </p>
        )}
      </div>

      {/* Assignee */}
      <div>
        <label className="mb-1.5 block text-sm font-medium text-slate-700">
          Assign to
        </label>
            <CustomSelect
            value={watch('assigneeId') ?? ''}
            disabled={membersLoading || membersError}
            onChange={(value) =>
                setValue('assigneeId', value, {
                shouldDirty: true,
                shouldValidate: true,
                })
            }
            placeholder={
                membersLoading
                ? 'Loading team members...'
                : membersError
                    ? 'Unable to load team members'
                    : teamMembers.length === 0
                    ? 'No team members available'
                    : 'Unassigned'
            }
            options={[
                { value: '', label: 'Unassigned' },
                ...teamMembers.map((member) => ({
                value: member.userId._id,
                label: `${member.userId.fullName} (${member.userId.email})`,
                })),
            ]}
            />

        {membersError && (
          <p className="mt-1 text-xs text-rose-600">
            Could not fetch organization members. Please try again.
          </p>
        )}
      </div>

      {/* Labels */}
      <div>
        <label className="mb-2 block text-sm font-medium text-slate-700">
          Labels
        </label>

        {labelsLoading ? (
          <p className="text-sm text-slate-500">Loading labels...</p>
        ) : labels.length === 0 ? (
          <p className="rounded-xl border border-dashed border-slate-200 p-4 text-sm text-slate-500">
            No labels available. Create labels from Settings.
          </p>
        ) : (
          <div className="flex flex-wrap gap-2 rounded-xl border border-slate-200 p-3">
            {labels.map((label) => (
              <label
                key={label._id}
                className="flex cursor-pointer items-center gap-2 rounded-lg border border-slate-200 px-3 py-2 text-sm hover:bg-slate-50"
              >
                <input
                  type="checkbox"
                  value={label._id}
                  {...register('labelIds')}
                  className="h-4 w-4 rounded accent-indigo-600"
                />

                <span
                  className="h-2.5 w-2.5 rounded-full"
                  style={{ backgroundColor: label.color }}
                />

                <span className="text-slate-700">{label.name}</span>
              </label>
            ))}
          </div>
        )}
      </div>

      {/* Status and Priority */}
      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="mb-1.5 block text-sm font-medium text-slate-700">
            Status
          </label>

          <CustomSelect
            value={watch('status')}
            onChange={(value:any) =>
                setValue('status', value, {
                shouldDirty: true,
                shouldValidate: true,
                })
            }
            options={[
                { value: 'todo', label: 'To do' },
                { value: 'in_progress', label: 'In progress' },
                { value: 'in_review', label: 'In review' },
                { value: 'done', label: 'Done' },
            ]}
            />
        </div>

        <div>
          <label className="mb-1.5 block text-sm font-medium text-slate-700">
            Priority
          </label>

          <CustomSelect
                value={watch('priority')}
                onChange={(value: any) =>
                    setValue('priority', value, {
                    shouldDirty: true,
                    shouldValidate: true,
                    })
                }
                options={[
                    { value: 'low', label: 'Low' },
                    { value: 'medium', label: 'Medium' },
                    { value: 'high', label: 'High' },
                ]}
            />
        </div>
      </div>

      {/* Due date */}
      <div>
        <label className="mb-1.5 block text-sm font-medium text-slate-700">
          Due date
        </label>

        <input
          type="date"
          {...register('dueDate')}
          className={inputStyles}
        />
      </div>

      {/* Form actions */}
      <div className="flex justify-end gap-3 pt-3">
        <button
          type="button"
          onClick={onCancel}
          className="rounded-xl border border-slate-200 px-4 py-3 text-sm font-medium text-slate-600 hover:bg-slate-50"
        >
          Cancel
        </button>

        <button
          type="submit"
          disabled={isPending}
          className="rounded-xl bg-indigo-600 px-5 py-3 text-sm font-semibold text-white hover:bg-indigo-700 disabled:opacity-60"
        >
          {isPending
            ? 'Saving...'
            : task
              ? 'Save changes'
              : 'Create task'}
        </button>
      </div>
    </form>
  );
}

export default TaskForm;
