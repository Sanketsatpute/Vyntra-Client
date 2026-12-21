
import { useEffect, useMemo, useState } from 'react';
import TaskDetailsDrawer from '../components/TaskDetailsDrawer';
import {
  useMutation,
  useQuery,
  useQueryClient,
} from '@tanstack/react-query';
import TaskActivityTimeline from '../components/TaskActivityTimeline';
import {
  Plus,
  Search,
  ListTodo,
  Pencil,
  Trash2,
  X,
  History,
  LoaderCircle
} from 'lucide-react';
import { labelService } from '../../labels/services/labelService';
import { useAuth } from '../../auth/context/UseAuth';
import { projectService } from '../../projects/services/projectService';
import { taskService } from '../services/TaskService';
import { analyticsKeys } from '../../analytics/hooks/useAnalytics';
import KanbanBoard from '../components/KanbanBoard';
import TaskForm from '../components/TaskForm';
import type {
  Task,
  CreateTaskPayload,
  TaskStatus,
  TaskLabel,
} from '../types/task.types';

import type { TaskFormValues } from '../schemas/taskSchema';
import { useSearchParams } from 'react-router';
import { teamService } from '../../team/services/teamService';
import type { TeamMember } from '../../team/types/team.types';
import CustomSelect from '../../../generic/CustomSelect';

const statusStyles: Record<TaskStatus, string> = {
  todo: 'bg-slate-100 text-slate-600',
  in_progress: 'bg-blue-50 text-blue-700',
  in_review: 'bg-amber-50 text-amber-700',
  done: 'bg-emerald-50 text-emerald-700',
};

function getProjectId(task: Task): string {
  return typeof task.projectId === 'string'
    ? task.projectId
    : task.projectId._id;
}

function getAssigneeInitials(task: Task): string {
  if (
    !task.assigneeId ||
    typeof task.assigneeId === 'string'
  ) {
    return '';
  }

  return task.assigneeId.fullName
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((name) => name[0].toUpperCase())
    .join('');
}

function TasksPage() {
  const { organizationId } = useAuth();
  const queryClient = useQueryClient();

  const refreshTaskRelatedQueries = (taskId?: string) => {
    // Refresh tasks across Tasks and Overview pages
    queryClient.invalidateQueries({
        queryKey: ['tasks', organizationId],
    });

    // Refresh workspace activity feed
    queryClient.invalidateQueries({
        queryKey: ['organization-activities', organizationId],
    });

    // Refresh notification list and unread badge
    queryClient.invalidateQueries({
        queryKey: ['notifications', organizationId],
    });

    queryClient.invalidateQueries({
        queryKey: ['unread-notification-count', organizationId],
    });

    // Refresh individual task history when applicable
    if (taskId) {
        queryClient.invalidateQueries({
        queryKey: ['task-activities', organizationId, taskId],
        });
    }

    queryClient.invalidateQueries({
        queryKey: ['subtasks'],
    });
    queryClient.invalidateQueries({
        queryKey: analyticsKeys.all,
    });
    };

  // Filters
  const [search, setSearch] = useState('');
  const [priorityFilter, setPriorityFilter] = useState('all');
  const [assigneeFilter, setAssigneeFilter] = useState('all');
  const [labelFilter, setLabelFilter] = useState('all');

  // Modal
  const [modalOpen, setModalOpen] = useState(false);
  const [editingTask, setEditingTask] = useState<Task | null>(null);
  const [selectedProjectId, setSelectedProjectId] = useState('');
  const [errorMessage, setErrorMessage] = useState('');
  const [activeModalTab, setActiveModalTab] = useState<'details' | 'activity'>('details');

  // View
  const [viewMode, setViewMode] = useState<'list' | 'board'>('list');
  

  const tasksQueryKey = ['tasks', organizationId];
  const projectsQueryKey = ['projects', organizationId];

  const [selectedTask, setSelectedTask] = useState<Task | null>(null);
  const [drawerInitialTab, setDrawerInitialTab] = useState<'activity' | 'comments'>('activity');
  const [targetCommentId, setTargetCommentId] = useState<string | null>(null);
  

  function openTaskDrawer(task: Task) {
    setSelectedTask(task);
  }
    function closeTaskDrawer() {
        setSelectedTask(null);
        setTargetCommentId(null);
        setDrawerInitialTab('activity');

        setSearchParams((previous) => {
            const updated = new URLSearchParams(previous);
            updated.delete('taskId');
            updated.delete('commentId');
            updated.delete('tab');
            return updated;
        });
    }


  // Fetch organization tasks
  const {
    data: tasks = [],
    isLoading: tasksLoading,
    isError: tasksError,
  } = useQuery({
    queryKey: tasksQueryKey,
    queryFn: () => taskService.getAllTasks(organizationId!),
    enabled: Boolean(organizationId),
  });

  // Fetch projects for task creation
  const {
    data: projects = [],
    isLoading: projectsLoading,
  } = useQuery({
    queryKey: projectsQueryKey,
    queryFn: () => projectService.getProjects(organizationId!),
    enabled: Boolean(organizationId),
  });


    // Fetch organization team members
    const {
        data: teamMembers = [],
        isLoading: membersLoading,
        isError: membersError,
    } = useQuery<TeamMember[]>({
        queryKey: ['team-members', organizationId],
        queryFn: () => teamService.getMembers(organizationId!),
        enabled: Boolean(organizationId),
    });

    const {
        data: labels = [],
        isLoading: labelsLoading,
        } = useQuery<TaskLabel[]>({
        queryKey: ['labels', organizationId],
        queryFn: () => labelService.getLabels(organizationId!),
        enabled: Boolean(organizationId),
        });


  // Create task
  const createMutation = useMutation({
    mutationFn: ({
      projectId,
      payload,
    }: {
      projectId: string;
      payload: CreateTaskPayload;
    }) =>
      taskService.createTask(
        organizationId!,
        projectId,
        payload,
      ),

    onSuccess: () => {
      refreshTaskRelatedQueries();
      closeModal();
    },

    onError: () => {
      setErrorMessage(
        'Could not create the task. Please try again.',
      );
    },
  });

  const [searchParams, setSearchParams] = useSearchParams();
  const projectFilter = searchParams.get('projectId') ?? 'all';
    const statusFilter = searchParams.get('status') ?? 'all';

    
    useEffect(() => {
        const taskId = searchParams.get('taskId');
        const commentId = searchParams.get('commentId');

        if (!taskId || tasks.length === 0) return;

        const task = tasks.find((item) => item._id === taskId);

        if (!task) return;

        setSelectedTask(task);
        setDrawerInitialTab(
            searchParams.get('tab') === 'comments' ? 'comments' : 'activity'
        );
        setTargetCommentId(commentId);
    }, [searchParams, tasks]);

    function handleStatusFilterChange(value: string) {
    setSearchParams((previous) => {
        const updated = new URLSearchParams(previous);

        if (value === 'all') {
        updated.delete('status');
        } else {
        updated.set('status', value);
        }

        return updated;
    });
    }

  // Update task
  const updateMutation = useMutation({
    mutationFn: ({
      taskId,
      projectId,
      payload,
    }: {
      taskId: string;
      projectId: string;
      payload: Partial<CreateTaskPayload>;
    }) =>
      taskService.updateTask(
        organizationId!,
        projectId,
        taskId,
        payload,
      ),

    onSuccess: (_data, variables) => {
        refreshTaskRelatedQueries(variables.taskId);
        closeModal();
    },

    onError: () => {
      setErrorMessage(
        'Could not update the task. Please try again.',
      );
    },
  });

  // Delete task
  const deleteMutation = useMutation({
    mutationFn: ({
      taskId,
      projectId,
    }: {
      taskId: string;
      projectId: string;
    }) =>
      taskService.deleteTask(
        organizationId!,
        projectId,
        taskId,
      ),

onSuccess: () => {
  refreshTaskRelatedQueries();
},
  });

  // Update task status from Kanban

    const statusMutation = useMutation({
    mutationFn: ({
        taskId,
        projectId,
        status,
    }: {
        taskId: string;
        projectId: string;
        status: TaskStatus;
    }) =>
        taskService.updateTask(
        organizationId!,
        projectId,
        taskId,
        { status },
        ),

    // 1. Update the UI immediately.
    onMutate: async ({ taskId, status }) => {
        await queryClient.cancelQueries({
        queryKey: tasksQueryKey,
        });

        const previousTasks = queryClient.getQueryData<Task[]>(
        tasksQueryKey,
        );

        queryClient.setQueryData<Task[]>(
        tasksQueryKey,
        (oldTasks) =>
            oldTasks?.map((task) =>
            task._id === taskId
                ? { ...task, status }
                : task,
            ),
        );

        return { previousTasks };
    },

    // 2. Roll back if the API request fails.
    onError: (_error, _variables, context) => {
        if (context?.previousTasks !== undefined) {
        queryClient.setQueryData(
            tasksQueryKey,
            context.previousTasks,
        );
        }

        setErrorMessage(
        'Could not update task status. Please try again.',
        );
    },

    // 3. Refresh related data after the mutation settles.
    onSettled: (_data, _error, variables) => {
        refreshTaskRelatedQueries(variables.taskId);
    },
    });


  // Modal handlers
  function closeModal() {
    setModalOpen(false);
    setEditingTask(null);
    setSelectedProjectId('');
    setErrorMessage('');
    setActiveModalTab('details');
  }

  function openCreateModal() {
    setEditingTask(null);
    setSelectedProjectId('');
    setErrorMessage('');
    setActiveModalTab('details');
    setModalOpen(true);
  }

  function openEditModal(task: Task) {
    setEditingTask(task);
    setSelectedProjectId(getProjectId(task));
    setErrorMessage('');
    setActiveModalTab('details');
    setModalOpen(true);
  }

  // Kanban status handler
  function handleStatusChange(
    taskId: string,
    status: TaskStatus,
  ) {
    const task = tasks.find(
      (item) => item._id === taskId,
    );

    if (!task || statusMutation.isPending) return;

    statusMutation.mutate({
      taskId,
      projectId: getProjectId(task),
      status,
    });
  }

  function handleProjectFilterChange(value: string) {
    setSearchParams((previous) => {
        const updated = new URLSearchParams(previous);

        if (value === 'all') {
        updated.delete('projectId');
        } else {
        updated.set('projectId', value);
        }

        return updated;
    });
    }

  // Create / Edit submission
  async function handleSubmit(values: TaskFormValues) {
    setErrorMessage('');

    const payload: CreateTaskPayload = {
        ...values,
        description: values.description ?? '',
        dueDate: values.dueDate || undefined,
        assigneeId: values.assigneeId || null,
        labelIds: values.labelIds ?? [],
    };

    try {
      if (editingTask) {
        await updateMutation.mutateAsync({
          taskId: editingTask._id,
          projectId: getProjectId(editingTask),
          payload,
        });
      } else {
        if (!selectedProjectId) {
          setErrorMessage('Please select a project.');
          return;
        }

        await createMutation.mutateAsync({
          projectId: selectedProjectId,
          payload,
        });
      }
    } catch {
      // Mutation onError displays the error message.
    }
  }

    // Filter tasks
    const filteredTasks = useMemo(() => {
        return tasks.filter((task) => {
            const searchTerm = search.trim().toLowerCase();

            const matchesAssignee =
                assigneeFilter === 'all' ||
                (assigneeFilter === 'unassigned'
                    ? !task.assigneeId
                    : task.assigneeId !== null &&
                    task.assigneeId !== undefined &&
                    (typeof task.assigneeId === 'string'
                        ? task.assigneeId === assigneeFilter
                        : task.assigneeId._id === assigneeFilter));

            const matchesSearch =
                !searchTerm ||
                task.taskNumber?.toLowerCase().includes(searchTerm) ||
                task.title.toLowerCase().includes(searchTerm) ||
                task.description?.toLowerCase().includes(searchTerm);

            const matchesStatus =
                statusFilter === 'all' ||
                (statusFilter === 'pending'
                    ? task.status !== 'done'
                    : task.status === statusFilter);

            const matchesPriority =
                priorityFilter === 'all' ||
                task.priority === priorityFilter;

            const matchesProject =
                projectFilter === 'all' ||
                getProjectId(task) === projectFilter;

            const matchesLabel =
                labelFilter === 'all' ||
                (Array.isArray(task.labelIds) &&
                    task.labelIds.some(
                    (label) =>
                        typeof label === 'string'
                        ? label === labelFilter
                        : label._id === labelFilter,
                    ));

            return (
                matchesSearch &&
                matchesStatus &&
                matchesPriority &&
                matchesProject &&
                matchesAssignee &&
                matchesLabel
            );
        });
    }, [
        tasks,
        search,
        statusFilter,
        priorityFilter,
        projectFilter,
        assigneeFilter,
        labelFilter
    ]);

    const hasActiveFilters =
    search.trim() !== '' ||
    statusFilter !== 'all' ||
    priorityFilter !== 'all' ||
    projectFilter !== 'all' ||
    assigneeFilter !== 'all' ||
    labelFilter !== 'all';
    
  // Statistics
  const counts = {
    total: tasks.length,

    inProgress: tasks.filter(
      (task) => task.status === 'in_progress',
    ).length,

    completed: tasks.filter(
      (task) => task.status === 'done',
    ).length,
  };

  if (!organizationId) {
    return (
      <p className="rounded-xl border border-amber-200 bg-amber-50 p-5 text-sm text-amber-800">
        No organization associated with this account.
      </p>
    );
  }

  return (
    <div className="space-y-7">

      {/* Header */}
      <section className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h2 className="text-2xl font-bold text-slate-900">
            All Tasks
          </h2>

          <p className="mt-1 text-sm text-slate-500">
            Manage tasks across all your projects.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">

          <button
            onClick={() => setViewMode('list')}
            className={`rounded-xl px-4 py-3 text-sm font-semibold transition ${
              viewMode === 'list'
                ? 'bg-indigo-600 text-white'
                : 'border border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
            }`}
          >
            List
          </button>

          <button
            onClick={() => setViewMode('board')}
            className={`rounded-xl px-4 py-3 text-sm font-semibold transition ${
              viewMode === 'board'
                ? 'bg-indigo-600 text-white'
                : 'border border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
            }`}
          >
            Board
          </button>

          <button
            onClick={openCreateModal}
            className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-4 py-3 text-sm font-semibold text-white hover:bg-indigo-700"
          >
            <Plus size={18} />
            New task
          </button>

        </div>
      </section>

      {/* Statistics */}
      <section className="grid gap-4 sm:grid-cols-3">
        {[
          { label: 'Total tasks', value: counts.total },
          { label: 'In progress', value: counts.inProgress },
          { label: 'Completed', value: counts.completed },
        ].map((stat) => (
          <div
            key={stat.label}
            className="rounded-2xl border border-slate-200 bg-white p-5"
          >
            <p className="text-sm text-slate-500">
              {stat.label}
            </p>

            <h3 className="mt-2 text-2xl font-bold text-slate-900">
              {stat.value}
            </h3>
          </div>
        ))}
      </section>

      {/* Search and filters */}
      <section className="flex flex-col gap-3 sm:flex-row">
        <div className="relative flex-1">
          <Search
            size={18}
            className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
          />

          <input
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Search tasks..."
            className="w-full rounded-xl border border-slate-200 bg-white py-3 pl-10 pr-4 text-sm outline-none focus:border-indigo-500"
          />
        </div>

        <CustomSelect
            value={statusFilter}
            onChange={handleStatusFilterChange}
            options={[
                { value: 'all', label: 'All statuses' },
                { value: 'pending', label: 'Pending tasks' },
                { value: 'todo', label: 'To do' },
                { value: 'in_progress', label: 'In progress' },
                { value: 'in_review', label: 'In review' },
                { value: 'done', label: 'Done' },
            ]}
            ></CustomSelect>

        <CustomSelect
            value={priorityFilter}
            onChange={setPriorityFilter}
            options={[
                { value: 'all', label: 'All priorities' },
                { value: 'low', label: 'Low' },
                { value: 'medium', label: 'Medium' },
                { value: 'high', label: 'High' },
            ]}
            ></CustomSelect>
      
       <CustomSelect
            value={projectFilter}
            onChange={handleProjectFilterChange}
            options={[
                { value: 'all', label: 'All projects' },
                ...projects.map(project => ({
                value: project._id,
                label: project.name,
                })),
            ]}
            className="sm:min-w-[220px] sm:flex-1"
            ></CustomSelect>

        {/* Assignee filter */}
       <CustomSelect
        value={assigneeFilter}
        onChange={setAssigneeFilter}
        options={[
            { value: 'all', label: 'All assignees' },
            { value: 'unassigned', label: 'Unassigned' },
            ...teamMembers.map(member => ({
            value: member.userId._id,
            label: member.userId.fullName,
            })),
        ]}
        ></CustomSelect>

       <CustomSelect
            value={labelFilter}
            onChange={setLabelFilter}
            menuAlign="right"
            options={[
                { value: 'all', label: 'All labels' },
                ...labels.map(label => ({
                value: label._id,
                label: label.name,
                })),
            ]}
            ></CustomSelect>
      </section>

      {/* Filtered task summary */}
      {hasActiveFilters && (
        <div className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-indigo-100 bg-indigo-50/60 px-4 py-3">
          <div>
            <p className="text-sm font-semibold text-slate-800">
              Showing {filteredTasks.length.toLocaleString()} out of{' '}
              {tasks.length.toLocaleString()} tasks
            </p>
            <p className="mt-0.5 text-xs text-slate-500">
              Based on your selected filters
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {[
              {
                label: 'To Do',
                count: filteredTasks.filter((task) => task.status === 'todo').length,
                color: 'text-slate-600',
                dot: 'bg-slate-500',
                bg: 'bg-slate-100',
              },
              {
                label: 'In Progress',
                count: filteredTasks.filter((task) => task.status === 'in_progress').length,
                color: 'text-blue-700',
                dot: 'bg-blue-500',
                bg: 'bg-blue-50',
              },
              {
                label: 'In Review',
                count: filteredTasks.filter((task) => task.status === 'in_review').length,
                color: 'text-amber-700',
                dot: 'bg-amber-500',
                bg: 'bg-amber-50',
              },
              {
                label: 'Completed',
                count: filteredTasks.filter((task) => task.status === 'done').length,
                color: 'text-emerald-700',
                dot: 'bg-emerald-500',
                bg: 'bg-emerald-50',
              },
            ].map((stat) => (
              <div
                key={stat.label}
                className={`inline-flex items-center gap-2 rounded-full px-3 py-2 ${stat.bg}`}
              >
                <span className={`h-2 w-2 rounded-full ${stat.dot}`} />
                <span className="text-xs font-medium text-slate-600">
                  {stat.label}
                </span>
                <span className={`text-sm font-bold tabular-nums ${stat.color}`}>
                  {stat.count.toLocaleString()}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}





      {/* Loading */}
        {tasksLoading && (
        <div className="flex min-h-[350px] flex-col items-center justify-center rounded-2xl border border-slate-200 bg-white">
            <LoaderCircle
            size={38}
            className="animate-spin text-indigo-600"
            />

            <p className="mt-4 text-sm font-semibold text-slate-700">
            Loading tasks
            </p>

            <p className="mt-1 text-xs text-slate-400">
            Fetching your workspace tasks. Please wait...
            </p>
        </div>
        )}

      {/* Error */}
      {tasksError && (
        <p className="rounded-xl bg-rose-50 p-4 text-sm text-rose-700">
          Unable to load tasks. Please try again.
        </p>
      )}

      {/* Empty state */}
      {!tasksLoading &&
        !tasksError &&
        filteredTasks.length === 0 && (
          <div className="rounded-2xl border border-dashed border-slate-300 bg-white py-16 text-center">
            <ListTodo
              className="mx-auto text-slate-400"
              size={36}
            />

            <h3 className="mt-4 font-semibold text-slate-800">
              No tasks found
            </h3>

            <p className="mt-1 text-sm text-slate-500">
              Try changing your filters or create a new task.
            </p>

            <button
              onClick={openCreateModal}
              className="mt-5 text-sm font-semibold text-indigo-600"
            >
              Create a task
            </button>
          </div>
        )}

      {/* List View */}
      {!tasksLoading &&
        !tasksError &&
        viewMode === 'list' &&
        filteredTasks.length > 0 && (
          <section className="space-y-3">

            {filteredTasks.map((task) => (
              <article
                key={task._id}
                onClick={() => openTaskDrawer(task)}
                className="rounded-2xl border border-slate-200 bg-white p-5 transition hover:shadow-sm"
              >
                <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">

                  <div>
                    {task.taskNumber && (
                        <span className="text-xs font-semibold text-gray-500 tracking-wide">
                            {task.taskNumber}
                        </span>
                        )}
                    <h3 className="font-semibold text-slate-900">
                      {task.title}
                    </h3>

                    <p className="mt-1 text-sm text-slate-500">
                      {task.description ||
                        'No description provided.'}
                    </p>

                    {Array.isArray(task.labelIds) && task.labelIds.length > 0 && (
                    <div className="mt-3 flex flex-wrap gap-2">
                        {task.labelIds.map((label) => {
                        if (typeof label === 'string') return null;

                        return (
                            <span
                            key={label._id}
                            className="inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-medium"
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
                    <div className="mt-3 flex items-center gap-2">
                        {task.assigneeId &&
                        typeof task.assigneeId !== 'string' ? (
                            <>
                            <div className="flex h-8 w-8 items-center justify-center rounded-full bg-indigo-100 text-xs font-bold text-indigo-700">
                                {getAssigneeInitials(task)}
                            </div>

                            <div>
                                <p className="text-sm font-medium text-slate-700">
                                {task.assigneeId.fullName}
                                </p>
                                <p className="text-xs text-slate-400">
                                Assigned to
                                </p>
                            </div>
                            </>
                        ) : (
                            <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-medium text-slate-500">
                            Unassigned
                            </span>
                        )}
                    </div>

                    <p className="mt-2 text-xs text-slate-400">
                      Project:{' '}
                      {typeof task.projectId === 'object'
                        ? task.projectId.name
                        : projects.find(
                            (project) =>
                              project._id === task.projectId,
                          )?.name ?? 'Project'}
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-3">
                    <span
                      className={`rounded-full px-3 py-1 text-xs font-semibold capitalize ${
                        statusStyles[task.status]
                      }`}
                    >
                      {task.status.replace('_', ' ')}
                    </span>

                    <span className="text-xs font-semibold capitalize text-slate-600">
                      {task.priority} priority
                    </span>

                    <span className="text-xs text-slate-500">
                      {task.dueDate
                        ? new Date(
                            task.dueDate,
                          ).toLocaleDateString()
                        : 'No deadline'}
                    </span>
                  </div>
                </div>

                {/* Task actions */}
                <div className="mt-4 flex justify-end gap-2 border-t border-slate-100 pt-3">

                  <button
                    onClick={(event) => {
                        event.stopPropagation();
                        openEditModal(task)
                    }}
                    className="inline-flex items-center gap-2 rounded-lg border border-slate-200 px-3 py-2 text-sm text-slate-600 hover:bg-slate-50"
                  >
                    <Pencil size={14} />
                    Edit
                  </button>

                  <button
                    onClick={(event) => {
                        event.stopPropagation();

                        if (window.confirm(`Delete "${task.title}"?`)) {
                            deleteMutation.mutate({
                            taskId: task._id,
                            projectId: getProjectId(task),
                            });
                        }
                    }}
                    disabled={deleteMutation.isPending}
                    className="inline-flex items-center gap-2 rounded-lg border border-rose-100 px-3 py-2 text-sm text-rose-600 hover:bg-rose-50 disabled:opacity-50"
                  >
                    <Trash2 size={14} />
                    Delete
                  </button>

                </div>
              </article>
            ))}

          </section>
        )}

      {/* Kanban Board */}
      {!tasksLoading &&
        !tasksError &&
        viewMode === 'board' && (
          <KanbanBoard
            tasks={filteredTasks}
            onStatusChange={handleStatusChange}
            onEdit={openEditModal}
            onOpen={openTaskDrawer}
          />
        )}

      {/* Create / Edit Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 p-4">

          <div className="max-h-[90vh] w-full max-w-4xl overflow-y-auto rounded-2xl bg-white p-6 shadow-xl">
            {/* Modal header */}
            <div className="mb-6 flex items-start justify-between gap-4">
              <div>
                <h3 className="text-lg font-bold text-slate-900">
                  {editingTask ? 'Task details' : 'Create task'}
                </h3>

                <p className="mt-1 text-sm text-slate-500">
                  {editingTask
                    ? editingTask.title
                    : 'Add the details for your new task.'}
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

            {/* Tabs - only available when editing an existing task */}
            {editingTask && (
              <div className="mb-6 flex gap-2 border-b border-slate-200">
                <button
                  type="button"
                  onClick={() => setActiveModalTab('details')}
                  className={`inline-flex items-center gap-2 border-b-2 px-4 py-3 text-sm font-semibold transition ${
                    activeModalTab === 'details'
                      ? 'border-indigo-600 text-indigo-600'
                      : 'border-transparent text-slate-500 hover:text-slate-800'
                  }`}
                >
                  <Pencil size={16} />
                  Details
                </button>

                <button
                  type="button"
                  onClick={() => setActiveModalTab('activity')}
                  className={`inline-flex items-center gap-2 border-b-2 px-4 py-3 text-sm font-semibold transition ${
                    activeModalTab === 'activity'
                      ? 'border-indigo-600 text-indigo-600'
                      : 'border-transparent text-slate-500 hover:text-slate-800'
                  }`}
                >
                  <History size={16} />
                  Activity
                </button>
              </div>
            )}

            {/* Task details tab */}
            {activeModalTab === 'details' && (
              <>
                {/* Project selection for new tasks */}
                {!editingTask && (
                  <div className="mb-5">
                    <label className="mb-1.5 block text-sm font-medium text-slate-700">
                      Project
                    </label>

                    <CustomSelect
                        value={selectedProjectId}
                        onChange={setSelectedProjectId}
                        disabled={projectsLoading}
                        placeholder="Select a project"
                        options={[
                            { value: '', label: 'Select a project' },
                            ...projects.map((project) => ({
                            value: project._id,
                            label: project.name,
                            })),
                        ]}
                    />
                    {projects.length === 0 && !projectsLoading && (
                      <p className="mt-2 text-xs text-rose-600">
                        Create a project before adding tasks.
                      </p>
                    )}
                  </div>
                )}

                {/* Project information for existing tasks */}
                {editingTask && (
                  <div className="mb-5 rounded-xl bg-slate-50 p-3 text-sm text-slate-600">
                    Project:{' '}
                    {typeof editingTask.projectId === 'object'
                      ? editingTask.projectId.name
                      : projects.find(
                          (project) =>
                            project._id === editingTask.projectId,
                        )?.name ?? 'Project'}
                  </div>
                )}

                {/* Mutation error */}
                {errorMessage && (
                  <p className="mb-4 rounded-lg bg-rose-50 p-3 text-sm text-rose-700">
                    {errorMessage}
                  </p>
                )}

                {/* Reusable task form */}
                <TaskForm
                    key={editingTask?._id ?? 'new'}
                    task={editingTask}
                    teamMembers={teamMembers}
                    labels={labels}
                    labelsLoading={labelsLoading}
                    membersLoading={membersLoading}
                    membersError={membersError}
                    onSubmit={handleSubmit}
                    onCancel={closeModal}
                    isPending={
                        createMutation.isPending ||
                        updateMutation.isPending
                    }
                    />
              </>
            )}

            {/* Activity tab */}
            {editingTask && activeModalTab === 'activity' && (
              <section className="min-h-[420px]">
                <div className="mb-6 flex flex-col gap-1">
                  <h4 className="text-lg font-bold text-slate-900">
                    Activity history
                  </h4>
                  <p className="text-sm text-slate-500">
                    See who changed this task and what was updated.
                  </p>
                </div>

                <div className="rounded-2xl border border-slate-200 bg-slate-50/50 p-5">
                  <TaskActivityTimeline
                    organizationId={organizationId}
                    taskId={editingTask._id}
                  />
                </div>
              </section>
            )}
          </div>
        </div>
      )}

        <TaskDetailsDrawer
            task={selectedTask}
            organizationId={organizationId}
            onClose={closeTaskDrawer}
            teamMembers={teamMembers}
            initialTab={drawerInitialTab}
            targetCommentId={targetCommentId}
        />
    </div>

  );
}

export default TasksPage;
