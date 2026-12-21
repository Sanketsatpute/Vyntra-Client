
import { useQuery } from '@tanstack/react-query';
import { useNavigate, useParams } from 'react-router';
import {
  ArrowLeft,
  CalendarDays,
  FolderKanban,
  Flag,
Activity,
  Plus,
  Pencil,
  CheckCircle2,
  UserPlus,
  UserMinus,
  Trash2
} from 'lucide-react';
import { taskService } from '../../tasks/services/TaskService';
import { useAuth } from '../../auth/context/UseAuth';
import { projectService, type ProjectActivity } from '../services/projectService';
import MilestonesSection from '../components/MilestonesSection';

const statusStyles = {
  planning: 'bg-slate-100 text-slate-600',
  active: 'bg-blue-50 text-blue-700',
  completed: 'bg-emerald-50 text-emerald-700',
  archived: 'bg-amber-50 text-amber-700',
};

const priorityStyles = {
  low: 'text-slate-500',
  medium: 'text-amber-600',
  high: 'text-rose-600',
};

function getActivityDetails(activity: ProjectActivity) {
  switch (activity.action) {
    case 'created':
      return {
        label: 'created a task',
        icon: Plus,
        color: 'text-emerald-600 bg-emerald-50',
      };

    case 'updated':
      return {
        label: `updated ${activity.field || 'task details'}`,
        icon: Pencil,
        color: 'text-blue-600 bg-blue-50',
      };

    case 'status_changed':
      return {
        label: `changed status from ${String(activity.oldValue ?? '')} to ${String(activity.newValue ?? '')}`,
        icon: CheckCircle2,
        color: 'text-indigo-600 bg-indigo-50',
      };

    case 'assigned':
      return {
        label: 'assigned a task',
        icon: UserPlus,
        color: 'text-emerald-600 bg-emerald-50',
      };

    case 'unassigned':
      return {
        label: 'removed a task assignment',
        icon: UserMinus,
        color: 'text-amber-600 bg-amber-50',
      };

    case 'deleted':
      return {
        label: 'deleted a task',
        icon: Trash2,
        color: 'text-rose-600 bg-rose-50',
      };

    default:
      return {
        label: 'performed an action',
        icon: Activity,
        color: 'text-slate-600 bg-slate-100',
      };
  }
}

function ProjectDetailsPage() {
  const { projectId } = useParams<{ projectId: string }>();
  const { organizationId } = useAuth();
  const navigate = useNavigate();

  const {
    data: project,
    isLoading,
    isError,
  } = useQuery({
    queryKey: ['project', organizationId, projectId],
    queryFn: () =>
      projectService.getProject(organizationId!, projectId!),
    enabled: Boolean(organizationId && projectId),
  });

  const {
    data: tasks = [],
    isLoading: tasksLoading,
    isError: tasksError,
    } = useQuery({
    queryKey: ['tasks', organizationId, projectId],
    queryFn: () =>
        taskService.getTasks(organizationId!, projectId!),
    enabled: Boolean(organizationId && projectId),
    });

    const {
    data: activities = [],
    isLoading: activitiesLoading,
    isError: activitiesError,
    } = useQuery<ProjectActivity[]>({
    queryKey: ['project-activities', organizationId, projectId],
    queryFn: () =>
        taskService.getProjectActivities(organizationId!, projectId!),
    enabled: Boolean(organizationId && projectId),
    });

    const totalTasks = tasks.length;

    const completedTasks = tasks.filter(
    (task) => task.status === 'done',
    ).length;

    const inProgressTasks = tasks.filter(
    (task) => task.status === 'in_progress',
    ).length;

    const overdueTasks = tasks.filter(
    (task) =>
        task.status !== 'done' &&
        task.dueDate &&
        new Date(task.dueDate).getTime() < new Date().setHours(0, 0, 0, 0),
    ).length;

    const completionPercentage =
    totalTasks > 0
        ? Math.round((completedTasks / totalTasks) * 100)
        : 0;

  if (isLoading) {
    return (
      <div className="py-16 text-center text-sm text-slate-500">
        Loading project details...
      </div>
    );
  }

  if (isError || !project) {
    return (
      <div className="rounded-xl border border-rose-200 bg-rose-50 p-6">
        <p className="text-sm text-rose-700">
          Unable to load project details.
        </p>

        <button
          onClick={() => navigate('/app/projects')}
          className="mt-3 text-sm font-semibold text-indigo-600"
        >
          Back to projects
        </button>
      </div>
    );
  }

  return (

   
    <div className="space-y-7">
      <button
        onClick={() => navigate('/app/projects')}
        className="inline-flex items-center gap-2 text-sm font-medium text-slate-500 hover:text-indigo-600"
      >
        <ArrowLeft size={17} />
        Back to projects
      </button>

      <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-start">
          <div className="flex items-start gap-4">
            <div className="rounded-xl bg-indigo-50 p-3 text-indigo-600">
              <FolderKanban size={26} />
            </div>

            <div>
              <h1 className="text-2xl font-bold text-slate-900">
                {project.name}
              </h1>

              <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-500">
                {project.description || 'No description provided.'}
              </p>
            </div>
          </div>

          <span
            className={`w-fit rounded-full px-3 py-1.5 text-xs font-semibold capitalize ${statusStyles[project.status]}`}
          >
            {project.status}
          </span>
        </div>

        <div className="mt-7 grid gap-5 border-t border-slate-100 pt-6 sm:grid-cols-3">
          <div>
            <div className="flex items-center gap-2 text-xs text-slate-400">
              <Flag size={15} />
              Priority
            </div>

            <p
              className={`mt-2 text-sm font-semibold capitalize ${priorityStyles[project.priority]}`}
            >
              {project.priority}
            </p>
          </div>

          <div>
            <div className="flex items-center gap-2 text-xs text-slate-400">
              <CalendarDays size={15} />
              Start date
            </div>

            <p className="mt-2 text-sm font-semibold text-slate-700">
              {project.startDate
                ? new Date(project.startDate).toLocaleDateString()
                : 'Not specified'}
            </p>
          </div>

          <div>
            <div className="flex items-center gap-2 text-xs text-slate-400">
              <CalendarDays size={15} />
              Due date
            </div>

            <p className="mt-2 text-sm font-semibold text-slate-700">
              {project.dueDate
                ? new Date(project.dueDate).toLocaleDateString()
                : 'No deadline'}
            </p>
          </div>
        </div>
      </section>

        <section className="space-y-5">
        <div>
            <h2 className="text-lg font-bold text-slate-900">
            Project Progress
            </h2>
            <p className="mt-1 text-sm text-slate-500">
            Track your project's task completion and workload.
            </p>
        </div>

        <div className="grid grid-cols-2 gap-4 xl:grid-cols-4">
            {[
            {
                label: 'Total Tasks',
                value: totalTasks,
                color: 'text-indigo-600',
                bg: 'bg-indigo-50',
            },
            {
                label: 'Completed',
                value: completedTasks,
                color: 'text-emerald-600',
                bg: 'bg-emerald-50',
            },
            {
                label: 'In Progress',
                value: inProgressTasks,
                color: 'text-blue-600',
                bg: 'bg-blue-50',
            },
            {
                label: 'Overdue',
                value: overdueTasks,
                color: 'text-rose-600',
                bg: 'bg-rose-50',
            },
            ].map((stat) => (
            <div
                key={stat.label}
                className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"
            >
                <div
                className={`mb-4 flex h-10 w-10 items-center justify-center rounded-xl ${stat.bg}`}
                >
                <FolderKanban size={20} className={stat.color} />
                </div>

                <p className="text-sm text-slate-500">{stat.label}</p>
                <p className={`mt-1 text-2xl font-bold ${stat.color}`}>
                {stat.value}
                </p>
            </div>
            ))}
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <div className="flex items-center justify-between">
            <h3 className="font-semibold text-slate-800">
                Overall Completion
            </h3>

            <span className="text-lg font-bold text-indigo-600">
                {completionPercentage}%
            </span>
            </div>

            <div className="mt-4 h-3 overflow-hidden rounded-full bg-slate-100">
            <div
                className="h-full rounded-full bg-indigo-600 transition-all duration-500"
                style={{ width: `${completionPercentage}%` }}
            />
            </div>

            <p className="mt-2 text-xs text-slate-500">
            {completedTasks} of {totalTasks} tasks completed
            </p>
        </div>
        </section>

         {organizationId && projectId && (
            <MilestonesSection
                organizationId={organizationId}
                projectId={projectId}
            />
            )}

        <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <div className="mb-6 flex items-center justify-between">
                <div>
                <h2 className="text-lg font-bold text-slate-900">
                    Project Activity
                </h2>
                <p className="mt-1 text-sm text-slate-500">
                    Recent updates and actions across this project.
                </p>
                </div>

                <Activity size={21} className="text-indigo-600" />
            </div>

            {activitiesLoading ? (
                <p className="py-8 text-center text-sm text-slate-500">
                Loading project activity...
                </p>
            ) : activitiesError ? (
                <p className="rounded-xl bg-rose-50 p-4 text-sm text-rose-700">
                Unable to load project activity.
                </p>
            ) : activities.length === 0 ? (
                <div className="py-10 text-center">
                <Activity size={30} className="mx-auto text-slate-300" />
                <p className="mt-3 text-sm font-medium text-slate-600">
                    No activity yet
                </p>
                <p className="mt-1 text-xs text-slate-400">
                    Activity will appear here as your team works on this project.
                </p>
                </div>
            ) : (
                <div className="space-y-6">
                {activities.map((activity, index) => {
                    const details = getActivityDetails(activity);
                    const Icon = details.icon;

                    return (
                    <div key={activity._id} className="flex gap-4">
                        <div className="flex flex-col items-center">
                        <div className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full ${details.color}`}>
                            <Icon size={17} />
                        </div>

                        {index !== activities.length - 1 && (
                            <div className="mt-2 w-px flex-1 bg-slate-200" />
                        )}
                        </div>

                        <div className="min-w-0 flex-1 pb-2">
                        <p className="text-sm text-slate-700">
                            <span className="font-semibold text-slate-900">
                            {activity.performedBy?.fullName || 'Unknown user'}
                            </span>{' '}
                            {details.label}
                        </p>

                        <p className="mt-1 truncate text-sm font-medium text-indigo-600">
                            {activity.taskId?.taskNumber
                            ? `${activity.taskId.taskNumber} · `
                            : ''}
                            {activity.taskId?.title || 'Task details unavailable'}
                        </p>

                        <p className="mt-1 text-xs text-slate-400">
                            {new Date(activity.createdAt).toLocaleString()}
                        </p>
                        </div>
                    </div>
                    );
                })}
                </div>
            )}
            </section>
    </div>
  );
}

export default ProjectDetailsPage;
