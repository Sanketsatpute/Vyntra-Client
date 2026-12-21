import api from '../../../services/api';

export type ProjectStatus =
  | 'planning'
  | 'active'
  | 'completed'
  | 'archived';

export type ProjectPriority = 'low' | 'medium' | 'high';

export interface Project {
  _id: string;
  name: string;
  description: string;
  status: ProjectStatus;
  priority: ProjectPriority;
  startDate: string | null;
  dueDate: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface CreateProjectPayload {
  name: string;
  description?: string;
  status?: ProjectStatus;
  priority?: ProjectPriority;
  startDate?: string;
  dueDate?: string;
}

export type ProjectActivityAction =
  | 'created'
  | 'updated'
  | 'status_changed'
  | 'assigned'
  | 'unassigned'
  | 'deleted';

export interface ProjectActivityUser {
  _id: string;
  fullName: string;
  email: string;
}

export interface ProjectActivityTask {
  _id: string;
  title: string;
  status: string;
  taskNumber?: string;
}

export interface ProjectActivity {
  _id: string;
  organizationId: string;
  taskId: ProjectActivityTask;
  performedBy: ProjectActivityUser;
  action: ProjectActivityAction;
  field: string | null;
  oldValue: unknown;
  newValue: unknown;
  createdAt: string;
  updatedAt: string;
}

export type MilestoneStatus =
  | 'upcoming'
  | 'in_progress'
  | 'completed'
  | 'overdue';

export interface Milestone {
  _id: string;
  organizationId: string;
  projectId: string;
  createdBy: string;
  name: string;
  description: string;
  dueDate: string;
  status: MilestoneStatus;
  createdAt: string;
  updatedAt: string;
}

export interface CreateMilestonePayload {
  name: string;
  description?: string;
  dueDate: string;
}

export interface UpdateMilestonePayload {
  name?: string;
  description?: string;
  dueDate?: string;
}

export interface UpdateMilestoneStatusPayload {
  status: 'upcoming' | 'in_progress' | 'completed';
}

export const projectService = {
  async getProjects(organizationId: string): Promise<Project[]> {
    const { data } = await api.get(
      `/organizations/${organizationId}/projects`,
    );

    return data;
  },

  async createProject(
    organizationId: string,
    payload: CreateProjectPayload,
  ): Promise<Project> {
    const { data } = await api.post(
      `/organizations/${organizationId}/projects`,
      payload,
    );

    return data;
  },

  async updateProject(
    organizationId: string,
    projectId: string,
    payload: Partial<CreateProjectPayload>,
  ): Promise<Project> {
    const { data } = await api.patch(
      `/organizations/${organizationId}/projects/${projectId}`,
      payload,
    );

    return data;
  },

  async deleteProject(
    organizationId: string,
    projectId: string,
  ) {
    const { data } = await api.delete(
      `/organizations/${organizationId}/projects/${projectId}`,
    );

    return data;
  },

  async getProject(
    organizationId: string,
    projectId: string,
): Promise<Project> {
    const { data } = await api.get(
        `/organizations/${organizationId}/projects/${projectId}`,
    );

    return data;
    },

    async getMilestones(
    organizationId: string,
    projectId: string,
    ): Promise<Milestone[]> {
    const { data } = await api.get(
        `/organizations/${organizationId}/projects/${projectId}/milestones`,
    );
    return data;
    },

    async createMilestone(
    organizationId: string,
    projectId: string,
    payload: CreateMilestonePayload,
    ): Promise<Milestone> {
    const { data } = await api.post(
        `/organizations/${organizationId}/projects/${projectId}/milestones`,
        payload,
    );
    return data;
    },

    async updateMilestone(
    organizationId: string,
    projectId: string,
    milestoneId: string,
    payload: UpdateMilestonePayload,
    ): Promise<Milestone> {
    const { data } = await api.patch(
        `/organizations/${organizationId}/projects/${projectId}/milestones/${milestoneId}`,
        payload,
    );
    return data;
    },

    async updateMilestoneStatus(
    organizationId: string,
    projectId: string,
    milestoneId: string,
    payload: UpdateMilestoneStatusPayload,
    ): Promise<Milestone> {
    const { data } = await api.patch(
        `/organizations/${organizationId}/projects/${projectId}/milestones/${milestoneId}/status`,
        payload,
    );
    return data;
    },

    async deleteMilestone(
    organizationId: string,
    projectId: string,
    milestoneId: string,
    ): Promise<void> {
    await api.delete(
        `/organizations/${organizationId}/projects/${projectId}/milestones/${milestoneId}`,
    );
    },
};