
export interface CalendarProject {
  id: string;
  name: string;
}

export interface CalendarAssignee {
  id: string;
  fullName: string;
  email: string;
}

export interface CalendarTaskEvent {
  id: string;
  type: 'task';
  title: string;
  date: string;
  status: 'todo' | 'in_progress' | 'in_review' | 'done';
  priority: 'low' | 'medium' | 'high';
  project: CalendarProject | null;
  assignee: CalendarAssignee | null;
}

export interface CalendarMilestoneEvent {
  id: string;
  type: 'milestone';
  title: string;
  date: string;
  status: 'upcoming' | 'in_progress' | 'completed' | 'overdue';
  project: CalendarProject | null;
}

export type CalendarEvent =
  | CalendarTaskEvent
  | CalendarMilestoneEvent;

export interface CalendarResponse {
  startDate: string;
  endDate: string;
  total: number;
  events: CalendarEvent[];
}
