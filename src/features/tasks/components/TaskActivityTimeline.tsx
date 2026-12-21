
import {
  CheckCircle2,
  CirclePlus,
  Clock,
  Pencil,
  UserCheck,
  UserMinus,
  Trash2,
  AlertCircle,
} from 'lucide-react';

import { useTaskActivities } from '../hooks/useTaskActivities';
import type {
  TaskActivity,
  TaskActivityAction,
} from '../services/taskActivityService';

interface TaskActivityTimelineProps {
  organizationId: string | undefined;
  taskId: string | undefined;
}

const activityConfig: Record<
  TaskActivityAction,
  { label: string; icon: typeof CirclePlus }
> = {
  created: { label: 'created this task', icon: CirclePlus },
  updated: { label: 'updated', icon: Pencil },
  status_changed: { label: 'changed the status', icon: CheckCircle2 },
  assigned: { label: 'changed the assignee', icon: UserCheck },
  unassigned: { label: 'unassigned this task', icon: UserMinus },
  deleted: { label: 'deleted this task', icon: Trash2 },
};

const formatValue = (value: unknown) => {
  if (value === null || value === undefined || value === '') {
    return 'None';
  }

  if (typeof value === 'object') {
    return JSON.stringify(value);
  }

  return String(value);
};

const formatField = (field: string | null) => {
  if (!field) return '';

  return field
    .replace(/([A-Z])/g, ' $1')
    .replace(/^./, (char) => char.toUpperCase());
};

const TaskActivityTimeline = ({
  organizationId,
  taskId,
}: TaskActivityTimelineProps) => {
  const {
    data: activities = [],
    isLoading,
    isError,
    refetch,
  } = useTaskActivities(organizationId, taskId);

  if (isLoading) {
    return (
      <div className="flex items-center gap-2 py-6 text-sm text-gray-500">
        <Clock size={16} className="animate-spin" />
        Loading activity...
      </div>
    );
  }

  if (isError) {
    return (
      <div className="py-6 text-sm text-red-500">
        <div className="flex items-center gap-2">
          <AlertCircle size={16} />
          Unable to load activity history.
        </div>
        <button
          onClick={() => refetch()}
          className="mt-2 text-sm font-medium underline"
        >
          Try again
        </button>
      </div>
    );
  }

  if (activities.length === 0) {
    return (
      <div className="py-8 text-center text-sm text-gray-500">
        No activity recorded yet.
      </div>
    );
  }

  return (
    <div className="space-y-5">
      {activities.map((activity) => (
        <ActivityItem
          key={activity._id}
          activity={activity}
        />
      ))}
    </div>
  );
};

const ActivityItem = ({
  activity,
}: {
  activity: TaskActivity;
}) => {
  const config = activityConfig[activity.action];
  const Icon = config.icon;

  const date = new Date(activity.createdAt);

  return (
    <div className="flex gap-3">
      <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-gray-100 text-gray-600">
        <Icon size={17} />
      </div>

      <div className="min-w-0 flex-1">
        <p className="text-sm text-gray-800">
          <span className="font-semibold">
            {activity.performedBy?.fullName ?? 'Unknown user'}
          </span>{' '}
          {config.label}
          {activity.action === 'updated' && activity.field
            ? ` ${formatField(activity.field).toLowerCase()}`
            : ''}
        </p>

        {activity.oldValue !== null ||
        activity.newValue !== null ? (
          <p className="mt-1 break-words text-xs text-gray-500">
            {formatValue(activity.oldValue)}
            {' → '}
            {formatValue(activity.newValue)}
          </p>
        ) : null}

        <p className="mt-1 text-xs text-gray-400">
          {date.toLocaleString()}
        </p>
      </div>
    </div>
  );
};

export default TaskActivityTimeline;
