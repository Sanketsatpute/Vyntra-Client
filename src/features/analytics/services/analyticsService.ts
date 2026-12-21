
import api from '../../../services/api';

import type {
  AnalyticsOverview,
  ProjectAnalytics,
  TaskAnalytics,
  TeamMemberAnalytics,
  AnalyticsDateRange,
  CompletionTrend,
} from '../types/analytics.types';

export const analyticsService = {
  async getOverview(
    organizationId: string,
    dateRange: AnalyticsDateRange = {},
  ): Promise<AnalyticsOverview> {
    const { data } = await api.get(
      `/organizations/${organizationId}/analytics/overview`,
      { params: dateRange },
    );

    return data;
  },

  async getProjectAnalytics(
    organizationId: string,
    dateRange: AnalyticsDateRange = {},
  ): Promise<ProjectAnalytics[]> {
    const { data } = await api.get(
      `/organizations/${organizationId}/analytics/projects`,
      { params: dateRange },
    );

    return data;
  },

  async getTaskAnalytics(
    organizationId: string,
    dateRange: AnalyticsDateRange = {},
  ): Promise<TaskAnalytics> {
    const { data } = await api.get(
      `/organizations/${organizationId}/analytics/tasks`,
      { params: dateRange },
    );

    return data;
  },

  async getTeamAnalytics(
    organizationId: string,
    dateRange: AnalyticsDateRange = {},
  ): Promise<TeamMemberAnalytics[]> {
    const { data } = await api.get(
      `/organizations/${organizationId}/analytics/team`,
      { params: dateRange },
    );

    return data;
  },

  async getCompletionTrend(
    organizationId: string,
    dateRange: AnalyticsDateRange = {},
    ): Promise<CompletionTrend[]> {
    const { data } = await api.get(
        `/organizations/${organizationId}/analytics/completion-trend`,
        { params: dateRange },
    );

    return data;
    },
};
