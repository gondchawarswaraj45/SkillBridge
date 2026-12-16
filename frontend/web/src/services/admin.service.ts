import type { ApiResponse } from '@skillbridge/shared';
import type {
  DisputeRecord,
  ManagedUser,
  SecurityReport,
  SupportTicket,
} from '@/types/appTypes';
import {
  apiClient,
  liveApiCall,
  unwrapApiResponse,
  type ServiceResult,
} from '@/services/api';

export const adminService = {
  async getManagedUsers(fallback: () => ManagedUser[]): Promise<ServiceResult<ManagedUser[]>> {
    return liveApiCall(
      async () => {
        const res = await apiClient.get<ApiResponse<ManagedUser[]>>('/admin/users', {
          skipGlobalErrorRedirect: true,
        });
        return unwrapApiResponse(res.data);
      },
      fallback
    );
  },

  async getDisputes(fallback: () => DisputeRecord[]): Promise<ServiceResult<DisputeRecord[]>> {
    return liveApiCall(
      async () => {
        const res = await apiClient.get<ApiResponse<DisputeRecord[]>>('/admin/disputes', {
          skipGlobalErrorRedirect: true,
        });
        return unwrapApiResponse(res.data);
      },
      fallback
    );
  },

  async getSecurityReports(
    fallback: () => SecurityReport[]
  ): Promise<ServiceResult<SecurityReport[]>> {
    return liveApiCall(
      async () => {
        const res = await apiClient.get<ApiResponse<SecurityReport[]>>('/admin/reports', {
          skipGlobalErrorRedirect: true,
        });
        return unwrapApiResponse(res.data);
      },
      fallback
    );
  },

  async getSupportTickets(
    fallback: () => SupportTicket[]
  ): Promise<ServiceResult<SupportTicket[]>> {
    return liveApiCall(
      async () => {
        const res = await apiClient.get<ApiResponse<SupportTicket[]>>('/support/tickets', {
          skipGlobalErrorRedirect: true,
        });
        return unwrapApiResponse(res.data);
      },
      fallback
    );
  },
};
