
import { useMemo, useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import type { ReactNode } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  CalendarDays,
  CheckCircle2,
  Flag,
  CircleDot,
} from 'lucide-react';
import TaskDetailsDrawer from '../../tasks/components/TaskDetailsDrawer';
import { taskService } from '../../tasks/services/TaskService';
import { teamService } from '../../team/services/teamService';
import {
  DndContext,
  PointerSensor,
  useSensor,
  useSensors,
  useDraggable,
  useDroppable,
  type DragEndEvent,
} from '@dnd-kit/core';
import { projectService } from '../../projects/services/projectService';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import type { Task } from '../../tasks/types/task.types';
import type { TeamMember } from '../../team/types/team.types';
import { useAuth } from '../../auth/context/UseAuth';
import { calendarService } from '../services/calendarService';
import type { CalendarEvent } from '../types/calendar.types';
import CustomSelect from '../../../generic/CustomSelect';

const WEEKDAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

type CalendarView = 'month' | 'week' | 'day';

function formatDate(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');

  return `${year}-${month}-${day}`;
}

function getMonthRange(date: Date) {
  const firstDay = new Date(date.getFullYear(), date.getMonth(), 1);
  const lastDay = new Date(date.getFullYear(), date.getMonth() + 1, 0);

  return {
    startDate: formatDate(firstDay),
    endDate: formatDate(lastDay),
  };
}

function getWeekRange(date: Date) {
  const day = date.getDay();
  const mondayOffset = day === 0 ? -6 : 1 - day;

  const monday = new Date(
    date.getFullYear(),
    date.getMonth(),
    date.getDate() + mondayOffset,
  );

  const sunday = new Date(
    monday.getFullYear(),
    monday.getMonth(),
    monday.getDate() + 6,
  );

  return {
    startDate: formatDate(monday),
    endDate: formatDate(sunday),
  };
}

function getDayRange(date: Date) {
  const day = formatDate(date);

  return {
    startDate: day,
    endDate: day,
  };
}

function getCalendarDays(date: Date): Date[] {
  const firstDay = new Date(date.getFullYear(), date.getMonth(), 1);
  const lastDay = new Date(date.getFullYear(), date.getMonth() + 1, 0);

  // Monday-first calendar.
  const startingOffset = (firstDay.getDay() + 6) % 7;
  const totalDays = Math.ceil(
    (startingOffset + lastDay.getDate()) / 7,
  ) * 7;

  return Array.from({ length: totalDays }, (_, index) => {
    return new Date(
      date.getFullYear(),
      date.getMonth(),
      index - startingOffset + 1,
    );
  });
}

function getEventDate(event: CalendarEvent): string {
  return formatDate(new Date(event.date));
}

function isTaskEvent(
  event: CalendarEvent,
): event is Extract<CalendarEvent, { type: 'task' }> {
  return event.type === 'task';
}

function getEventStyles(event: CalendarEvent) {
  if (event.type === 'milestone') {
    return 'border-violet-200 bg-violet-50 text-violet-700';
  }

  switch (event.status) {
    case 'done':
      return 'border-emerald-200 bg-emerald-50 text-emerald-700';

    case 'in_progress':
      return 'border-blue-200 bg-blue-50 text-blue-700';

    case 'in_review':
      return 'border-amber-200 bg-amber-50 text-amber-700';

    default:
      return 'border-slate-200 bg-slate-50 text-slate-700';
  }
}


function DroppableCalendarDay({
  date,
  children,
  className,
}: {
  date: string;
  children: React.ReactNode;
  className?: string;
}) {
  const { setNodeRef, isOver } = useDroppable({
    id: `date-${date}`,
    data: { date },
  });

  return (
    <div
      ref={setNodeRef}
      className={`${className ?? ''} ${
        isOver ? 'bg-indigo-50 ring-2 ring-inset ring-indigo-400' : ''
      }`}
    >
      {children}
    </div>
  );
}

function DraggableCalendarEvent({
  event,
  onClick,
}: {
  event: CalendarEvent;
  onClick: (event: CalendarEvent) => void;
}) {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    isDragging,
  } = useDraggable({
    id: `event-${event.type}-${event.id}`,
    data: { event },
  });

  const style = transform
    ? {
        transform: `translate3d(${transform.x}px, ${transform.y}px, 0)`,
      }
    : undefined;

  return (
    <button
      ref={setNodeRef}
      type="button"
      style={style}
      onClick={() => {
        if (!isDragging) onClick(event);
      }}
      {...listeners}
      {...attributes}
      className={`block w-full cursor-grab truncate rounded-md border px-2 py-1.5 text-left text-[10px] font-medium transition hover:shadow-sm active:cursor-grabbing sm:text-xs ${
        isDragging ? 'z-50 opacity-40' : ''
      } ${getEventStyles(event)}`}
    >
      <span className="hidden sm:inline">
        {event.type === 'milestone' ? '◆ ' : '● '}
      </span>
      {event.title}
    </button>
  );
}

function CalendarPage() {
  const { organizationId } = useAuth();

  const queryClient = useQueryClient();

const sensors = useSensors(
  useSensor(PointerSensor, {
    activationConstraint: {
      distance: 8,
    },
  }),
);

  const [currentDate, setCurrentDate] = useState(() => new Date());
  const [viewMode, setViewMode] = useState<CalendarView>('month');
  const [selectedProject, setSelectedProject] = useState('all');
const [selectedAssignee, setSelectedAssignee] = useState('all');
const [selectedStatus, setSelectedStatus] = useState('all');
const [selectedPriority, setSelectedPriority] = useState('all');

const [showTasks, setShowTasks] = useState(true);
const [showMilestones, setShowMilestones] = useState(true);
  const [selectedTask, setSelectedTask] = useState<Task | null>(null);

    const [selectedMilestone, setSelectedMilestone] = useState<
    Extract<CalendarEvent, { type: 'milestone' }> | null
    >(null);

    const tasksQuery = useQuery({
    queryKey: ['calendar-tasks', organizationId],
    queryFn: () => taskService.getAllTasks(organizationId!),
    enabled: Boolean(organizationId),
    });

    const teamMembersQuery = useQuery({
    queryKey: ['team-members', organizationId],
    queryFn: () => teamService.getMembers(organizationId!),
    enabled: Boolean(organizationId),
    });

    const projectsQuery = useQuery({
    queryKey: ['calendar-projects', organizationId],
    queryFn: () => projectService.getProjects(organizationId!),
    enabled: Boolean(organizationId),
    });

    const teamMembers: TeamMember[] = teamMembersQuery.data ?? [];

  const today = formatDate(new Date());

  // Determine API date range based on selected calendar view.
  const dateRange = useMemo(() => {
    if (viewMode === 'day') {
      return getDayRange(currentDate);
    }

    if (viewMode === 'week') {
      return getWeekRange(currentDate);
    }

    return getMonthRange(currentDate);
  }, [currentDate, viewMode]);

  // Generate visible calendar dates.
  const calendarDays = useMemo(() => {
    if (viewMode === 'day') {
      return [currentDate];
    }

    if (viewMode === 'week') {
      const { startDate } = getWeekRange(currentDate);
      const monday = new Date(`${startDate}T00:00:00`);

      return Array.from({ length: 7 }, (_, index) =>
        new Date(
          monday.getFullYear(),
          monday.getMonth(),
          monday.getDate() + index,
        ),
      );
    }

    return getCalendarDays(currentDate);
  }, [currentDate, viewMode]);

  // Fetch calendar events.
  const calendarQuery = useQuery({
    queryKey: [
      'calendar',
      organizationId,
      dateRange.startDate,
      dateRange.endDate,
    ],
    queryFn: () =>
      calendarService.getEvents(organizationId!, dateRange),
    enabled: Boolean(organizationId),
  });

    const rescheduleMutation = useMutation({
    mutationFn: async ({
        event,
        newDate,
    }: {
        event: CalendarEvent;
        newDate: string;
    }) => {
        if (!event.project?.id) {
        throw new Error('Project information is missing.');
        }

        const dueDate = `${newDate}T00:00:00.000Z`;

        if (event.type === 'task') {
        return taskService.updateTask(
            organizationId!,
            event.project.id,
            event.id,
            { dueDate },
        );
        }

        return projectService.updateMilestone(
        organizationId!,
        event.project.id,
        event.id,
        { dueDate },
        );
    },

    onMutate: async ({ event, newDate }) => {
        await queryClient.cancelQueries({
        queryKey: ['calendar', organizationId],
        });

        const previousQueries = queryClient.getQueriesData({
        queryKey: ['calendar', organizationId],
        });

        queryClient.setQueriesData(
        { queryKey: ['calendar', organizationId] },
        (oldData: typeof calendarQuery.data) => {
            if (!oldData) return oldData;

            return {
            ...oldData,
            events: oldData.events.map((item) =>
                item.id === event.id && item.type === event.type
                ? { ...item, date: newDate }
                : item,
            ),
            };
        },
        );

        return { previousQueries };
    },

    onError: (_error, _variables, context) => {
        context?.previousQueries.forEach(([key, data]) => {
        queryClient.setQueryData(key, data);
        });
    },

    onSettled: () => {
        queryClient.invalidateQueries({
        queryKey: ['calendar', organizationId],
        });

        queryClient.invalidateQueries({
        queryKey: ['calendar-tasks', organizationId],
        });
    },
    });


  const events = calendarQuery.data?.events ?? [];

    const filteredEvents = useMemo(() => {
    return events.filter((event) => {
        // Event type filter
        if (event.type === 'task' && !showTasks) return false;
        if (event.type === 'milestone' && !showMilestones) return false;

        // Project filter
        if (
        selectedProject !== 'all' &&
        event.project?.id !== selectedProject
        ) {
        return false;
        }

        // Assignee filter (only applicable to tasks)
        if (selectedAssignee !== 'all') {
        if (event.type !== 'task') return false;

        if (selectedAssignee === 'unassigned') {
            if (event.assignee !== null) return false;
        } else if (event.assignee?.id !== selectedAssignee) {
            return false;
        }
        }

        // Status filter
        if (selectedStatus !== 'all' && event.status !== selectedStatus) {
        return false;
        }

        // Priority filter (only applicable to tasks)
        if (
        selectedPriority !== 'all' &&
        (event.type !== 'task' || event.priority !== selectedPriority)
        ) {
        return false;
        }

        return true;
    });
    }, [
    events,
    showTasks,
    showMilestones,
    selectedProject,
    selectedAssignee,
    selectedStatus,
    selectedPriority,
    ]);


  // Group events by date.
    const eventsByDate = useMemo(() => {
    const grouped: Record<string, CalendarEvent[]> = {};

    filteredEvents.forEach((event) => {
        const date = getEventDate(event);

        if (!grouped[date]) {
        grouped[date] = [];
        }

        grouped[date].push(event);
    });

    return grouped;
    }, [filteredEvents]);

  // Events scheduled within the currently selected period.
  const upcomingEvents = useMemo(() => {
    return [...filteredEvents].sort(
      (a, b) =>
        new Date(a.date).getTime() - new Date(b.date).getTime(),
    );
  }, [filteredEvents]);

  // Navigate according to the active view.
  function navigateDate(direction: number) {
    setCurrentDate((previous) => {
      if (viewMode === 'month') {
        return new Date(
          previous.getFullYear(),
          previous.getMonth() + direction,
          1,
        );
      }

      if (viewMode === 'week') {
        return new Date(
          previous.getFullYear(),
          previous.getMonth(),
          previous.getDate() + direction * 7,
        );
      }

      return new Date(
        previous.getFullYear(),
        previous.getMonth(),
        previous.getDate() + direction,
      );
    });
  }

  function handleDragEnd(event: DragEndEvent) {
    const draggedEvent = event.active.data.current?.event as
        | CalendarEvent
        | undefined;

    const targetDate = event.over?.data.current?.date as
        | string
        | undefined;

    if (!draggedEvent || !targetDate) return;

    if (getEventDate(draggedEvent) === targetDate) return;

    rescheduleMutation.mutate({
        event: draggedEvent,
        newDate: targetDate,
    });
    }

  function goToToday() {
    setCurrentDate(new Date());
  }

  // Dynamic heading for each calendar view.
  const calendarHeading = useMemo(() => {
    if (viewMode === 'month') {
      return currentDate.toLocaleDateString('en-US', {
        month: 'long',
        year: 'numeric',
      });
    }

    if (viewMode === 'week') {
      const start = new Date(`${dateRange.startDate}T00:00:00`);
      const end = new Date(`${dateRange.endDate}T00:00:00`);

      return `${start.toLocaleDateString('en-US', {
        day: 'numeric',
        month: 'short',
      })} – ${end.toLocaleDateString('en-US', {
        day: 'numeric',
        month: 'short',
        year: 'numeric',
      })}`;
    }

    return currentDate.toLocaleDateString('en-US', {
      weekday: 'long',
      day: 'numeric',
      month: 'long',
      year: 'numeric',
    });
  }, [currentDate, dateRange, viewMode]);

  function handleEventClick(event: CalendarEvent) {
    if (event.type === 'task') {
        const task = tasksQuery.data?.find(
        (item) => item._id === event.id,
        );

        if (task) {
        setSelectedTask(task);
        }

        return;
    }

    setSelectedMilestone(event);
    }

    function closeTaskDrawer() {
    setSelectedTask(null);
    }

    function closeMilestoneModal() {
    setSelectedMilestone(null);
  }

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
          <h1 className="text-2xl font-bold text-slate-900">
            Calendar
          </h1>

          <p className="mt-1 text-sm text-slate-500">
            View your organization's tasks and milestones.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={goToToday}
            className="rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-600 hover:bg-slate-50"
          >
            Today
          </button>

          {/* View selector */}
          <div className="flex rounded-xl border border-slate-200 bg-white p-1">
            {(['month', 'week', 'day'] as const).map((view) => (
              <button
                key={view}
                type="button"
                onClick={() => setViewMode(view)}
                className={`rounded-lg px-3 py-2 text-sm font-medium capitalize transition ${
                  viewMode === view
                    ? 'bg-indigo-600 text-white'
                    : 'text-slate-600 hover:bg-slate-50'
                }`}
              >
                {view}
              </button>
            ))}
          </div>

          {/* Previous period */}
          <button
            type="button"
            onClick={() => navigateDate(-1)}
            aria-label={`Previous ${viewMode}`}
            className="rounded-xl border border-slate-200 bg-white p-2.5 text-slate-600 hover:bg-slate-50"
          >
            <ChevronLeft size={18} />
          </button>

          {/* Next period */}
          <button
            type="button"
            onClick={() => navigateDate(1)}
            aria-label={`Next ${viewMode}`}
            className="rounded-xl border border-slate-200 bg-white p-2.5 text-slate-600 hover:bg-slate-50"
          >
            <ChevronRight size={18} />
          </button>
        </div>
      </section>

      {/* Calendar heading and legend */}
      <section className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <h2 className="text-xl font-bold text-slate-800">
          {calendarHeading}
        </h2>

        <div className="flex flex-wrap items-center gap-4 text-xs text-slate-500">
          <span className="flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-full bg-blue-500" />
            Tasks
          </span>

          <span className="flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-full bg-violet-500" />
            Milestones
          </span>
        </div>
      </section>

        {/* Calendar Filters */}
        <section className="rounded-2xl border border-slate-200 bg-white p-4">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
            <div>
            <h3 className="text-sm font-bold text-slate-900">
                Filters
            </h3>
            <p className="mt-1 text-xs text-slate-500">
                Narrow down your calendar events.
            </p>
            </div>

            <button
            type="button"
            onClick={() => {
                setSelectedProject('all');
                setSelectedAssignee('all');
                setSelectedStatus('all');
                setSelectedPriority('all');
                setShowTasks(true);
                setShowMilestones(true);
            }}
            className="text-xs font-semibold text-indigo-600 hover:text-indigo-800"
            >
            Clear filters
            </button>
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {/* Project */}
            <div>
            <label className="mb-1.5 block text-xs font-semibold text-slate-600">
                Project
            </label>

            <CustomSelect
            value={selectedProject}
            onChange={setSelectedProject}
            options={[
                { value: 'all', label: 'All projects' },
                ...(projectsQuery.data ?? []).map((project) => ({
                value: project._id,
                label: project.name,
                })),
            ]}
            />
            </div>

            {/* Assignee */}
            <div>
            <label className="mb-1.5 block text-xs font-semibold text-slate-600">
                Assignee
            </label>

            <CustomSelect
                value={selectedAssignee}
                onChange={setSelectedAssignee}
                options={[
                    { value: 'all', label: 'All team members' },
                    { value: 'unassigned', label: 'Unassigned' },
                    ...teamMembers.map((member) => ({
                    value: member.userId._id,
                    label: member.userId.fullName,
                    })),
                ]}
                />
            </div>

            {/* Status */}
            <div>
            <label className="mb-1.5 block text-xs font-semibold text-slate-600">
                Status
            </label>

            <CustomSelect
            value={selectedStatus}
            onChange={setSelectedStatus}
            options={[
                { value: 'all', label: 'All statuses' },
                { value: 'todo', label: 'To do' },
                { value: 'in_progress', label: 'In progress' },
                { value: 'in_review', label: 'In review' },
                { value: 'done', label: 'Done' },
                { value: 'upcoming', label: 'Upcoming' },
                { value: 'completed', label: 'Completed' },
                { value: 'overdue', label: 'Overdue' },
            ]}
            />
            </div>

            {/* Priority */}
            <div>
            <label className="mb-1.5 block text-xs font-semibold text-slate-600">
                Priority
            </label>

                <CustomSelect
                value={selectedPriority}
                onChange={setSelectedPriority}
                menuAlign="right"
                options={[
                    { value: 'all', label: 'All priorities' },
                    { value: 'low', label: 'Low' },
                    { value: 'medium', label: 'Medium' },
                    { value: 'high', label: 'High' },
                ]}
                />
            </div>
        </div>

        {/* Event type toggles */}
        <div className="mt-4 flex flex-wrap items-center gap-5 border-t border-slate-100 pt-4">
            <label className="flex cursor-pointer items-center gap-2 text-sm text-slate-600">
            <input
                type="checkbox"
                checked={showTasks}
                onChange={(e) => setShowTasks(e.target.checked)}
                className="h-4 w-4 rounded accent-indigo-600"
            />
            Tasks
            </label>

            <label className="flex cursor-pointer items-center gap-2 text-sm text-slate-600">
            <input
                type="checkbox"
                checked={showMilestones}
                onChange={(e) => setShowMilestones(e.target.checked)}
                className="h-4 w-4 rounded accent-violet-600"
            />
            Milestones
            </label>

            <span className="ml-auto text-xs text-slate-400">
            Showing {filteredEvents.length} of {events.length} events
            </span>
        </div>
        </section>


      {/* Loading */}
      {calendarQuery.isLoading && (
        <div className="rounded-2xl border border-slate-200 bg-white p-10 text-center text-sm text-slate-500">
          Loading calendar events...
        </div>
      )}

      {/* Error */}
      {calendarQuery.isError && (
        <div className="rounded-xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-700">
          Unable to load calendar events.

          <button
            type="button"
            onClick={() => calendarQuery.refetch()}
            className="ml-2 font-semibold underline"
          >
            Retry
          </button>
        </div>
      )}

      {!calendarQuery.isLoading && !calendarQuery.isError && (
        <>
          {/* Calendar grid */}
            <DndContext
            sensors={sensors}
            onDragEnd={handleDragEnd}
            >
        <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">

            {/* Weekday headings */}
            <div
                className={`grid border-b border-slate-200 bg-slate-50 ${
                    viewMode === 'day' ? 'grid-cols-1' : 'grid-cols-7'
                }`}
            >
            {viewMode === 'month'
                ? WEEKDAYS.map((day) => (
                    <div
                    key={day}
                    className="px-1 py-3 text-center text-xs font-semibold text-slate-500 sm:px-3"
                    >
                    {day}
                    </div>
                ))
                : calendarDays.map((date) => (
                    <div
                    key={formatDate(date)}
                    className="px-1 py-3 text-center text-xs font-semibold text-slate-500 sm:px-3"
                    >
                    {date.toLocaleDateString('en-US', {
                        weekday: 'short',
                        day: 'numeric',
                    })}
                    </div>
                ))}
            </div>


            {/* Calendar dates */}
            <div
              className={`grid ${
                viewMode === 'day' ? 'grid-cols-1' : 'grid-cols-7'
              }`}
            >
              {calendarDays.map((date) => {
                const dateKey = formatDate(date);

                const isCurrentMonth =
                  date.getMonth() === currentDate.getMonth() &&
                  date.getFullYear() === currentDate.getFullYear();

                const isToday = dateKey === today;
                const dayEvents = eventsByDate[dateKey] ?? [];

                const cellHeight =
                  viewMode === 'day'
                    ? 'min-h-[420px]'
                    : viewMode === 'week'
                      ? 'min-h-64'
                      : 'min-h-28 sm:min-h-36';

                return (
                  <DroppableCalendarDay
                    key={dateKey}
                    date={dateKey}
                    className={`border-b border-r border-slate-100 p-2 sm:p-3 ${cellHeight} ${
                    viewMode === 'month' && !isCurrentMonth
                        ? 'bg-slate-50/70'
                        : ''
                    }`}
                >
                    {/* Date number */}
                    <div className="mb-3 flex justify-center sm:justify-start">
                      <span
                        className={`flex h-8 w-8 items-center justify-center rounded-full text-xs font-semibold ${
                          isToday
                            ? 'bg-indigo-600 text-white'
                            : viewMode === 'month' && !isCurrentMonth
                              ? 'text-slate-300'
                              : 'text-slate-700'
                        }`}
                      >
                        {date.getDate()}
                      </span>
                    </div>

                    {/* Events */}
                    <div className="space-y-1.5">
                        {dayEvents
                        .slice(0, viewMode === 'month' ? 3 : 20)
                        .map((event) => (
                            <DraggableCalendarEvent
                            key={`${event.type}-${event.id}`}
                            event={event}
                            onClick={handleEventClick}
                            />
                        ))}


                      {viewMode === 'month' && dayEvents.length > 3 && (
                        <p className="px-1 text-[10px] font-medium text-slate-400">
                          +{dayEvents.length - 3} more
                        </p>
                      )}

                      {viewMode !== 'month' && dayEvents.length > 20 && (
                        <p className="px-1 text-xs font-medium text-slate-400">
                          +{dayEvents.length - 20} more
                        </p>
                      )}

                      {viewMode === 'day' && dayEvents.length === 0 && (
                        <p className="py-10 text-center text-sm text-slate-400">
                          No events scheduled for this day.
                        </p>
                      )}
                    </div>
                  </DroppableCalendarDay>
                );
              })}
            </div>
          </section>
          </DndContext>

          {/* Events list */}
          <section className="rounded-2xl border border-slate-200 bg-white p-5">
            <div className="mb-5 flex items-center justify-between">
              <div>
                <h3 className="font-bold text-slate-900">
                  {viewMode === 'month'
                    ? 'Upcoming events'
                    : 'Scheduled events'}
                </h3>

                <p className="mt-1 text-xs text-slate-500">
                  Tasks and milestones scheduled during this period.
                </p>
              </div>

              <CalendarDays size={20} className="text-slate-400" />
            </div>

            {upcomingEvents.length === 0 ? (
              <div className="py-8 text-center">
                <CheckCircle2
                  size={28}
                  className="mx-auto text-slate-300"
                />

                <p className="mt-2 text-sm text-slate-500">
                  No events scheduled for this period.
                </p>
              </div>
            ) : (
              <div className="space-y-3">
                {upcomingEvents.map((event) => (
                    <button
                        key={`${event.type}-${event.id}`}
                        type="button"
                        onClick={() => handleEventClick(event)}
                        className="flex w-full items-center gap-3 rounded-xl border border-slate-100 p-3 text-left transition hover:border-indigo-200 hover:bg-slate-50"
                    >
                    <div
                      className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${
                        event.type === 'milestone'
                          ? 'bg-violet-50 text-violet-600'
                          : 'bg-blue-50 text-blue-600'
                      }`}
                    >
                      {event.type === 'milestone' ? (
                        <Flag size={18} />
                      ) : (
                        <CircleDot size={18} />
                      )}
                    </div>

                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-semibold text-slate-800">
                        {event.title}
                      </p>

                      <p className="mt-1 truncate text-xs text-slate-500">
                        {event.project?.name ?? 'Project'} ·{' '}
                        {event.type === 'milestone' ? 'Milestone' : 'Task'}
                      </p>
                    </div>

                    <div className="shrink-0 text-right">
                      <p className="text-xs font-semibold text-slate-700">
                        {new Date(event.date).toLocaleDateString(
                          undefined,
                          {
                            day: 'numeric',
                            month: 'short',
                            year: 'numeric',
                          },
                        )}
                      </p>

                      {isTaskEvent(event) && (
                        <p className="mt-1 text-[10px] capitalize text-slate-400">
                          {event.status.replace('_', ' ')}
                        </p>
                      )}
                    </div>
                  </button>
                ))}
              </div>
            )}
          </section>
        </>
      
      )}

      {/* Task Details Drawer */}
      {selectedTask && (
        <TaskDetailsDrawer
          task={selectedTask}
          organizationId={organizationId}
          onClose={closeTaskDrawer}
          teamMembers={teamMembers}
        />
      )}

      {/* Milestone Details Modal */}
      {selectedMilestone && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4"
          onClick={closeMilestoneModal}
        >
          <div
            className="w-full max-w-lg rounded-2xl bg-white p-6 shadow-xl"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="mb-5 flex items-start justify-between">
              <div className="flex items-center gap-3">
                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-violet-50 text-violet-600">
                  <Flag size={20} />
                </div>

                <div>
                  <p className="text-xs font-semibold uppercase tracking-wide text-violet-600">
                    Milestone
                  </p>
                  <h2 className="text-lg font-bold text-slate-900">
                    {selectedMilestone.title}
                  </h2>
                </div>
              </div>

              <button
                type="button"
                onClick={closeMilestoneModal}
                className="rounded-lg p-2 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
                aria-label="Close milestone details"
              >
                <ChevronRight size={20} className="rotate-45" />
              </button>
            </div>

            <div className="space-y-4">
              <div>
                <p className="text-xs font-medium text-slate-400">
                  Project
                </p>
                <p className="mt-1 text-sm font-semibold text-slate-700">
                  {selectedMilestone.project?.name ?? 'No project'}
                </p>
              </div>

              <div>
                <p className="text-xs font-medium text-slate-400">
                  Due date
                </p>
                <p className="mt-1 text-sm font-semibold text-slate-700">
                  {new Date(selectedMilestone.date).toLocaleDateString(
                    undefined,
                    {
                      day: 'numeric',
                      month: 'long',
                      year: 'numeric',
                    },
                  )}
                </p>
              </div>

              <div>
                <p className="text-xs font-medium text-slate-400">
                  Status
                </p>
                <span className="mt-1 inline-flex rounded-full bg-violet-50 px-3 py-1 text-xs font-semibold capitalize text-violet-700">
                  {selectedMilestone.status.replace('_', ' ')}
                </span>
              </div>
            </div>

            <div className="mt-7 flex justify-end">
              <button
                type="button"
                onClick={closeMilestoneModal}
                className="rounded-xl bg-slate-900 px-5 py-2.5 text-sm font-semibold text-white hover:bg-slate-700"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default CalendarPage;

