
import { useQuery } from '@tanstack/react-query';

import { analyticsService } from '../services/analyticsService';
import type { AnalyticsDateRange } from '../types/analytics.types';

export const analyticsKeys = {
  all: ['analytics'] as const,

  overview: (organizationId: string, range: AnalyticsDateRange) =>
    [...analyticsKeys.all, organizationId, 'overview', range] as const,

  projects: (organizationId: string, range: AnalyticsDateRange) =>
    [...analyticsKeys.all, organizationId, 'projects', range] as const,

  tasks: (organizationId: string, range: AnalyticsDateRange) =>
    [...analyticsKeys.all, organizationId, 'tasks', range] as const,

  team: (organizationId: string, range: AnalyticsDateRange) =>
    [...analyticsKeys.all, organizationId, 'team', range] as const,

  completionTrend: (organizationId: string, range: AnalyticsDateRange) =>
    [...analyticsKeys.all, organizationId, 'completion-trend', range] as const,
};

export const useAnalyticsOverview = (
  organizationId: string,
  range: AnalyticsDateRange = {},
) =>
  useQuery({
    queryKey: analyticsKeys.overview(organizationId, range),
    queryFn: () => analyticsService.getOverview(organizationId, range),
    enabled: Boolean(organizationId),
  });

export const useProjectAnalytics = (
  organizationId: string,
  range: AnalyticsDateRange = {},
) =>
  useQuery({
    queryKey: analyticsKeys.projects(organizationId, range),
    queryFn: () => analyticsService.getProjectAnalytics(organizationId, range),
    enabled: Boolean(organizationId),
  });

export const useTaskAnalytics = (
  organizationId: string,
  range: AnalyticsDateRange = {},
) =>
  useQuery({
    queryKey: analyticsKeys.tasks(organizationId, range),
    queryFn: () => analyticsService.getTaskAnalytics(organizationId, range),
    enabled: Boolean(organizationId),
  });

export const useTeamAnalytics = (
  organizationId: string,
  range: AnalyticsDateRange = {},
) =>
  useQuery({
    queryKey: analyticsKeys.team(organizationId, range),
    queryFn: () => analyticsService.getTeamAnalytics(organizationId, range),
    enabled: Boolean(organizationId),
  });

  export const useCompletionTrend = (
  organizationId: string,
  range: AnalyticsDateRange = {},
) =>
  useQuery({
    queryKey: analyticsKeys.completionTrend(organizationId, range),
    queryFn: () =>
      analyticsService.getCompletionTrend(organizationId, range),
    enabled: Boolean(organizationId),
  });