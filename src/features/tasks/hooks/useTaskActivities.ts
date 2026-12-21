
import { useQuery } from '@tanstack/react-query';
import { taskActivityService } from '../services/taskActivityService';

export const useTaskActivities = (
  organizationId: string | undefined,
  taskId: string | undefined,
) => {
  return useQuery({
    queryKey: ['task-activities', organizationId, taskId],
    queryFn: () =>
      taskActivityService.getTaskActivities(
        organizationId!,
        taskId!,
      ),
    enabled: Boolean(organizationId && taskId),
  });
};
