import type { ApiResponse } from '@skillbridge/shared';
import type {
  ContractRecord,
  FreelancerDirectoryItem,
  Job,
  ProposalRecord,
} from '@/types/appTypes';
import {
  apiClient,
  liveApiCall,
  unwrapApiResponse,
  type ServiceResult,
} from '@/services/api';

export const marketplaceService = {
  async getProjects(fallback: () => Job[]): Promise<ServiceResult<Job[]>> {
    return liveApiCall(
      async () => {
        const res = await apiClient.get<ApiResponse<Job[]> | Job[]>('/projects', {
          skipGlobalErrorRedirect: true,
        });
        return unwrapApiResponse(res.data);
      },
      fallback
    );
  },

  async createProject(
    payload: Omit<Job, 'id' | 'postedTime' | 'proposals' | 'matchScore'>,
    fallback: () => Job
  ): Promise<ServiceResult<Job>> {
    return liveApiCall(
      async () => {
        const res = await apiClient.post<ApiResponse<Job>>('/projects', payload, {
          skipGlobalErrorRedirect: true,
        });
        return unwrapApiResponse(res.data);
      },
      fallback
    );
  },

  async updateProject(
    projectId: number,
    patch: Partial<Job>,
    fallback: () => Job
  ): Promise<ServiceResult<Job>> {
    return liveApiCall(
      async () => {
        const res = await apiClient.patch<ApiResponse<Job>>(`/projects/${projectId}`, patch, {
          skipGlobalErrorRedirect: true,
        });
        return unwrapApiResponse(res.data);
      },
      fallback
    );
  },

  async getFreelancers(
    fallback: () => FreelancerDirectoryItem[]
  ): Promise<ServiceResult<FreelancerDirectoryItem[]>> {
    return liveApiCall(
      async () => {
        const res = await apiClient.get<
          ApiResponse<FreelancerDirectoryItem[]> | FreelancerDirectoryItem[]
        >('/freelancers', { skipGlobalErrorRedirect: true });
        return unwrapApiResponse(res.data);
      },
      fallback
    );
  },

  async getProposals(fallback: () => ProposalRecord[]): Promise<ServiceResult<ProposalRecord[]>> {
    return liveApiCall(
      async () => {
        const res = await apiClient.get<ApiResponse<ProposalRecord[]> | ProposalRecord[]>(
          '/proposals',
          { skipGlobalErrorRedirect: true }
        );
        return unwrapApiResponse(res.data);
      },
      fallback
    );
  },

  async submitProposal(
    payload: Omit<ProposalRecord, 'id' | 'submittedAt' | 'status'>,
    fallback: () => ProposalRecord
  ): Promise<ServiceResult<ProposalRecord>> {
    return liveApiCall(
      async () => {
        const res = await apiClient.post<ApiResponse<ProposalRecord>>('/proposals', payload, {
          skipGlobalErrorRedirect: true,
        });
        return unwrapApiResponse(res.data);
      },
      fallback
    );
  },

  async getContracts(fallback: () => ContractRecord[]): Promise<ServiceResult<ContractRecord[]>> {
    return liveApiCall(
      async () => {
        const res = await apiClient.get<ApiResponse<ContractRecord[]> | ContractRecord[]>(
          '/contracts',
          { skipGlobalErrorRedirect: true }
        );
        return unwrapApiResponse(res.data);
      },
      fallback
    );
  },
};
