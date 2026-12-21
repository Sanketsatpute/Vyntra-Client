
export interface ProjectStatusCounts {
  planning: number;
  active: number;
  completed: number;
  archived: number;
  total: number;
}

export interface TaskOverview {
  total: number;
  completed: number;
  pending: number;
  overdue: number;
  completionRate: number;
}

export interface AnalyticsOverview {
  projects: ProjectStatusCounts;
  tasks: TaskOverview;
}

export interface TaskStatusCounts {
  todo: number;
  in_progress: number;
  in_review: number;
  done: number;
}

export interface TaskPriorityCounts {
  low: number;
  medium: number;
  high: number;
}

export interface TaskAnalytics {
  byStatus: TaskStatusCounts;
  byPriority: TaskPriorityCounts;
  overdue: number;
}

export interface ProjectAnalytics {
  _id: string;
  name: string;
  status: 'planning' | 'active' | 'completed' | 'archived';
  priority: 'low' | 'medium' | 'high';
  startDate: string | null;
  dueDate: string | null;
  createdAt: string;
  totalTasks: number;
  completedTasks: number;
  completionRate: number;
}

export interface TeamMemberAnalytics {
  memberId: string | null;
  fullName: string;
  email: string;
  role: 'owner' | 'admin' | 'member';
  assigned: number;
  completed: number;
  pending: number;
  overdue: number;
  completionRate: number;
}

export interface AnalyticsDateRange {
  startDate?: string;
  endDate?: string;
}

export interface CompletionTrend {
  date: string;
  completed: number;
}