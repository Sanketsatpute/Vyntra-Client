
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';

import {
  taskSchema,
  type TaskFormValues,
} from '../../schemas/taskSchema';

interface SubtaskFormProps {
  onSubmit: (values: TaskFormValues) => Promise<void>;
  onCancel: () => void;
  isPending: boolean;
}

const inputStyles =
  'w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none transition focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100';

function SubtaskForm({
  onSubmit,
  onCancel,
  isPending,
}: SubtaskFormProps) {
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<TaskFormValues>({
    resolver: zodResolver(taskSchema),
    defaultValues: {
      title: '',
      description: '',
      status: 'todo',
      priority: 'medium',
      dueDate: '',
    },
  });

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
      <div>
        <label className="mb-1.5 block text-sm font-medium text-slate-700">
          Subtask title
        </label>

        <input
          {...register('title')}
          placeholder="e.g. Create login API"
          className={inputStyles}
        />

        {errors.title && (
          <p className="mt-1 text-xs text-rose-600">
            {errors.title.message}
          </p>
        )}
      </div>

      <div>
        <label className="mb-1.5 block text-sm font-medium text-slate-700">
          Description
        </label>

        <textarea
          {...register('description')}
          rows={2}
          placeholder="Describe the subtask..."
          className={inputStyles}
        />

        {errors.description && (
          <p className="mt-1 text-xs text-rose-600">
            {errors.description.message}
          </p>
        )}
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="mb-1.5 block text-sm font-medium text-slate-700">
            Priority
          </label>

          <select {...register('priority')} className={inputStyles}>
            <option value="low">Low</option>
            <option value="medium">Medium</option>
            <option value="high">High</option>
          </select>
        </div>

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
      </div>

      <div className="flex justify-end gap-3 pt-2">
        <button
          type="button"
          onClick={onCancel}
          className="rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-medium text-slate-600 hover:bg-slate-50"
        >
          Cancel
        </button>

        <button
          type="submit"
          disabled={isPending}
          className="rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700 disabled:opacity-60"
        >
          {isPending ? 'Creating...' : 'Create subtask'}
        </button>
      </div>
    </form>
  );
}

export default SubtaskForm;
