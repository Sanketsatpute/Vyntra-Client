
export type TaskStatus =
  | 'todo'
  | 'in_progress'
  | 'in_review'
  | 'done';

export type TaskPriority = 'low' | 'medium' | 'high';

export interface TaskLabel {
  _id: string;
  name: string;
  color: string;
}

export interface Task {
  _id: string;
  taskNumber?: string;
  title: string;
  description: string;
  organizationId: string;
  projectId: TaskProject | string;
  assigneeId: TaskAssignee | string | null;
  parentTaskId?: string | null;
  labelIds?: TaskLabel[] | string[];
  createdBy: string;
  status: TaskStatus;
  priority: TaskPriority;
  dueDate: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface CreateTaskPayload {
  title: string;
  description?: string;
  status?: TaskStatus;
  priority?: TaskPriority;
  assigneeId?: string | null;
  dueDate?: string;
  parentTaskId?: string;
  labelIds?: string[];
}

export interface TaskProject {
  _id: string;
  name: string;
  status: string;
}

export interface TaskAssignee {
  _id: string;
  fullName: string;
  email: string;
}
