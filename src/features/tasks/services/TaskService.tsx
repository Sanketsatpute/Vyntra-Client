
import api from '../../../services/api';

import type {
  Task,
  CreateTaskPayload,
} from '../types/task.types';

const getBaseUrl = (organizationId: string, projectId: string) =>
  `/organizations/${organizationId}/projects/${projectId}/tasks`;

export const taskService = {
  async getTasks(
    organizationId: string,
    projectId: string,
  ): Promise<Task[]> {
    const { data } = await api.get(
      getBaseUrl(organizationId, projectId),
    );

    return data;
  },

  async createTask(
    organizationId: string,
    projectId: string,
    payload: CreateTaskPayload,
  ): Promise<Task> {
    const { data } = await api.post(
      getBaseUrl(organizationId, projectId),
      payload,
    );

    return data;
  },

  async updateTask(
    organizationId: string,
    projectId: string,
    taskId: string,
    payload: Partial<CreateTaskPayload>,
  ): Promise<Task> {
    const { data } = await api.patch(
      `${getBaseUrl(organizationId, projectId)}/${taskId}`,
      payload,
    );

    return data;
  },

  async deleteTask(
    organizationId: string,
    projectId: string,
    taskId: string,
  ): Promise<void> {
    await api.delete(
      `${getBaseUrl(organizationId, projectId)}/${taskId}`,
    );
  },

    async getSubtasks(
        organizationId: string,
        projectId: string,
        taskId: string,
    ): Promise<Task[]> {
        const { data } = await api.get(
            `${getBaseUrl(organizationId, projectId)}/${taskId}/subtasks`,
        );

        return data;
    },

    async getAllTasks(organizationId: string): Promise<Task[]> {
        const { data } = await api.get(
            `/organizations/${organizationId}/tasks`,
        );

        return data;
    },

    async getProjectActivities(
        organizationId: string,
        projectId: string,
    ) {
        const { data } = await api.get(
            `/organizations/${organizationId}/projects/${projectId}/tasks/activity`,
        );

        return data;
    },
};
