import { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Pencil, Plus, Tag, Trash2, X } from 'lucide-react';

import { useAuth } from '../../auth/context/UseAuth';
import { labelService, type Label } from '../services/labelService';
import { teamService } from '../../team/services/teamService';

const DEFAULT_COLOR = '#64748b';

export default function LabelsPage() {
  const { organizationId, user } = useAuth();
  const queryClient = useQueryClient();

  const [name, setName] = useState('');
  const [color, setColor] = useState(DEFAULT_COLOR);
  const [editingLabel, setEditingLabel] = useState<Label | null>(null);
  const [error, setError] = useState('');

  const labelsQuery = useQuery({
    queryKey: ['labels', organizationId],
    queryFn: () => labelService.getLabels(organizationId!),
    enabled: !!organizationId,
  });

  const membersQuery = useQuery({
    queryKey: ['team-members', organizationId],
    queryFn: () => teamService.getMembers(organizationId!),
    enabled: !!organizationId,
  });

  const currentMember = membersQuery.data?.find(
    (member) => member.userId._id === user?.id,
  );

  const canDelete = ['owner', 'admin'].includes(currentMember?.role ?? '');

  const resetForm = () => {
    setName('');
    setColor(DEFAULT_COLOR);
    setEditingLabel(null);
    setError('');
  };

  const refreshLabels = () => {
    queryClient.invalidateQueries({
      queryKey: ['labels', organizationId],
    });
  };

  const createMutation = useMutation({
    mutationFn: () =>
      labelService.createLabel(organizationId!, { name: name.trim(), color }),
    onSuccess: () => {
      refreshLabels();
      resetForm();
    },
    onError: (err: any) => {
      setError(err.response?.data?.message || 'Unable to create label.');
    },
  });

  const updateMutation = useMutation({
    mutationFn: () =>
      labelService.updateLabel(organizationId!, editingLabel!._id, {
        name: name.trim(),
        color,
      }),
    onSuccess: () => {
      refreshLabels();
      resetForm();
    },
    onError: (err: any) => {
      setError(err.response?.data?.message || 'Unable to update label.');
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (labelId: string) =>
      labelService.deleteLabel(organizationId!, labelId),
    onSuccess: refreshLabels,
    onError: (err: any) => {
      setError(err.response?.data?.message || 'Unable to delete label.');
    },
  });

  const handleSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    setError('');

    if (!name.trim()) {
      setError('Please enter a label name.');
      return;
    }

    if (editingLabel) {
      updateMutation.mutate();
    } else {
      createMutation.mutate();
    }
  };

  const startEditing = (label: Label) => {
    setEditingLabel(label);
    setName(label.name);
    setColor(label.color);
    setError('');
  };

  const handleDelete = (label: Label) => {
    const confirmed = window.confirm(
      `Delete "${label.name}"? This will also remove it from all tasks.`,
    );

    if (confirmed) {
      setError('');
      deleteMutation.mutate(label._id);
    }
  };

  const isSaving = createMutation.isPending || updateMutation.isPending;

  return (
    <div className="mx-auto max-w-6xl space-y-8">
      <div>
        <h1 className="text-2xl font-semibold text-gray-900">Labels</h1>
        <p className="mt-1 text-sm text-gray-500">
          Create and manage labels to organize your team's tasks.
        </p>
      </div>

      {/* Create / Edit Label */}
      <div className="rounded-xl border border-gray-200 bg-white p-6">
        <div className="mb-5 flex items-center gap-2">
          <Tag size={18} className="text-gray-600" />
          <h2 className="font-semibold text-gray-900">
            {editingLabel ? 'Edit label' : 'Create a label'}
          </h2>
        </div>

        <form onSubmit={handleSubmit} className="flex flex-col gap-4 sm:flex-row sm:items-end">
          <div className="flex-1">
            <label className="mb-2 block text-sm font-medium text-gray-700">
              Label name
            </label>
            <input
              value={name}
              onChange={(e) => setName(e.target.value)}
              maxLength={40}
              placeholder="e.g. Bug, Feature, Urgent"
              className="w-full rounded-lg border border-gray-300 px-3 py-2.5 text-sm outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
            />
          </div>

          <div>
            <label className="mb-2 block text-sm font-medium text-gray-700">
              Label color
            </label>
            <div className="flex h-[42px] items-center gap-2 rounded-lg border border-gray-300 px-3">
              <input
                type="color"
                value={color}
                onChange={(e) => setColor(e.target.value)}
                className="h-7 w-8 cursor-pointer border-0 bg-transparent p-0"
              />
              <span className="text-sm text-gray-600">{color.toUpperCase()}</span>
            </div>
          </div>

          <div className="flex gap-2">
            <button
              type="submit"
              disabled={!name.trim() || isSaving}
              className="inline-flex items-center justify-center gap-2 rounded-lg bg-indigo-600 px-4 py-2.5 text-sm font-medium text-white hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-50"
            >
              <Plus size={16} />
              {isSaving
                ? 'Saving...'
                : editingLabel
                  ? 'Save changes'
                  : 'Create label'}
            </button>

            {editingLabel && (
              <button
                type="button"
                onClick={resetForm}
                className="rounded-lg border border-gray-300 px-3 py-2.5 text-gray-600 hover:bg-gray-50"
              >
                <X size={16} />
              </button>
            )}
          </div>
        </form>

        {error && (
          <p className="mt-3 text-sm text-red-600">{error}</p>
        )}
      </div>

      {/* Labels List */}
      <div className="rounded-xl border border-gray-200 bg-white">
        <div className="flex items-center justify-between border-b border-gray-200 px-6 py-4">
          <div>
            <h2 className="font-semibold text-gray-900">Your labels</h2>
            <p className="mt-1 text-xs text-gray-500">
              {labelsQuery.data?.length ?? 0} labels created
            </p>
          </div>
        </div>

        <div className="p-6">
          {labelsQuery.isLoading ? (
            <p className="text-sm text-gray-500">Loading labels...</p>
          ) : labelsQuery.isError ? (
            <p className="text-sm text-red-600">
              Unable to load labels. Please try again.
            </p>
          ) : !labelsQuery.data?.length ? (
            <div className="py-10 text-center">
              <Tag size={30} className="mx-auto text-gray-300" />
              <p className="mt-3 text-sm font-medium text-gray-700">
                No labels created yet
              </p>
              <p className="mt-1 text-sm text-gray-500">
                Create your first label to start organizing tasks.
              </p>
            </div>
          ) : (
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {labelsQuery.data.map((label) => (
                <div
                  key={label._id}
                  className="flex items-center justify-between rounded-lg border border-gray-200 p-4"
                >
                  <div className="flex min-w-0 items-center gap-3">
                    <span
                      className="h-3 w-3 shrink-0 rounded-full"
                      style={{ backgroundColor: label.color }}
                    />
                    <div className="min-w-0">
                      <p className="truncate text-sm font-medium text-gray-900">
                        {label.name}
                      </p>
                      <p className="text-xs text-gray-400">
                        {label.color.toUpperCase()}
                      </p>
                    </div>
                  </div>

                  <div className="ml-2 flex shrink-0 items-center gap-1">
                    <button
                      type="button"
                      onClick={() => startEditing(label)}
                      title="Edit label"
                      className="rounded-md p-2 text-gray-400 hover:bg-gray-100 hover:text-gray-700"
                    >
                      <Pencil size={15} />
                    </button>

                    {canDelete && (
                      <button
                        type="button"
                        onClick={() => handleDelete(label)}
                        disabled={deleteMutation.isPending}
                        title="Delete label"
                        className="rounded-md p-2 text-gray-400 hover:bg-red-50 hover:text-red-600 disabled:opacity-50"
                      >
                        <Trash2 size={15} />
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}