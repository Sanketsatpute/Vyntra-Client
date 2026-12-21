
import {
  FolderKanban,
  ListTodo,
  CheckCircle2,
  Clock3,
  ArrowUpRight,
  Plus,
  CalendarDays,
} from 'lucide-react';

import { Link } from 'react-router';
import { useQuery } from '@tanstack/react-query';
import { teamService } from '../../team/services/teamService';
import type { TeamMember } from '../../team/types/team.types';
import { useAuth } from '../../auth/context/UseAuth';
import OrganizationActivityFeed from '../../tasks/components/OrganizationActivityFeed';
import {
  projectService,
  type Project,
} from '../../projects/services/projectService';

import { taskService } from '../../tasks/services/TaskService';

import type { Task } from '../../tasks/types/task.types';

function getProjectId(task: Task): string {
  return typeof task.projectId === 'string'
    ? task.projectId
    : task.projectId._id;
}

function formatDueDate(date: string): string {
  const due = new Date(date);
  const today = new Date();

  today.setHours(0, 0, 0, 0);
  due.setHours(0, 0, 0, 0);

  const diffDays = Math.round(
    (due.getTime() - today.getTime()) / (1000 * 60 * 60 * 24),
  );

  if (diffDays < 0) return `${Math.abs(diffDays)}d overdue`;
  if (diffDays === 0) return 'Today';
  if (diffDays === 1) return 'Tomorrow';

  return new Intl.DateTimeFormat('en-IN', {
    day: 'numeric',
    month: 'short',
  }).format(due);
}

const priorityStyles = {
  high: 'bg-rose-50 text-rose-600',
  medium: 'bg-amber-50 text-amber-700',
  low: 'bg-slate-100 text-slate-600',
};

const projectColors = [
  'bg-indigo-500',
  'bg-emerald-500',
  'bg-amber-500',
  'bg-blue-500',
];

function DashboardPage() {
  const { user, organizationId } = useAuth();

  const projectsQuery = useQuery({
    queryKey: ['projects', organizationId],
    queryFn: () => projectService.getProjects(organizationId!),
    enabled: Boolean(organizationId),
  });

  const tasksQuery = useQuery({
    queryKey: ['tasks', organizationId],
    queryFn: () => taskService.getAllTasks(organizationId!),
    enabled: Boolean(organizationId),
  });

  const teamMembersQuery = useQuery<TeamMember[]>({
    queryKey: ['team-members', organizationId],
    queryFn: () => teamService.getMembers(organizationId!),
    enabled: Boolean(organizationId),
  });
  const projects: Project[] = projectsQuery.data ?? [];
  const tasks: Task[] = tasksQuery.data ?? [];
  const teamMembers: TeamMember[] = teamMembersQuery.data ?? [];

  const teamWorkload = teamMembers.map((member) => {
    const memberTasks = tasks.filter((task) => {
      if (!task.assigneeId) return false;

      const assigneeId =
        typeof task.assigneeId === 'string'
          ? task.assigneeId
          : task.assigneeId._id;

      return assigneeId === member.userId._id;
    });

    const completed = memberTasks.filter(
      (task) => task.status === 'done',
    ).length;

    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const overdue = memberTasks.filter((task) => {
      if (!task.dueDate || task.status === 'done') {
        return false;
      }

      const dueDate = new Date(task.dueDate);
      dueDate.setHours(0, 0, 0, 0);

      return dueDate < today;
    }).length;

    return {
      id: member.userId._id,
      name: member.userId.fullName,
      email: member.userId.email,
      total: memberTasks.length,
      completed,
      pending: memberTasks.length - completed,
      completionRate: memberTasks.length
        ? Math.round((completed / memberTasks.length) * 100)
        : 0,
        overdue,
    };
  });

  const loading = projectsQuery.isLoading || tasksQuery.isLoading;
  const hasError = projectsQuery.isError || tasksQuery.isError;

  const firstName = user?.fullName?.split(' ')[0] || 'there';

  const now = new Date();

  const currentDate = new Intl.DateTimeFormat('en-IN', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  }).format(now);

  const hour = now.getHours();

  const greeting =
    hour < 12
      ? 'Good morning'
      : hour < 17
        ? 'Good afternoon'
        : 'Good evening';

  const completedTasks = tasks.filter(
    (task) => task.status === 'done',
  ).length;

  const inProgressTasks = tasks.filter(
    (task) => task.status === 'in_progress',
  ).length;

  const pendingTasks = tasks.filter(
    (task) => task.status !== 'done',
  ).length;

  const activeProjects = projects.filter(
    (project) => project.status === 'active',
  ).length;

  const completionRate = tasks.length
    ? Math.round((completedTasks / tasks.length) * 100)
    : 0;

  const stats = [
    {
      label: 'Total Projects',
      value: projects.length,
      detail: `${activeProjects} active projects`,
      icon: FolderKanban,
      color: 'bg-indigo-50 text-indigo-600',
      link: '/app/projects',
    },
    {
      label: 'Total Tasks',
      value: tasks.length,
      detail: `${inProgressTasks} currently in progress`,
      icon: ListTodo,
      color: 'bg-blue-50 text-blue-600',
      link: '/app/tasks',
    },
    {
      label: 'Completed',
      value: completedTasks,
      detail: `${completionRate}% completion rate`,
      icon: CheckCircle2,
      color: 'bg-emerald-50 text-emerald-600',
      link: '/app/tasks?status=done',
    },
    {
      label: 'Pending Tasks',
      value: pendingTasks,
      detail: 'Tasks not yet completed',
      icon: Clock3,
      color: 'bg-amber-50 text-amber-600',
      link: '/app/tasks?status=pending',
    },
  ];

  const recentProjects = [...projects]
    .sort(
      (a, b) =>
        new Date(b.createdAt).getTime() -
        new Date(a.createdAt).getTime(),
    )
    .slice(0, 4);

  const upcomingTasks = [...tasks]
    .filter((task) => task.status !== 'done' && task.dueDate)
    .sort(
      (a, b) =>
        new Date(a.dueDate!).getTime() -
        new Date(b.dueDate!).getTime(),
    )
    .slice(0, 5);

  if (!organizationId) {
    return (
      <div className="rounded-2xl border border-slate-200 bg-white p-8 text-center">
        <h3 className="font-semibold text-slate-900">
          No workspace selected
        </h3>
        <p className="mt-2 text-sm text-slate-500">
          Please select or create a workspace to view your dashboard.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-8">

      {/* Page heading */}

      <section className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <p className="text-sm text-slate-500">
            {currentDate}
          </p>

          <h2 className="mt-1 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
            {greeting}, {firstName} 👋
          </h2>

          <p className="mt-2 text-sm text-slate-500">
            Here's what's happening across your workspace.
          </p>
        </div>

        <Link
          to="/app/projects"
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-indigo-600 px-4 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-indigo-700"
        >
          <Plus size={17} />
          Create project
        </Link>
      </section>

      {/* Loading */}

      {loading && (
        <div className="rounded-2xl border border-slate-200 bg-white p-8 text-center">
          <p className="text-sm text-slate-500">
            Loading your workspace data...
          </p>
        </div>
      )}

      {/* Error */}

      {hasError && (
        <div className="rounded-2xl border border-rose-200 bg-rose-50 p-5">
          <p className="text-sm font-medium text-rose-700">
            Unable to load dashboard data.
          </p>
          <p className="mt-1 text-sm text-rose-600">
            Please refresh the page or try again later.
          </p>
        </div>
      )}

      {!loading && !hasError && (
        <>
          {/* Statistics */}

          <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            {stats.map((stat) => {
              const Icon = stat.icon;

              return (
                <Link
                  key={stat.label}
                  to={stat.link}
                  className="group rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition-all duration-200 hover:-translate-y-1 hover:border-indigo-200 hover:shadow-md focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2"
                >
                  <div className="flex items-center justify-between">
                    <div className={`rounded-xl p-3 ${stat.color}`}>
                      <Icon size={21} />
                    </div>

                    <ArrowUpRight
                      size={19}
                      className="text-slate-300 transition-colors group-hover:text-indigo-600"
                    />
                  </div>

                  <p className="mt-5 text-sm font-medium text-slate-500">
                    {stat.label}
                  </p>

                  <h3 className="mt-1 text-3xl font-bold text-slate-900">
                    {stat.value}
                  </h3>

                  <p className="mt-2 text-xs text-slate-500">
                    {stat.detail}
                  </p>
                </Link>
              );
            })}
          </section>

          {/* Team Workload */}
          <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
            <div className="mb-6">
              <h3 className="font-bold text-slate-900">
                Team Workload
              </h3>
              <p className="mt-1 text-sm text-slate-500">
                Track task distribution and completion across your team.
              </p>
            </div>

            {teamMembersQuery.isLoading ? (
              <p className="py-6 text-center text-sm text-slate-500">
                Loading team workload...
              </p>
            ) : teamMembersQuery.isError ? (
              <p className="py-6 text-center text-sm text-rose-600">
                Unable to load team workload.
              </p>
            ) : teamWorkload.length === 0 ? (
              <p className="py-6 text-center text-sm text-slate-500">
                No team members found.
              </p>
            ) : (
              <div className="space-y-5">
                {[...teamWorkload]
                  .sort((a, b) => b.total - a.total)
                  .map((member) => (
                    <div key={member.id}>
                      <div className="mb-2 flex items-center justify-between gap-3">
                        <div className="flex min-w-0 items-center gap-3">
                          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-indigo-100 text-xs font-bold text-indigo-700">
                            {member.name
                              .split(' ')
                              .filter(Boolean)
                              .slice(0, 2)
                              .map((name) => name[0].toUpperCase())
                              .join('')}
                          </div>

                          <div className="min-w-0">
                            <p className="truncate text-sm font-semibold text-slate-800">
                              {member.name}
                            </p>
                            <p className="truncate text-xs text-slate-400">
                              {member.email}
                            </p>
                          </div>
                        </div>

                        <div className="shrink-0 text-right">
                          <p className="text-sm font-semibold text-slate-800">
                            {member.completed}/{member.total}
                          </p>
                          <p className="text-xs text-slate-400">
                            Completed
                          </p>
                        </div>
                      </div>

                      <div className="h-2 overflow-hidden rounded-full bg-slate-100">
                        <div
                          className="h-full rounded-full bg-emerald-500 transition-all duration-300"
                          style={{
                            width: `${member.completionRate}%`,
                          }}
                        />
                      </div>

                      <div className="mt-1.5 flex flex-wrap items-center justify-between gap-2 text-xs">
                        <div className="flex items-center gap-3">
                          <span className="text-slate-400">
                            {member.pending} pending
                          </span>

                          {member.overdue > 0 && (
                            <span className="font-semibold text-rose-600">
                              {member.overdue} overdue
                            </span>
                          )}
                        </div>

                        <span className="text-slate-500">
                          {member.completionRate}% complete
                        </span>
                      </div>
                    </div>
                  ))}
              </div>
            )}
          </section>


          {/* Recent Projects */}

          <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
            <div className="mb-6 flex items-center justify-between">
              <div>
                <h3 className="font-bold text-slate-900">
                  Recent Projects
                </h3>
                <p className="mt-1 text-sm text-slate-500">
                  Track progress across your projects.
                </p>
              </div>

              <Link
                to="/app/projects"
                className="flex items-center gap-1 text-sm font-semibold text-indigo-600 hover:text-indigo-700"
              >
                View all <ArrowUpRight size={16} />
              </Link>
            </div>

            {recentProjects.length === 0 ? (
              <div className="py-8 text-center">
                <FolderKanban
                  size={32}
                  className="mx-auto text-slate-300"
                />

                <p className="mt-3 text-sm text-slate-500">
                  No projects created yet.
                </p>

                <Link
                  to="/app/projects"
                  className="mt-3 inline-block text-sm font-semibold text-indigo-600"
                >
                  Create your first project
                </Link>
              </div>
            ) : (
              <div className="space-y-3">
                {recentProjects.map((project, index) => {
                  const projectTasks = tasks.filter(
                    (task) => getProjectId(task) === project._id,
                  );

                  const completed = projectTasks.filter(
                    (task) => task.status === 'done',
                  ).length;

                  const progress = projectTasks.length
                    ? Math.round(
                        (completed / projectTasks.length) * 100,
                      )
                    : 0;

                  return (
                    <Link
                      key={project._id}
                      to={`/app/tasks?projectId=${project._id}`}
                      aria-label={`View tasks for ${project.name}`}
                      className="group block rounded-xl border border-transparent p-3 transition-all duration-200 hover:border-slate-200 hover:bg-slate-50"
                    >
                      <div className="mb-3 flex flex-col justify-between gap-2 sm:flex-row sm:items-center">
                        <div>
                          <div className="flex items-center gap-2">
                            <h4 className="text-sm font-semibold text-slate-800 transition-colors group-hover:text-indigo-600">
                              {project.name}
                            </h4>

                            <ArrowUpRight
                              size={15}
                              className="text-slate-300 transition-colors group-hover:text-indigo-600"
                            />
                          </div>

                          <p className="mt-1 text-xs text-slate-500">
                            {project.description || 'No description provided'}
                          </p>
                        </div>

                        <div className="flex items-center gap-3">
                          <span className="rounded-full bg-slate-100 px-2.5 py-1 text-xs font-medium capitalize text-slate-600">
                            {project.status}
                          </span>

                          <span className="text-xs text-slate-500">
                            {completed}/{projectTasks.length} tasks
                          </span>
                        </div>
                      </div>

                      <div className="flex items-center gap-3">
                        <div className="h-2 flex-1 overflow-hidden rounded-full bg-slate-100">
                          <div
                            className={`h-full rounded-full ${projectColors[index % projectColors.length]}`}
                            style={{ width: `${progress}%` }}
                          />
                        </div>

                        <span className="w-10 text-right text-xs font-semibold text-slate-600">
                          {progress}%
                        </span>
                      </div>
                    </Link>
                  );
                })}
              </div>
            )}
          </section>

          {/* Upcoming Tasks and Activity */}

          <section className="grid gap-6 xl:grid-cols-3">

            {/* Upcoming Tasks */}

            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6 xl:col-span-2">
              <div className="mb-5 flex items-center justify-between">
                <div>
                  <h3 className="font-bold text-slate-900">
                    Upcoming Tasks
                  </h3>
                  <p className="mt-1 text-sm text-slate-500">
                    Stay on top of your work.
                  </p>
                </div>

                <Link
                  to="/app/tasks"
                  className="text-sm font-semibold text-indigo-600 hover:text-indigo-700"
                >
                  View all
                </Link>
              </div>

              {upcomingTasks.length === 0 ? (
                <div className="py-8 text-center">
                  <CalendarDays
                    size={32}
                    className="mx-auto text-slate-300"
                  />

                  <p className="mt-3 text-sm text-slate-500">
                    No upcoming tasks with due dates.
                  </p>
                </div>
              ) : (
                <div className="divide-y divide-slate-100">
                  {upcomingTasks.map((task) => {
                    const project = projects.find(
                      (item) => item._id === getProjectId(task),
                    );

                    return (
                      <div
                        key={task._id}
                        className="flex flex-col justify-between gap-3 py-4 sm:flex-row sm:items-center"
                      >
                        <div className="flex items-start gap-3">
                          <div className="mt-1 h-4 w-4 rounded border-2 border-slate-300" />

                          <div>
                            <h4 className="text-sm font-semibold text-slate-800">
                              {task.title}
                            </h4>

                            <p className="mt-1 text-xs text-slate-500">
                              {project?.name || 'Project unavailable'}
                            </p>
                          </div>
                        </div>

                        <div className="flex items-center gap-3 pl-7 sm:pl-0">
                          <span
                            className={`rounded-full px-2.5 py-1 text-xs font-medium ${priorityStyles[task.priority]}`}
                          >
                            {task.priority}
                          </span>

                          <span className="w-20 text-right text-xs text-slate-500">
                            {formatDueDate(task.dueDate!)}
                          </span>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

         {/* Workspace Activity */}
          <div className="flex max-h-[480px] flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
            <div className="flex shrink-0 items-center justify-between">
              <div>
                <h3 className="font-bold text-slate-900">
                  Workspace Activity
                </h3>

                <p className="mt-1 text-sm text-slate-500">
                  Recent updates from your team.
                </p>
              </div>

              <div className="rounded-lg bg-indigo-50 p-2 text-indigo-600">
                <Clock3 size={18} />
              </div>
            </div>

            <div className="mt-4 min-h-0 flex-1 overflow-y-auto">
              <OrganizationActivityFeed organizationId={organizationId} />
            </div>
          </div>

          </section>

          <p className="text-center text-xs text-slate-400">
            Showing live data from your workspace.
          </p>
        </>
      )}
    </div>
  );
}

export default DashboardPage;
