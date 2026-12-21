import {
  CirclePlus,
  Pencil,
  CheckCircle2,
  UserCheck,
  UserMinus,
  Trash2,
  Clock3,
  RefreshCw,
  AlertCircle,
} from 'lucide-react';

import { useOrganizationActivities } from '../hooks/useOrganizationActivities';
import type {
  TaskActivity,
  TaskActivityAction,
} from '../services/taskActivityService';

interface OrganizationActivityFeedProps {
  organizationId: string | undefined;
}

const activityConfig: Record<
  TaskActivityAction,
  {
    label: string;
    icon: typeof CirclePlus;
    color: string;
    background: string;
  }
> = {
  created: {
    label: 'created a task',
    icon: CirclePlus,
    color: 'text-emerald-600',
    background: 'bg-emerald-50',
  },
  updated: {
    label: 'updated task details',
    icon: Pencil,
    color: 'text-blue-600',
    background: 'bg-blue-50',
  },
  status_changed: {
    label: 'changed task status',
    icon: RefreshCw,
    color: 'text-violet-600',
    background: 'bg-violet-50',
  },
  assigned: {
    label: 'updated task assignment',
    icon: UserCheck,
    color: 'text-indigo-600',
    background: 'bg-indigo-50',
  },
  unassigned: {
    label: 'unassigned a task',
    icon: UserMinus,
    color: 'text-amber-600',
    background: 'bg-amber-50',
  },
  deleted: {
    label: 'deleted a task',
    icon: Trash2,
    color: 'text-rose-600',
    background: 'bg-rose-50',
  },
};

function getTaskTitle(activity: TaskActivity): string {
  if (typeof activity.taskId === 'object' && activity.taskId !== null) {
    return activity.taskId.title;
  }

  if (
    activity.action === 'deleted' &&
    typeof activity.oldValue === 'object' &&
    activity.oldValue !== null &&
    'title' in activity.oldValue
  ) {
    return String(activity.oldValue.title);
  }

  return 'Unavailable task';
}

function formatTime(date: string): string {
  return new Intl.DateTimeFormat('en-IN', {
    day: 'numeric',
    month: 'short',
    hour: 'numeric',
    minute: '2-digit',
  }).format(new Date(date));
}

function OrganizationActivityFeed({
  organizationId,
}: OrganizationActivityFeedProps) {
  const {
    data: activities = [],
    isLoading,
    isError,
    refetch,
  } = useOrganizationActivities(organizationId);

  if (isLoading) {
    return (
      <div className="flex items-center justify-center gap-2 py-10 text-sm text-slate-500">
        <Clock3 size={17} className="animate-pulse" />
        Loading workspace activity...
      </div>
    );
  }

  if (isError) {
    return (
      <div className="py-8 text-center">
        <AlertCircle size={28} className="mx-auto text-rose-400" />

        <p className="mt-3 text-sm text-slate-600">
          Unable to load workspace activity.
        </p>

        <button
          type="button"
          onClick={() => refetch()}
          className="mt-3 text-sm font-semibold text-indigo-600 hover:text-indigo-700"
        >
          Try again
        </button>
      </div>
    );
  }

  if (activities.length === 0) {
    return (
      <div className="py-10 text-center">
        <Clock3 size={32} className="mx-auto text-slate-300" />

        <p className="mt-3 text-sm font-medium text-slate-600">
          No activity yet.
        </p>

        <p className="mt-1 text-xs text-slate-400">
          Your team's recent updates will appear here.
        </p>
      </div>
    );
  }

  return (
    <div className="mt-5">
      <div className="relative space-y-5">
        {activities.map((activity: TaskActivity, index: number) => {
          const config = activityConfig[activity.action];
          const Icon = config.icon;

          return (
            <div key={activity._id} className="relative flex gap-3">
              {index !== activities.length - 1 && (
                <div className="absolute left-[17px] top-9 h-full w-px bg-slate-100" />
              )}

              <div
                className={`relative z-10 flex h-9 w-9 shrink-0 items-center justify-center rounded-full ${config.background} ${config.color}`}
              >
                <Icon size={16} />
              </div>

              <div className="min-w-0 flex-1 pb-1">
                <p className="text-sm leading-5 text-slate-700">
                  <span className="font-semibold text-slate-900">
                    {activity.performedBy?.fullName || 'Unknown user'}
                  </span>{' '}
                  {config.label}
                </p>

                <p className="mt-1 truncate text-sm font-medium text-indigo-600">
                  {getTaskTitle(activity)}
                </p>

                <p className="mt-1 text-xs text-slate-400">
                  {formatTime(activity.createdAt)}
                </p>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

export default OrganizationActivityFeed;