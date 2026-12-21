
import { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import {
  Plus,
  FolderKanban,
  CalendarDays,
  Trash2,
  Pencil,
  X,
} from 'lucide-react';
import { useNavigate } from 'react-router';
import {
  projectService,
  type Project,
  type CreateProjectPayload,
  type ProjectStatus,
  type ProjectPriority,
} from '../services/projectService';
import { useAuth } from '../../auth/context/UseAuth';
import CustomSelect from '../../../generic/CustomSelect';

const statusStyles: Record<ProjectStatus, string> = {
  planning: 'bg-slate-100 text-slate-600',
  active: 'bg-blue-50 text-blue-700',
  completed: 'bg-emerald-50 text-emerald-700',
  archived: 'bg-amber-50 text-amber-700',
};

const priorityStyles: Record<ProjectPriority, string> = {
  low: 'text-slate-500',
  medium: 'text-amber-600',
  high: 'text-rose-600',
};

function ProjectsPage() {
  const { organizationId } = useAuth();
  const queryClient = useQueryClient();
  const navigate = useNavigate();
  
  const [modalOpen, setModalOpen] = useState(false);
  const [editingProject, setEditingProject] = useState<Project | null>(null);
  const [filter, setFilter] = useState('all');
  const [errorMessage, setErrorMessage] = useState('');
  const [projectStatus, setProjectStatus] = useState<ProjectStatus>('planning');
const [projectPriority, setProjectPriority] = useState<ProjectPriority>('medium');

  const queryKey = ['projects', organizationId];

  const {
    data: projects = [],
    isLoading,
    isError,
  } = useQuery({
    queryKey,
    queryFn: () => projectService.getProjects(organizationId!),
    enabled: Boolean(organizationId),
  });

  const createMutation = useMutation({
    mutationFn: (payload: CreateProjectPayload) =>
      projectService.createProject(organizationId!, payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey });
      closeModal();
    },
    onError: () => setErrorMessage('Could not create the project. Please try again.'),
  });

  const updateMutation = useMutation({
    mutationFn: ({
      id,
      payload,
    }: {
      id: string;
      payload: Partial<CreateProjectPayload>;
    }) => projectService.updateProject(organizationId!, id, payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey });
      closeModal();
    },
    onError: () => setErrorMessage('Could not update the project. Please try again.'),
  });

  const deleteMutation = useMutation({
    mutationFn: (id: string) =>
      projectService.deleteProject(organizationId!, id),
    onSuccess: () => queryClient.invalidateQueries({ queryKey }),
  });

  function closeModal() {
    setModalOpen(false);
    setEditingProject(null);
    setErrorMessage('');
  }

  function openCreateModal() {
    setEditingProject(null);
    setErrorMessage('');
    setModalOpen(true);
  }

  function openEditModal(project: Project) {
    setEditingProject(project);
    setErrorMessage('');
    setModalOpen(true);
  }

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setErrorMessage('');

    const formData = new FormData(event.currentTarget);

    const payload: CreateProjectPayload = {
      name: String(formData.get('name')).trim(),
      description: String(formData.get('description') ?? '').trim(),
      status: formData.get('status') as ProjectStatus,
      priority: formData.get('priority') as ProjectPriority,
    };

    const startDate = String(formData.get('startDate') ?? '');
    const dueDate = String(formData.get('dueDate') ?? '');

    if (startDate) payload.startDate = startDate;
    if (dueDate) payload.dueDate = dueDate;

    try {
      if (editingProject) {
        await updateMutation.mutateAsync({
          id: editingProject._id,
          payload,
        });
      } else {
        await createMutation.mutateAsync(payload);
      }
    } catch {
      // Mutation error is displayed in the form.
    }
  }

  const filteredProjects = projects.filter((project) =>
    filter === 'all' ? true : project.status === filter,
  );

  if (!organizationId) {
    return (
      <div className="rounded-2xl border border-amber-200 bg-amber-50 p-6 text-sm text-amber-800">
        No organization is associated with this account.
      </div>
    );
  }

  return (
    <div className="space-y-7">
      <section className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h2 className="text-2xl font-bold text-slate-900">Projects</h2>
          <p className="mt-1 text-sm text-slate-500">
            Manage and track all your organization's projects.
          </p>
        </div>

        <button
          onClick={openCreateModal}
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-indigo-600 px-4 py-3 text-sm font-semibold text-white hover:bg-indigo-700"
        >
          <Plus size={18} />
          New project
        </button>
      </section>

      <section className="flex flex-wrap gap-2">
        {['all', 'planning', 'active', 'completed', 'archived'].map((item) => (
          <button
            key={item}
            onClick={() => setFilter(item)}
            className={`rounded-full px-4 py-2 text-sm font-medium capitalize ${
              filter === item
                ? 'bg-indigo-600 text-white'
                : 'border border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
            }`}
          >
            {item === 'all' ? 'All projects' : item}
          </button>
        ))}
      </section>

      {isLoading && (
        <p className="py-12 text-center text-sm text-slate-500">
          Loading projects...
        </p>
      )}

      {isError && (
        <p className="rounded-xl bg-rose-50 p-4 text-sm text-rose-700">
          Unable to load projects. Please refresh and try again.
        </p>
      )}

      {!isLoading && !isError && filteredProjects.length === 0 && (
        <div className="rounded-2xl border border-dashed border-slate-300 bg-white py-16 text-center">
          <FolderKanban className="mx-auto text-slate-400" size={36} />
          <h3 className="mt-4 font-semibold text-slate-800">
            No projects found
          </h3>
          <p className="mt-1 text-sm text-slate-500">
            Create your first project to get started.
          </p>
          <button
            onClick={openCreateModal}
            className="mt-5 text-sm font-semibold text-indigo-600"
          >
            Create a project
          </button>
        </div>
      )}

      <section className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
        {filteredProjects.map((project) => (
          <article
            key={project._id}
            onClick={() => navigate(`/app/projects/${project._id}`)}
            className="cursor-pointer rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition hover:-translate-y-0.5 hover:border-indigo-200 hover:shadow-md"
            >
            <div className="flex items-start justify-between gap-3">
              <div className="rounded-xl bg-indigo-50 p-3 text-indigo-600">
                <FolderKanban size={21} />
              </div>

              <span className={`rounded-full px-3 py-1 text-xs font-semibold capitalize ${statusStyles[project.status]}`}>
                {project.status}
              </span>
            </div>

            <h3 className="mt-5 font-bold text-slate-900">
              {project.name}
            </h3>

            <p className="mt-2 min-h-10 text-sm leading-5 text-slate-500">
              {project.description || 'No description provided.'}
            </p>

            <div className="mt-5 flex items-center justify-between border-t border-slate-100 pt-4">
              <span className={`text-xs font-semibold capitalize ${priorityStyles[project.priority]}`}>
                {project.priority} priority
              </span>

              <div className="flex items-center gap-1 text-xs text-slate-500">
                <CalendarDays size={14} />
                {project.dueDate
                  ? new Date(project.dueDate).toLocaleDateString()
                  : 'No deadline'}
              </div>
            </div>

            <div className="mt-4 flex gap-2">
              <button
                onClick={(e) => {
                    e.stopPropagation();
                    openEditModal(project)
                }}
                className="flex flex-1 items-center justify-center gap-2 rounded-lg border border-slate-200 py-2 text-sm font-medium text-slate-600 hover:bg-slate-50"
              >
                <Pencil size={15} /> Edit
              </button>

                <button
                onClick={(e) => {
                    e.stopPropagation();

                    if (window.confirm(`Delete "${project.name}"?`)) {
                    deleteMutation.mutate(project._id);
                    }
                }}
                disabled={deleteMutation.isPending}
                className="rounded-lg border border-rose-100 px-3 py-2 text-rose-600 hover:bg-rose-50"
                aria-label={`Delete ${project.name}`}
                >
                <Trash2 size={16} />
                </button>
            </div>
          </article>
        ))}
      </section>

      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 p-4">
          <div className="w-full max-w-lg rounded-2xl bg-white p-6 shadow-xl">
            <div className="mb-6 flex items-center justify-between">
              <div>
                <h3 className="text-lg font-bold text-slate-900">
                  {editingProject ? 'Edit project' : 'Create project'}
                </h3>
                <p className="mt-1 text-sm text-slate-500">
                  Add the details for your project.
                </p>
              </div>

              <button
                onClick={closeModal}
                className="rounded-lg p-2 text-slate-500 hover:bg-slate-100"
                aria-label="Close modal"
              >
                <X size={19} />
              </button>
            </div>

            <form
              key={editingProject?._id ?? 'new'}
              onSubmit={handleSubmit}
              className="space-y-4"
            >
              <div>
                <label className="mb-1.5 block text-sm font-medium text-slate-700">
                  Project name
                </label>
                <input
                  name="name"
                  required
                  minLength={2}
                  maxLength={120}
                  defaultValue={editingProject?.name ?? ''}
                  placeholder="e.g. Website Redesign"
                  className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
                />
              </div>

              <div>
                <label className="mb-1.5 block text-sm font-medium text-slate-700">
                  Description
                </label>
                <textarea
                  name="description"
                  maxLength={2000}
                  defaultValue={editingProject?.description ?? ''}
                  rows={3}
                  placeholder="What is this project about?"
                  className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="mb-1.5 block text-sm font-medium text-slate-700">
                    Status
                  </label>
                  <input
                    type="hidden"
                    name="status"
                    value={projectStatus}
                />

                <CustomSelect
                    value={projectStatus}
                    onChange={(value) => setProjectStatus(value as ProjectStatus)}
                    options={[
                    { value: 'planning', label: 'Planning' },
                    { value: 'active', label: 'Active' },
                    { value: 'completed', label: 'Completed' },
                    { value: 'archived', label: 'Archived' },
                    ]}
                />
                </div>

                <div>
                  <label className="mb-1.5 block text-sm font-medium text-slate-700">
                    Priority
                  </label>
                 <input
                    type="hidden"
                    name="priority"
                    value={projectPriority}
                />

                <CustomSelect
                    value={projectPriority}
                    onChange={(value) => setProjectPriority(value as ProjectPriority)}
                    options={[
                    { value: 'low', label: 'Low' },
                    { value: 'medium', label: 'Medium' },
                    { value: 'high', label: 'High' },
                    ]}
                />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="mb-1.5 block text-sm font-medium text-slate-700">
                    Start date
                  </label>
                  <input
                    type="date"
                    name="startDate"
                    defaultValue={editingProject?.startDate?.slice(0, 10) ?? ''}
                    className="w-full rounded-xl border border-slate-200 px-3 py-3 text-sm"
                  />
                </div>

                <div>
                  <label className="mb-1.5 block text-sm font-medium text-slate-700">
                    Due date
                  </label>
                  <input
                    type="date"
                    name="dueDate"
                    defaultValue={editingProject?.dueDate?.slice(0, 10) ?? ''}
                    className="w-full rounded-xl border border-slate-200 px-3 py-3 text-sm"
                  />
                </div>
              </div>

              {errorMessage && (
                <p className="rounded-lg bg-rose-50 p-3 text-sm text-rose-700">
                  {errorMessage}
                </p>
              )}

              <div className="flex justify-end gap-3 pt-3">
                <button
                  type="button"
                  onClick={closeModal}
                  className="rounded-xl border border-slate-200 px-4 py-3 text-sm font-medium text-slate-600"
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  disabled={createMutation.isPending || updateMutation.isPending}
                  className="rounded-xl bg-indigo-600 px-5 py-3 text-sm font-semibold text-white hover:bg-indigo-700 disabled:opacity-60"
                >
                  {createMutation.isPending || updateMutation.isPending
                    ? 'Saving...'
                    : editingProject
                      ? 'Save changes'
                      : 'Create project'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

export default ProjectsPage;
