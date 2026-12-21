
import { useState } from 'react';
import {
  CheckCircle2,
  Circle,
  ListChecks,
  Plus,
} from 'lucide-react';
import { useMutation, useQueryClient } from '@tanstack/react-query';

import { useSubtasks } from '../../hooks/useSubtasks';
import { taskService } from '../../services/TaskService';
import SubtaskForm from './SubtaskForm';

import type { TaskFormValues } from '../../schemas/taskSchema';
import type { Task, TaskStatus } from '../../types/task.types';

interface SubtasksSectionProps {
  organizationId: string;
  projectId: string;
  taskId: string;
  parentStatus: TaskStatus;
}

function SubtasksSection({
  organizationId,
  projectId,
  taskId,
  parentStatus
}: SubtasksSectionProps) {
  const queryClient = useQueryClient();
  const [showForm, setShowForm] = useState(false);

  const {
    data: subtasks = [],
    isLoading,
    isError,
    refetch,
  } = useSubtasks(organizationId, projectId, taskId);

  const createMutation = useMutation({
    mutationFn: (values: TaskFormValues) =>
      taskService.createTask(organizationId, projectId, {
        title: values.title,
        description: values.description ?? '',
        status: 'todo',
        priority: values.priority,
        dueDate: values.dueDate || undefined,
        parentTaskId: taskId,
      }),

    onSuccess: async () => {
      await queryClient.invalidateQueries({
        queryKey: ['subtasks', organizationId, projectId, taskId],
      });

      setShowForm(false);
    },
  });

    const updateMutation = useMutation({
    mutationFn: ({
        subtaskId,
        status,
    }: {
        subtaskId: string;
        status: TaskStatus;
    }) =>
        taskService.updateTask(
        organizationId,
        projectId,
        subtaskId,
        { status },
        ),

    onSuccess: async () => {
        await queryClient.invalidateQueries({
        queryKey: ['subtasks', organizationId, projectId, taskId],
        });
    },
    });

  const handleCreateSubtask = async (values: TaskFormValues) => {
    await createMutation.mutateAsync(values);
  };

  const handleToggleSubtask = (subtask: Task) => {
  updateMutation.mutate({
    subtaskId: subtask._id,
    status: subtask.status === 'done' ? 'todo' : 'done',
  });
};

  const completedCount = subtasks.filter(
    (subtask) => subtask.status === 'done',
  ).length;

  const progress = subtasks.length
    ? (completedCount / subtasks.length) * 100
    : 0;

  if (isLoading) {
    return (
      <div className="p-6 text-sm text-slate-500">
        Loading subtasks...
      </div>
    );
  }

  if (isError) {
    return (
      <div className="p-6">
        <p className="text-sm text-red-600">
          Failed to load subtasks.
        </p>
        <button
          onClick={() => refetch()}
          className="mt-2 text-sm font-semibold text-indigo-600"
        >
          Try again
        </button>
      </div>
    );
  }

  return (
    <div className="flex h-full flex-col overflow-y-auto p-6">
      <div className="flex items-center justify-between">
        <div>
          <h4 className="text-sm font-bold text-slate-900">
            Subtasks
          </h4>
          <p className="mt-1 text-xs text-slate-500">
            Break this task into smaller activities.
          </p>
        </div>

        <ListChecks size={20} className="text-indigo-600" />
      </div>

      <div className="mt-5">
        <div className="mb-2 flex justify-between text-xs">
          <span className="font-medium text-slate-600">
            Progress
          </span>
          <span className="font-semibold text-slate-700">
            {completedCount}/{subtasks.length} completed
          </span>
        </div>

        <div className="h-2 overflow-hidden rounded-full bg-slate-100">
          <div
            className="h-full rounded-full bg-emerald-500 transition-all"
            style={{ width: `${progress}%` }}
          />
        </div>
      </div>

      {parentStatus === 'done' && (
        <div className="mt-4 flex items-start gap-3 rounded-xl border border-emerald-200 bg-emerald-50 p-4">
            <CheckCircle2
            size={18}
            className="mt-0.5 shrink-0 text-emerald-600"
            />

            <div>
            <p className="text-sm font-semibold text-emerald-800">
                Parent task completed
            </p>

            <p className="mt-1 text-xs leading-5 text-emerald-700">
                All subtasks have been marked as completed and are locked.
                Reopen the parent task to make changes to subtasks.
            </p>
            </div>
        </div>
        )}

      {parentStatus !== 'done' && (
        <button
            type="button"
            onClick={() => setShowForm((current) => !current)}
            className="mt-5 flex w-full items-center justify-center gap-2 rounded-xl border border-indigo-200 bg-indigo-50 px-4 py-3 text-sm font-semibold text-indigo-600 transition hover:bg-indigo-100"
        >
            <Plus size={16} />
            {showForm ? 'Close form' : 'Add subtask'}
        </button>
        )}

      {showForm && (
        <div className="mt-4 rounded-xl border border-slate-200 p-4">
          <SubtaskForm
            onSubmit={handleCreateSubtask}
            onCancel={() => setShowForm(false)}
            isPending={createMutation.isPending}
          />

          {createMutation.isError && (
            <p className="mt-3 text-xs text-rose-600">
              Failed to create subtask. Please try again.
            </p>
          )}
        </div>
      )}

      {subtasks.length === 0 ? (
        <div className="mt-8 rounded-xl border border-dashed border-slate-300 p-8 text-center">
          <ListChecks
            size={32}
            className="mx-auto text-slate-400"
          />
          <p className="mt-3 text-sm font-semibold text-slate-700">
            No subtasks yet
          </p>
          <p className="mt-1 text-xs text-slate-500">
            Add smaller activities to track progress.
          </p>
        </div>
      ) : (
        <div className="mt-5 space-y-3">
          {subtasks.map((subtask) => {
            const completed = subtask.status === 'done';

            return (
              <div
                key={subtask._id}
                className="flex items-start gap-3 rounded-xl border border-slate-200 p-3"
              >
                <button
                type="button"
                disabled={parentStatus === 'done' || updateMutation.isPending}
                onClick={() => handleToggleSubtask(subtask)}
                title={completed ? 'Mark as pending' : 'Mark as completed'}
                className="mt-0.5 shrink-0 disabled:cursor-not-allowed disabled:opacity-50"
                >
                {completed ? (
                    <CheckCircle2
                    size={18}
                    className="text-emerald-500"
                    />
                ) : (
                    <Circle
                    size={18}
                    className="text-slate-400 hover:text-indigo-600"
                    />
                )}
                </button>

                <div className="min-w-0 flex-1">
                  <p
                    className={`text-sm font-medium ${
                      completed
                        ? 'text-slate-400 line-through'
                        : 'text-slate-800'
                    }`}
                  >
                    {subtask.title}
                  </p>

                  <p className="mt-1 text-xs capitalize text-slate-500">
                    {completed ? 'Completed' : 'Pending'}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

export default SubtasksSection;
