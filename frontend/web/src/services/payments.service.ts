import type { ApiResponse } from '@skillbridge/shared';
import type { PaymentMethodItem, TransactionItem } from '@/types/appTypes';
import {
  apiClient,
  liveApiCall,
  unwrapApiResponse,
  type ServiceResult,
} from '@/services/api';

export const paymentsService = {
  async getTransactions(
    fallback: () => TransactionItem[]
  ): Promise<ServiceResult<TransactionItem[]>> {
    return liveApiCall(
      async () => {
        const res = await apiClient.get<ApiResponse<TransactionItem[]>>('/payments/transactions', {
          skipGlobalErrorRedirect: true,
        });
        return unwrapApiResponse(res.data);
      },
      fallback
    );
  },

  async getPaymentMethods(
    fallback: () => PaymentMethodItem[]
  ): Promise<ServiceResult<PaymentMethodItem[]>> {
    return liveApiCall(
      async () => {
        const res = await apiClient.get<ApiResponse<PaymentMethodItem[]>>('/payments/methods', {
          skipGlobalErrorRedirect: true,
        });
        return unwrapApiResponse(res.data);
      },
      fallback
    );
  },

  async fundMilestoneEscrow(
    milestoneNum: number,
    amount: number,
    fallback: () => { funded: boolean; referenceId: string }
  ): Promise<ServiceResult<{ funded: boolean; referenceId: string }>> {
    return liveApiCall(
      async () => {
        const res = await apiClient.post<ApiResponse<{ funded: boolean; referenceId: string }>>(
          '/payments/escrow/fund',
          { milestoneNum, amount },
          { skipGlobalErrorRedirect: true }
        );
        return unwrapApiResponse(res.data);
      },
      fallback
    );
  },

  async requestWithdrawal(
    amount: number,
    methodId: string,
    fallback: () => { queued: boolean; payoutId: string }
  ): Promise<ServiceResult<{ queued: boolean; payoutId: string }>> {
    return liveApiCall(
      async () => {
        const res = await apiClient.post<ApiResponse<{ queued: boolean; payoutId: string }>>(
          '/payments/withdrawals',
          { amount, methodId },
          { skipGlobalErrorRedirect: true }
        );
        return unwrapApiResponse(res.data);
      },
      fallback
    );
  },
};
