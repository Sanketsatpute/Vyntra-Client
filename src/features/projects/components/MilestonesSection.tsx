
import { useState } from 'react';
import { CalendarDays, Plus, X, Pencil, Trash2 } from 'lucide-react';
import { useProjectMilestones } from '../hooks/useProjectMilestones';
import type { Milestone } from '../services/projectService';
import CustomSelect from '../../../generic/CustomSelect';

interface MilestonesSectionProps {
  organizationId: string;
  projectId: string;
}

export default function MilestonesSection({
  organizationId,
  projectId,
}: MilestonesSectionProps) {
  const {
  milestonesQuery,
  createMutation,
  updateMutation,
  statusMutation,
  deleteMutation
} = useProjectMilestones(organizationId, projectId);

  const [isCreating, setIsCreating] = useState(false);
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [dueDate, setDueDate] = useState('');
  const [editingMilestoneId, setEditingMilestoneId] = useState<string | null>(null);

  const milestones = milestonesQuery.data ?? [];

  const handleCreate = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    if (!name.trim() || !dueDate) return;

    createMutation.mutate(
      {
        name: name.trim(),
        description: description.trim(),
        dueDate,
      },
      {
        onSuccess: () => {
          resetForm()
        },
      },
    );
  };

  const handleEdit = (milestone: Milestone) => {
  setEditingMilestoneId(milestone._id);
  setName(milestone.name);
  setDescription(milestone.description);
  setDueDate(milestone.dueDate.split('T')[0]);
  setIsCreating(true);
};

const resetForm = () => {
  setName('');
  setDescription('');
  setDueDate('');
  setEditingMilestoneId(null);
  setIsCreating(false);
};

const handleUpdate = (e: React.FormEvent<HTMLFormElement>) => {
  e.preventDefault();

  if (!editingMilestoneId || !name.trim() || !dueDate) return;

  updateMutation.mutate(
    {
      milestoneId: editingMilestoneId,
      payload: {
        name: name.trim(),
        description: description.trim(),
        dueDate,
      },
    },
    {
      onSuccess: () => {
        resetForm()
      },
    },
  );
};

  return (
    <section className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm">
      <div className="mb-5 flex items-center justify-between">
        <div>
          <h2 className="text-lg font-semibold text-gray-900">
            Milestones
          </h2>
          <p className="mt-1 text-sm text-gray-500">
            Track important project goals and deadlines.
          </p>
        </div>

        {!isCreating && (
          <button
            type="button"
            onClick={() => setIsCreating(true)}
            className="inline-flex items-center gap-2 rounded-lg bg-indigo-600 px-3 py-2 text-sm font-medium text-white hover:bg-indigo-700"
          >
            <Plus size={16} />
            Add Milestone
          </button>
        )}
      </div>

      {isCreating && (
        <form
          onSubmit={editingMilestoneId ? handleUpdate : handleCreate}
          className="mb-6 space-y-4 rounded-lg border border-gray-200 p-4"
        >
          <div className="flex items-center justify-between">
            <h3 className="font-semibold text-gray-800">
              {editingMilestoneId ? 'Edit Milestone' : 'Create Milestone'}
            </h3>
            <button
              type="button"
              onClick={resetForm}
              className="text-gray-500 hover:text-gray-800"
            >
              <X size={18} />
            </button>

            
          </div>

          <div>
            <label className="mb-1 block text-sm font-medium text-gray-700">
              Milestone Name
            </label>
            <input
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. Initial design completed"
              maxLength={120}
              required
              className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
            />
          </div>

          <div>
            <label className="mb-1 block text-sm font-medium text-gray-700">
              Description
            </label>
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Add some details..."
              maxLength={1000}
              rows={3}
              className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
            />
          </div>

          <div>
            <label className="mb-1 block text-sm font-medium text-gray-700">
              Due Date
            </label>
            <input
              type="date"
              value={dueDate}
              onChange={(e) => setDueDate(e.target.value)}
              required
              className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
            />
          </div>

            {(createMutation.isError || updateMutation.isError || deleteMutation.isError) && (
                <p className="text-sm text-red-600">
                    Failed to save milestone. Please try again.
                </p>
            )}

          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={resetForm}
              className="rounded-lg border border-gray-300 px-4 py-2 text-sm text-gray-700 hover:bg-gray-50"
            >
              Cancel
            </button>

            <button
              type="submit"
              disabled={createMutation.isPending || updateMutation.isPending}
              className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-700 disabled:opacity-50"
            >
              {updateMutation.isPending || createMutation.isPending
                ? 'Saving...'
                : editingMilestoneId
                    ? 'Save Changes'
                    : 'Create Milestone'}
            </button>
          </div>
        </form>
      )}

      {milestonesQuery.isPending ? (
        <p className="text-sm text-gray-500">Loading milestones...</p>
      ) : milestonesQuery.isError ? (
        <p className="text-sm text-red-600">
          Failed to load milestones.
        </p>
      ) : milestones.length === 0 ? (
        <div className="rounded-lg border border-dashed border-gray-300 py-10 text-center">
          <CalendarDays className="mx-auto mb-3 text-gray-400" size={28} />
          <p className="font-medium text-gray-700">No milestones yet</p>
          <p className="mt-1 text-sm text-gray-500">
            Add milestones to track important project deadlines.
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {milestones.map((milestone) => (
            <div
              key={milestone._id}
              className="flex items-center justify-between rounded-lg border border-gray-200 p-4"
            >
              <div>
                <h3 className="font-medium text-gray-900">
                  {milestone.name}
                </h3>
                {milestone.description && (
                  <p className="mt-1 text-sm text-gray-500">
                    {milestone.description}
                  </p>
                )}
                <p className="mt-2 text-xs text-gray-500">
                  Due: {new Date(milestone.dueDate).toLocaleDateString()}
                </p>
              </div>

                <div className="flex items-center gap-2">
                <span
                    className={`rounded-full px-3 py-1 text-xs font-medium capitalize ${
                    milestone.status === 'completed'
                        ? 'bg-green-100 text-green-700'
                        : milestone.status === 'overdue'
                        ? 'bg-red-100 text-red-700'
                        : milestone.status === 'in_progress'
                            ? 'bg-blue-100 text-blue-700'
                            : 'bg-gray-100 text-gray-700'
                    }`}
                >
                    {milestone.status.replace('_', ' ')}
                </span>

                <CustomSelect
                    value={milestone.status === 'overdue' ? 'upcoming' : milestone.status}
                    disabled={statusMutation.isPending}
                    onChange={(value:any) =>
                        statusMutation.mutate({
                        milestoneId: milestone._id,
                        payload: {
                            status: value as 'upcoming' | 'in_progress' | 'completed',
                        },
                        })
                    }
                    options={[
                        { value: 'upcoming', label: 'Upcoming' },
                        { value: 'in_progress', label: 'In Progress' },
                        { value: 'completed', label: 'Completed' },
                    ]}
                    />
                <button
                    type="button"
                    onClick={() => handleEdit(milestone)}
                    className="rounded-lg p-2 text-gray-500 hover:bg-gray-100 hover:text-indigo-600"
                    title="Edit milestone"
                    >
                    <Pencil size={16} />
                </button>
                <button
                        type="button"
                        onClick={() => {
                            if (window.confirm('Are you sure you want to delete this milestone?')) {
                            deleteMutation.mutate(milestone._id);
                            }
                        }}
                        disabled={deleteMutation.isPending}
                        className="rounded-lg p-2 text-gray-500 hover:bg-red-50 hover:text-red-600 disabled:opacity-50"
                        title="Delete milestone"
                        >
                        <Trash2 size={16} />
                </button>
                </div>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}
