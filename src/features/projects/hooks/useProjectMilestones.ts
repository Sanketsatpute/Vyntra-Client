import {
  useMutation,
  useQuery,
  useQueryClient,
} from '@tanstack/react-query';

import {
  projectService,
  type CreateMilestonePayload,
  type UpdateMilestonePayload,
  type UpdateMilestoneStatusPayload,
} from '../services/projectService';

export function useProjectMilestones(
  organizationId: string,
  projectId: string,
) {
  const queryClient = useQueryClient();

  const queryKey = [
    'project-milestones',
    organizationId,
    projectId,
  ];

  const milestonesQuery = useQuery({
    queryKey,
    queryFn: () =>
      projectService.getMilestones(organizationId, projectId),
    enabled: Boolean(organizationId && projectId),
  });

  const createMutation = useMutation({
    mutationFn: (payload: CreateMilestonePayload) =>
      projectService.createMilestone(
        organizationId,
        projectId,
        payload,
      ),
    onSuccess: () =>
      queryClient.invalidateQueries({ queryKey }),
  });

  const updateMutation = useMutation({
    mutationFn: ({
      milestoneId,
      payload,
    }: {
      milestoneId: string;
      payload: UpdateMilestonePayload;
    }) =>
      projectService.updateMilestone(
        organizationId,
        projectId,
        milestoneId,
        payload,
      ),
    onSuccess: () =>
      queryClient.invalidateQueries({ queryKey }),
  });

  const statusMutation = useMutation({
    mutationFn: ({
      milestoneId,
      payload,
    }: {
      milestoneId: string;
      payload: UpdateMilestoneStatusPayload;
    }) =>
      projectService.updateMilestoneStatus(
        organizationId,
        projectId,
        milestoneId,
        payload,
      ),
    onSuccess: () =>
      queryClient.invalidateQueries({ queryKey }),
  });

  const deleteMutation = useMutation({
    mutationFn: (milestoneId: string) =>
      projectService.deleteMilestone(
        organizationId,
        projectId,
        milestoneId,
      ),
    onSuccess: () =>
      queryClient.invalidateQueries({ queryKey }),
  });

  return {
    milestonesQuery,
    createMutation,
    updateMutation,
    statusMutation,
    deleteMutation,
  };
}