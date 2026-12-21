
import { useState } from 'react';

import {
  FolderKanban,
  ListTodo,
  CheckCircle2,
  AlertTriangle,
  TrendingUp,
  Users,
  RefreshCw,
  CalendarRange,
  Download,
} from 'lucide-react';
import { useAuth } from '../../auth/context/UseAuth';

import {
  useAnalyticsOverview,
  useProjectAnalytics,
  useTaskAnalytics,
  useTeamAnalytics,
  useCompletionTrend
} from '../hooks/useAnalytics';

import { downloadCsv } from '../utils/csvExport';

import type {
  AnalyticsDateRange,
} from '../types/analytics.types';
import CustomSelect from '../../../generic/CustomSelect';

type DatePreset = 'all' | '7' | '30' | '90' | 'custom';

const statusLabels: Record<string, string> = {
  planning: 'Planning',
  active: 'Active',
  completed: 'Completed',
  archived: 'Archived',
  todo: 'To do',
  in_progress: 'In progress',
  in_review: 'In review',
  done: 'Done',
};

const statusColors: Record<string, string> = {
  planning: 'bg-slate-400',
  active: 'bg-blue-500',
  completed: 'bg-emerald-500',
  archived: 'bg-amber-500',
  todo: 'bg-slate-400',
  in_progress: 'bg-blue-500',
  in_review: 'bg-amber-500',
  done: 'bg-emerald-500',
};

function getDateRange(preset: DatePreset): AnalyticsDateRange {
  if (preset === 'all' || preset === 'custom') {
    return {};
  }

  const end = new Date();
  const start = new Date();

  // Include today in the selected number of calendar days.
  start.setDate(start.getDate() - (Number(preset) - 1));

  const formatDate = (date: Date) => {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');

    return `${year}-${month}-${day}`;
  };

  return {
    startDate: formatDate(start),
    endDate: formatDate(end),
  };
}

function AnalyticsPage() {
  const { organizationId } = useAuth();

  // Date filter state
  const [datePreset, setDatePreset] = useState<DatePreset>('all');
  const [customStartDate, setCustomStartDate] = useState('');
  const [customEndDate, setCustomEndDate] = useState('');
  const [selectedProjectId, setSelectedProjectId] = useState('all');
const [selectedMemberId, setSelectedMemberId] = useState('all');

  const customRangeReady =
    datePreset !== 'custom' ||
    (Boolean(customStartDate) && Boolean(customEndDate));

  const dateRange: AnalyticsDateRange =
    datePreset === 'custom'
      ? customRangeReady
        ? {
            startDate: customStartDate,
            endDate: customEndDate,
          }
        : {}
      : getDateRange(datePreset);

  // Analytics queries
  const overviewQuery = useAnalyticsOverview(
    organizationId ?? '',
    dateRange,
  );

  const projectsQuery = useProjectAnalytics(
    organizationId ?? '',
    dateRange,
  );

  const tasksQuery = useTaskAnalytics(
    organizationId ?? '',
    dateRange,
  );

  const teamQuery = useTeamAnalytics(
    organizationId ?? '',
    dateRange,
  );

  const completionTrendQuery = useCompletionTrend(
    organizationId ?? '',
    dateRange,
    );

  const isLoading =
    overviewQuery.isLoading ||
    projectsQuery.isLoading ||
    tasksQuery.isLoading ||
    teamQuery.isLoading ||
  completionTrendQuery.isLoading;

  const hasError =
    overviewQuery.isError ||
    projectsQuery.isError ||
    tasksQuery.isError ||
    teamQuery.isError ||
  completionTrendQuery.isError;

  // Workspace validation
  if (!organizationId) {
    return (
      <div className="rounded-2xl border border-slate-200 bg-white p-8 text-center">
        <h3 className="font-semibold text-slate-900">
          No workspace selected
        </h3>

        <p className="mt-2 text-sm text-slate-500">
          Select a workspace to view analytics.
        </p>
      </div>
    );
  }

  // Loading state
  if (isLoading) {
    return (
      <div className="rounded-2xl border border-slate-200 bg-white p-10 text-center">
        <RefreshCw
          className="mx-auto animate-spin text-indigo-600"
          size={24}
        />

        <p className="mt-3 text-sm text-slate-500">
          Loading workspace analytics...
        </p>
      </div>
    );
  }

  // Error state
  if (hasError) {
    return (
      <div className="rounded-2xl border border-rose-200 bg-rose-50 p-6">
        <p className="font-semibold text-rose-700">
          Unable to load analytics.
        </p>

        <p className="mt-1 text-sm text-rose-600">
          Please refresh the page and try again.
        </p>

        <button
          onClick={() => {
            overviewQuery.refetch();
            projectsQuery.refetch();
            tasksQuery.refetch();
            teamQuery.refetch();
            completionTrendQuery.refetch();
          }}
          className="mt-4 rounded-lg bg-rose-600 px-4 py-2 text-sm font-medium text-white hover:bg-rose-700"
        >
          Try again
        </button>
      </div>
    );
  }

  const overview:any = overviewQuery.data!;
  const projects = projectsQuery.data ?? [];
  const tasks:any = tasksQuery.data!;
  const team = teamQuery.data ?? [];
  const completionTrend = completionTrendQuery.data ?? [];

  const filteredProjects =
  selectedProjectId === 'all'
    ? projects
    : projects.filter(
        (project) => project._id === selectedProjectId,
      );

const filteredTeam =
  selectedMemberId === 'all'
    ? team
    : team.filter(
        (member) =>
          (member.memberId ?? member.email) === selectedMemberId,
      );

  // Team productivity calculations
const totalAssigned = team.reduce(
  (sum, member) => sum + member.assigned,
  0,
);

const totalTeamCompleted = team.reduce(
  (sum, member) => sum + member.completed,
  0,
);

const averageTeamCompletion = totalAssigned
  ? Math.round((totalTeamCompleted / totalAssigned) * 100)
  : 0;

const maxMemberTasks = Math.max(
  ...team.map((member) => member.assigned),
  1,
);

const mostProductiveMember = [...team].sort(
  (a, b) => b.completed - a.completed,
)[0];

const highestWorkloadMember = [...team].sort(
  (a, b) => b.assigned - a.assigned,
)[0];

const maxCompleted = Math.max(
  ...completionTrend.map((item) => item.completed),
  1,
);

// Chart dimensions
const chartWidth = 700;
const chartHeight = 260;

const chartPadding = {
  top: 15,
  right: 15,
  bottom: 35,
  left: 45,
};

// Keep the Y-axis scale readable.
const yAxisMax = Math.max(
  4,
  Math.ceil(maxCompleted / 4) * 4,
);

const yAxisStep = yAxisMax / 4;

// Calculate chart coordinates
const chartPoints = completionTrend.map((item, index) => {
  const x =
    completionTrend.length === 1
      ? chartPadding.left +
        (chartWidth - chartPadding.left - chartPadding.right) / 2
      : chartPadding.left +
        (index / (completionTrend.length - 1)) *
          (chartWidth - chartPadding.left - chartPadding.right);

  const y =
    chartHeight -
    chartPadding.bottom -
    (item.completed / yAxisMax) *
      (chartHeight - chartPadding.top - chartPadding.bottom);

  return { x, y, ...item };
});

const linePoints = chartPoints
  .map((point) => `${point.x},${point.y}`)
  .join(' ');

const labelInterval = Math.max(
  1,
  Math.ceil(chartPoints.length / 7),
);

// Format date as 20 Dec
const formatChartDate = (date: string) =>
  new Date(`${date}T00:00:00Z`).toLocaleDateString('en-IN', {
    day: '2-digit',
    month: 'short',
    timeZone: 'UTC',
  });

  // KPI cards
  const stats = [
    {
      label: 'Total projects',
      value: overview.projects.total,
      icon: FolderKanban,
      color: 'bg-indigo-50 text-indigo-600',
    },
    {
      label: 'Total tasks',
      value: overview.tasks.total,
      icon: ListTodo,
      color: 'bg-blue-50 text-blue-600',
    },
    {
      label: 'Completed tasks',
      value: overview.tasks.completed,
      icon: CheckCircle2,
      color: 'bg-emerald-50 text-emerald-600',
    },
    {
      label: 'Overdue tasks',
      value: overview.tasks.overdue,
      icon: AlertTriangle,
      color: 'bg-rose-50 text-rose-600',
    },
  ];

  const projectStatuses = [
    'planning',
    'active',
    'completed',
    'archived',
  ];

  const taskStatuses = [
    'todo',
    'in_progress',
    'in_review',
    'done',
  ];

  const priorities = [
    'high',
    'medium',
    'low',
  ];

  // CSV: Project performance
  function exportProjects() {
    downloadCsv(
      'project-performance.csv',
      [
        'Project Name',
        'Status',
        'Priority',
        'Total Tasks',
        'Completed Tasks',
        'Completion Rate',
        'Start Date',
        'Due Date',
      ],
      filteredProjects.map((project) => [
        project.name,
        project.status,
        project.priority,
        project.totalTasks,
        project.completedTasks,
        `${project.completionRate}%`,
        project.startDate,
        project.dueDate,
      ]),
    );
  }

  // CSV: Task analytics
  function exportTasks() {
    const rows: (string | number)[][] = [
      ...Object.entries(tasks.byStatus).map(([status, count]) => [
        'Status',
        statusLabels[status] ?? status,
        count,
      ]),

      ...Object.entries(tasks.byPriority).map(([priority, count]) => [
        'Priority',
        priority,
        count,
      ]),

      [
        'Overdue',
        'Overdue tasks',
        tasks.overdue,
      ],
    ];

    downloadCsv(
      'task-analytics.csv',
      [
        'Category',
        'Type',
        'Count',
      ],
      rows,
    );
  }

  // CSV: Team productivity
  function exportTeam() {
    downloadCsv(
      'team-productivity.csv',
      [
        'Team Member',
        'Email',
        'Role',
        'Assigned Tasks',
        'Completed Tasks',
        'Pending Tasks',
        'Overdue Tasks',
        'Completion Rate',
      ],
      filteredTeam.map((member) => [
        member.fullName,
        member.email,
        member.role,
        member.assigned,
        member.completed,
        member.pending,
        member.overdue,
        `${member.completionRate}%`,
      ]),
    );
  }

  // Reusable status/priority breakdown
  function renderBreakdown(
    values: Record<string, number>,
    keys: string[],
  ) {
    const total = keys.reduce(
      (sum, key) => sum + (values[key] ?? 0),
      0,
    );

    return (
      <div className="space-y-4">
        {keys.map((key) => {
          const value = values[key] ?? 0;

          const percentage = total
            ? (value / total) * 100
            : 0;

          return (
            <div key={key}>
              <div className="mb-2 flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <span
                    className={`h-2.5 w-2.5 rounded-full ${
                      statusColors[key] ?? 'bg-slate-400'
                    }`}
                  />

                  <span className="text-sm text-slate-600">
                    {statusLabels[key] ?? key}
                  </span>
                </div>

                <span className="text-sm font-semibold text-slate-900">
                  {value}
                </span>
              </div>

              <div className="h-2 overflow-hidden rounded-full bg-slate-100">
                <div
                  className={`h-full rounded-full transition-all ${
                    statusColors[key] ?? 'bg-indigo-500'
                  }`}
                  style={{
                    width: `${percentage}%`,
                  }}
                />
              </div>
            </div>
          );
        })}
      </div>
    );
  }

  return (
    <div className="space-y-8">

      {/* Page heading */}

      <section>
        <p className="text-sm text-slate-500">
          Workspace performance
        </p>

        <h2 className="mt-1 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
          Analytics & Reports
        </h2>

        <p className="mt-2 text-sm text-slate-500">
          Get a clear picture of your projects, tasks and team productivity.
        </p>
      </section>

      {/* Reporting period */}

      <section className="flex flex-col gap-4 rounded-2xl border border-slate-200 bg-white p-4">
        <div className="flex items-center gap-2">
          <CalendarRange
            size={19}
            className="text-indigo-600"
          />

          <span className="text-sm font-semibold text-slate-700">
            Reporting period
          </span>
        </div>

        <div className="flex flex-wrap gap-2">
          {[
            { label: 'All time', value: 'all' },
            { label: '7 days', value: '7' },
            { label: '30 days', value: '30' },
            { label: '90 days', value: '90' },
            { label: 'Custom', value: 'custom' },
          ].map((option) => (
            <button
              key={option.value}
              onClick={() => {
                setDatePreset(option.value as DatePreset);
              }}
              className={`rounded-lg px-3 py-2 text-sm font-medium transition ${
                datePreset === option.value
                  ? 'bg-indigo-600 text-white'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              }`}
            >
              {option.label}
            </button>
          ))}
        </div>

        {datePreset === 'custom' && (
          <div className="flex flex-wrap items-center gap-2">
            <input
              type="date"
              value={customStartDate}
              max={customEndDate || undefined}
              onChange={(event) =>
                setCustomStartDate(event.target.value)
              }
              className="rounded-lg border border-slate-200 px-3 py-2 text-sm"
            />

            <span className="text-sm text-slate-400">
              to
            </span>

            <input
              type="date"
              value={customEndDate}
              min={customStartDate || undefined}
              onChange={(event) =>
                setCustomEndDate(event.target.value)
              }
              className="rounded-lg border border-slate-200 px-3 py-2 text-sm"
            />

            {!customRangeReady && (
              <p className="w-full text-xs text-slate-500">
                Select both dates to apply the custom reporting period.
              </p>
            )}
          </div>
        )}
      </section>

      {/* KPI cards */}

      <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {stats.map((stat) => {
          const Icon = stat.icon;

          return (
            <div
              key={stat.label}
              className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"
            >
              <div className={`inline-flex rounded-xl p-3 ${stat.color}`}>
                <Icon size={21} />
              </div>

              <p className="mt-5 text-sm font-medium text-slate-500">
                {stat.label}
              </p>

              <h3 className="mt-1 text-3xl font-bold text-slate-900">
                {stat.value}
              </h3>
            </div>
          );
        })}
      </section>

      {/* Completion rate and project status */}

    {/* Daily task completion trend */}

    <section className="rounded-2xl border border-slate-200 bg-white p-6">
    <div className="mb-6">
        <div className="flex items-center gap-2">
        <TrendingUp size={19} className="text-indigo-600" />

        <h3 className="font-semibold text-slate-900">
            Daily task completion trend
        </h3>
        </div>

        <p className="mt-1 text-sm text-slate-500">
        Number of tasks completed each day during the selected period.
        </p>
    </div>

    {completionTrend.length === 0 ? (
        <div className="py-12 text-center">
        <p className="text-sm font-medium text-slate-600">
            No completion data available.
        </p>
        <p className="mt-1 text-xs text-slate-400">
            Completed tasks will appear here as they are recorded.
        </p>
        </div>
    ) : (
        <>
        <div className="mb-4 flex items-center gap-2">
            <span className="h-2.5 w-2.5 rounded-full bg-indigo-500" />
            <span className="text-xs text-slate-500">
            Completed tasks
            </span>
        </div>

        <div className="w-full overflow-x-auto">
            <svg
  viewBox={`0 0 ${chartWidth} ${chartHeight}`}
  className="h-64 w-full min-w-[500px]"
  preserveAspectRatio="none"
>
  {/* Y-axis grid lines and labels */}
  {[0, 1, 2, 3, 4].map((index) => {
    const value = yAxisMax - index * yAxisStep;

    const y =
      chartPadding.top +
      (index / 4) *
        (chartHeight - chartPadding.top - chartPadding.bottom);

    return (
      <g key={index}>
        <line
          x1={chartPadding.left}
          y1={y}
          x2={chartWidth - chartPadding.right}
          y2={y}
          stroke="#e2e8f0"
          strokeDasharray="4 4"
        />

        <text
          x={chartPadding.left - 10}
          y={y + 4}
          textAnchor="end"
          fontSize="11"
          fill="#64748b"
        >
          {value}
        </text>
      </g>
    );
  })}

  {/* X-axis baseline */}
  <line
    x1={chartPadding.left}
    y1={chartHeight - chartPadding.bottom}
    x2={chartWidth - chartPadding.right}
    y2={chartHeight - chartPadding.bottom}
    stroke="#cbd5e1"
  />

  {/* Completion trend line */}
  {chartPoints.length > 1 && (
    <polyline
      points={linePoints}
      fill="none"
      stroke="#6366f1"
      strokeWidth="3"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  )}

  {/* Data points and tooltips */}
  {chartPoints.map((point, index) => (
    <g key={point.date}>
      <circle
        cx={point.x}
        cy={point.y}
        r="5"
        fill="#6366f1"
        stroke="white"
        strokeWidth="2"
        className="cursor-pointer"
      >
        <title>
          {formatChartDate(point.date)}: {point.completed} tasks completed
        </title>
      </circle>

      {/* Larger invisible hover target */}
      <circle
        cx={point.x}
        cy={point.y}
        r="12"
        fill="transparent"
        className="cursor-pointer"
      >
        <title>
          {formatChartDate(point.date)}: {point.completed} tasks completed
        </title>
      </circle>

      {/* X-axis date labels */}
      {(index % labelInterval === 0 ||
        index === chartPoints.length - 1) && (
        <text
          x={point.x}
          y={chartHeight - 10}
          textAnchor="middle"
          fontSize="11"
          fill="#64748b"
        >
          {formatChartDate(point.date)}
        </text>
      )}
    </g>
  ))}
</svg>
        </div>

        <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-4">
            <div>
            <p className="text-xs text-slate-500">
                Total completed in period
            </p>
            <p className="mt-1 text-2xl font-bold text-slate-900">
                {completionTrend.reduce(
                (total, item) => total + item.completed,
                0,
                )}
            </p>
            </div>

            <div className="text-right">
            <p className="text-xs text-slate-500">
                Active completion days
            </p>
            <p className="mt-1 text-2xl font-bold text-slate-900">
                {completionTrend.length}
            </p>
            </div>
        </div>
        </>
    )}
    </section>
      <section className="grid gap-4 lg:grid-cols-2">

        {/* Overall task completion */}

        <div className="rounded-2xl border border-slate-200 bg-white p-6">
          <div className="flex items-center gap-2">
            <TrendingUp
              size={19}
              className="text-indigo-600"
            />

            <h3 className="font-semibold text-slate-900">
              Overall task completion
            </h3>
          </div>

          <div className="mt-6 flex items-end justify-between">
            <div>
              <h2 className="text-4xl font-bold text-slate-900">
                {overview.tasks.completionRate}%
              </h2>

              <p className="mt-1 text-sm text-slate-500">
                Tasks completed
              </p>
            </div>

            <div className="text-right text-sm text-slate-500">
              <p>
                {overview.tasks.completed} completed
              </p>

              <p>
                {overview.tasks.pending} pending
              </p>
            </div>
          </div>

          <div className="mt-5 h-3 overflow-hidden rounded-full bg-slate-100">
            <div
              className="h-full rounded-full bg-emerald-500 transition-all"
              style={{
                width: `${overview.tasks.completionRate}%`,
              }}
            />
          </div>
        </div>

        {/* Project status */}

        <div className="rounded-2xl border border-slate-200 bg-white p-6">
          <h3 className="mb-6 font-semibold text-slate-900">
            Project status
          </h3>

          {renderBreakdown(
            overview.projects,
            projectStatuses,
          )}
        </div>
      </section>

      {/* Task analytics */}

      <section className="grid gap-4 lg:grid-cols-2">

        {/* Tasks by status */}

        <div className="rounded-2xl border border-slate-200 bg-white p-6">
          <div className="mb-6 flex items-center justify-between gap-3">
            <h3 className="font-semibold text-slate-900">
              Tasks by status
            </h3>

            <button
              onClick={exportTasks}
              className="inline-flex items-center gap-2 rounded-lg border border-slate-200 px-3 py-2 text-sm font-medium text-slate-600 hover:bg-slate-50"
            >
              <Download size={16} />
              Export CSV
            </button>
          </div>

          {renderBreakdown(
            tasks.byStatus,
            taskStatuses,
          )}
        </div>

        {/* Tasks by priority */}

        <div className="rounded-2xl border border-slate-200 bg-white p-6">
          <h3 className="mb-6 font-semibold text-slate-900">
            Tasks by priority
          </h3>

          {renderBreakdown(
            tasks.byPriority,
            priorities,
          )}
        </div>
      </section>

      {/* Project performance */}

      <section className="rounded-2xl border border-slate-200 bg-white p-6">
        <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h3 className="font-semibold text-slate-900">
              Project performance
            </h3>

            <p className="mt-1 text-sm text-slate-500">
              Task completion across your projects.
            </p>
          </div>

            <div className="flex items-center gap-2">
            <CustomSelect
                value={selectedProjectId}
                onChange={setSelectedProjectId}
                options={[
                    { value: 'all', label: 'All projects' },
                    ...projects.map((project) => ({
                    value: project._id,
                    label: project.name,
                    })),
                ]}
                />

            {selectedProjectId !== 'all' && (
                <button
                onClick={() => setSelectedProjectId('all')}
                className="text-sm font-medium text-indigo-600 hover:text-indigo-800"
                >
                Clear
                </button>
            )}
            </div>
          <button
            onClick={exportProjects}
            disabled={filteredProjects.length === 0}
            className="inline-flex items-center gap-2 rounded-lg border border-slate-200 px-3 py-2 text-sm font-medium text-slate-600 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
          >
            <Download size={16} />
            Export CSV
          </button>
        </div>

        {filteredProjects.length === 0 ? (
          <p className="py-8 text-center text-sm text-slate-500">
            No projects available.
          </p>
        ) : (
          <div className="space-y-5">
            {filteredProjects.map((project) => (
              <div key={project._id}>
                <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <p className="text-sm font-semibold text-slate-800">
                      {project.name}
                    </p>

                    <p className="mt-1 text-xs text-slate-500">
                      {statusLabels[project.status]} ·{' '}
                      {project.completedTasks}/{project.totalTasks} tasks
                    </p>
                  </div>

                  <span className="text-sm font-semibold text-slate-900">
                    {project.completionRate}%
                  </span>
                </div>

                <div className="h-2 overflow-hidden rounded-full bg-slate-100">
                  <div
                    className="h-full rounded-full bg-indigo-500 transition-all"
                    style={{
                      width: `${project.completionRate}%`,
                    }}
                  />
                </div>
              </div>
            ))}
          </div>
        )}
      </section>


{/* Team productivity comparison */}

<section className="space-y-6">

  {/* Section heading */}
  <div className="flex items-center gap-2">
    <Users size={20} className="text-indigo-600" />
    <div>
      <h3 className="font-semibold text-slate-900">
        Team productivity
      </h3>
      <p className="mt-1 text-sm text-slate-500">
        Compare task completion and workload across team members.
      </p>
    </div>
  </div>

  {/* Team KPI cards */}
  <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">

    <div className="rounded-2xl border border-slate-200 bg-white p-5">
      <p className="text-sm text-slate-500">Assigned tasks</p>
      <h3 className="mt-2 text-3xl font-bold text-slate-900">
        {totalAssigned}
      </h3>
    </div>

    <div className="rounded-2xl border border-slate-200 bg-white p-5">
      <p className="text-sm text-slate-500">Completed tasks</p>
      <h3 className="mt-2 text-3xl font-bold text-emerald-600">
        {totalTeamCompleted}
      </h3>
    </div>

    <div className="rounded-2xl border border-slate-200 bg-white p-5">
      <p className="text-sm text-slate-500">Team completion rate</p>
      <h3 className="mt-2 text-3xl font-bold text-indigo-600">
        {averageTeamCompletion}%
      </h3>
    </div>

  </div>

  {/* Team insights */}
  <div className="grid gap-4 lg:grid-cols-2">

    <div className="rounded-2xl border border-slate-200 bg-white p-5">
      <p className="text-sm text-slate-500">
        Most completed tasks
      </p>

      {mostProductiveMember ? (
        <>
          <h3 className="mt-2 text-lg font-semibold text-slate-900">
            {mostProductiveMember.fullName}
          </h3>
          <p className="mt-1 text-sm text-emerald-600">
            {mostProductiveMember.completed} tasks completed
          </p>
        </>
      ) : (
        <p className="mt-2 text-sm text-slate-400">
          No team data available.
        </p>
      )}
    </div>

    <div className="rounded-2xl border border-slate-200 bg-white p-5">
      <p className="text-sm text-slate-500">
        Highest assigned workload
      </p>

      {highestWorkloadMember ? (
        <>
          <h3 className="mt-2 text-lg font-semibold text-slate-900">
            {highestWorkloadMember.fullName}
          </h3>
          <p className="mt-1 text-sm text-indigo-600">
            {highestWorkloadMember.assigned} tasks assigned
          </p>
        </>
      ) : (
        <p className="mt-2 text-sm text-slate-400">
          No team data available.
        </p>
      )}
    </div>

  </div>

  {/* Individual productivity comparison */}
  <div className="rounded-2xl border border-slate-200 bg-white p-6">

    <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
      <div>
        <h3 className="font-semibold text-slate-900">
          Individual performance
        </h3>
        <p className="mt-1 text-sm text-slate-500">
          Assigned versus completed tasks by team member.
        </p>
      </div>

        <div className="flex items-center gap-2">
        <CustomSelect
            value={selectedMemberId}
            onChange={setSelectedMemberId}
            options={[
                { value: 'all', label: 'All team members' },
                ...team.map((member) => {
                const memberKey = member.memberId ?? member.email;

                return {
                    value: memberKey,
                    label: member.fullName,
                };
                }),
            ]}
            />

        {selectedMemberId !== 'all' && (
            <button
            onClick={() => setSelectedMemberId('all')}
            className="text-sm font-medium text-indigo-600 hover:text-indigo-800"
            >
            Clear
            </button>
        )}
        </div>
      <button
        onClick={exportTeam}
        disabled={filteredTeam.length === 0}
        className="inline-flex items-center gap-2 rounded-lg border border-slate-200 px-3 py-2 text-sm font-medium text-slate-600 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
      >
        <Download size={16} />
        Export CSV
      </button>
    </div>

    {filteredTeam.length === 0 ? (
      <p className="py-8 text-center text-sm text-slate-500">
        No team members available.
      </p>
    ) : (
      <div className="space-y-7">

        {filteredTeam.map((member) => {
          const workloadPercentage = maxMemberTasks
            ? (member.assigned / maxMemberTasks) * 100
            : 0;

          const completionPercentage = member.assigned
            ? (member.completed / member.assigned) * 100
            : 0;

          return (
            <div key={member.memberId ?? member.email}>

              <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                <div>
                  <p className="text-sm font-semibold text-slate-800">
                    {member.fullName}
                  </p>
                  <p className="text-xs text-slate-500">
                    {member.role}
                  </p>
                </div>

                <div className="text-right">
                  <p className="text-sm font-semibold text-slate-900">
                    {member.completed}/{member.assigned} completed
                  </p>
                  <p className="text-xs text-slate-500">
                    {member.completionRate}% completion
                  </p>
                </div>
              </div>

              {/* Assigned workload */}
              <div className="mb-2">
                <div className="mb-1 flex justify-between text-xs text-slate-500">
                  <span>Assigned workload</span>
                  <span>{member.assigned}</span>
                </div>

                <div className="h-2 overflow-hidden rounded-full bg-slate-100">
                  <div
                    className="h-full rounded-full bg-indigo-400 transition-all"
                    style={{ width: `${workloadPercentage}%` }}
                  />
                </div>
              </div>

              {/* Completed tasks */}
              <div>
                <div className="mb-1 flex justify-between text-xs text-slate-500">
                  <span>Completed</span>
                  <span>{member.completed}</span>
                </div>

                <div className="h-2 overflow-hidden rounded-full bg-slate-100">
                  <div
                    className="h-full rounded-full bg-emerald-500 transition-all"
                    style={{ width: `${completionPercentage}%` }}
                  />
                </div>
              </div>

              <div className="mt-2 flex flex-wrap gap-4 text-xs text-slate-500">
                <span>Pending: {member.pending}</span>
                <span className="text-rose-600">
                  Overdue: {member.overdue}
                </span>
              </div>

            </div>
          );
        })}

      </div>
    )}

  </div>

</section>


    </div>
  );
}

export default AnalyticsPage;
