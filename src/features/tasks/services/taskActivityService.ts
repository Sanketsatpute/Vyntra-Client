
import api from '../../../services/api';

export type TaskActivityAction =
  | 'created'
  | 'updated'
  | 'status_changed'
  | 'assigned'
  | 'unassigned'
  | 'deleted';

export interface TaskActivityUser {
  _id: string;
  fullName: string;
  email: string;
}

export interface TaskActivity {
  _id: string;
  organizationId: string;
  taskId: ActivityTask | string | null;
  performedBy: TaskActivityUser;
  action: TaskActivityAction;
  field: string | null;
  oldValue: unknown;
  newValue: unknown;
  createdAt: string;
  updatedAt: string;
}

export const taskActivityService = {
  async getTaskActivities(
    organizationId: string,
    taskId: string,
  ): Promise<TaskActivity[]> {
    const { data } = await api.get(
      `/organizations/${organizationId}/tasks/${taskId}/activities`,
    );

    return data;
  },
};

export interface ActivityTask {
  _id: string;
  title: string;
  status: string;
  projectId?: {
    _id: string;
    name: string;
  } | string | null;
}