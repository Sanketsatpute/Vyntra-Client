import { useQuery } from '@tanstack/react-query';
import { taskService } from '../services/TaskService';

export const useSubtasks = (
  organizationId: string | undefined,
  projectId: string | undefined,
  taskId: string | undefined,
) => {
  return useQuery({
    queryKey: ['subtasks', organizationId, projectId, taskId],
    queryFn: () =>
      taskService.getSubtasks(
        organizationId!,
        projectId!,
        taskId!,
      ),
    enabled: Boolean(organizationId && projectId && taskId),
  });
};