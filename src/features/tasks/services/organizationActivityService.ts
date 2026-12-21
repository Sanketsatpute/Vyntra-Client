import api from '../../../services/api';
import type { TaskActivity } from './taskActivityService';

export const organizationActivityService = {
  async getActivities(organizationId: string): Promise<TaskActivity[]> {
    const { data } = await api.get(
      `/organizations/${organizationId}/tasks/activities`,
    );

    return data;
  },
};