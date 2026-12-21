
import api from '../../../services/api';
import type { CalendarResponse } from '../types/calendar.types';

export interface CalendarDateRange {
  startDate: string;
  endDate: string;
}

export const calendarService = {
  async getEvents(
    organizationId: string,
    dateRange: CalendarDateRange,
  ): Promise<CalendarResponse> {
    const { data } = await api.get(
      `/organizations/${organizationId}/calendar`,
      {
        params: dateRange,
      },
    );

    return data;
  },
};
