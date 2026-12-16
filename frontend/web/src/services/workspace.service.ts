import type { ApiResponse } from '@skillbridge/shared';
import type {
  CalendarEventItem,
  Milestone,
  ReviewItem,
  TaskItem,
  WorkspaceFile,
} from '@/types/appTypes';
import {
  apiClient,
  liveApiCall,
  unwrapApiResponse,
  type ServiceResult,
} from '@/services/api';

export const workspaceService = {
  async getMilestones(
    contractId: number,
    fallback: () => Milestone[]
  ): Promise<ServiceResult<Milestone[]>> {
    return liveApiCall(
      async () => {
        const res = await apiClient.get<ApiResponse<Milestone[]>>(
          `/contracts/${contractId}/milestones`,
          { skipGlobalErrorRedirect: true }
        );
        return unwrapApiResponse(res.data);
      },
      fallback
    );
  },

  async getTasks(contractId: number, fallback: () => TaskItem[]): Promise<ServiceResult<TaskItem[]>> {
    return liveApiCall(
      async () => {
        const res = await apiClient.get<ApiResponse<TaskItem[]>>(
          `/contracts/${contractId}/tasks`,
          { skipGlobalErrorRedirect: true }
        );
        return unwrapApiResponse(res.data);
      },
      fallback
    );
  },

  async getWorkspaceFiles(
    contractId: number,
    fallback: () => WorkspaceFile[]
  ): Promise<ServiceResult<WorkspaceFile[]>> {
    return liveApiCall(
      async () => {
        const res = await apiClient.get<ApiResponse<WorkspaceFile[]>>(
          `/contracts/${contractId}/files`,
          { skipGlobalErrorRedirect: true }
        );
        return unwrapApiResponse(res.data);
      },
      fallback
    );
  },

  async getReviews(fallback: () => ReviewItem[]): Promise<ServiceResult<ReviewItem[]>> {
    return liveApiCall(
      async () => {
        const res = await apiClient.get<ApiResponse<ReviewItem[]>>('/reviews', {
          skipGlobalErrorRedirect: true,
        });
        return unwrapApiResponse(res.data);
      },
      fallback
    );
  },

  async getCalendarEvents(
    fallback: () => CalendarEventItem[]
  ): Promise<ServiceResult<CalendarEventItem[]>> {
    return liveApiCall(
      async () => {
        const res = await apiClient.get<ApiResponse<CalendarEventItem[]>>('/calendar/events', {
          skipGlobalErrorRedirect: true,
        });
        return unwrapApiResponse(res.data);
      },
      fallback
    );
  },
};
