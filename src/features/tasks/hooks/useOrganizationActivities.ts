import { useQuery } from '@tanstack/react-query';
import { organizationActivityService } from '../services/organizationActivityService';

export const useOrganizationActivities = (
  organizationId: string | undefined,
) => {
  return useQuery({
    queryKey: ['organization-activities', organizationId],
    queryFn: () =>
      organizationActivityService.getActivities(organizationId!),
    enabled: Boolean(organizationId),
  });
};