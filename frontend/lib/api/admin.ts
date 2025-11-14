import { apiClient, ApiResponse } from '../api-client';

export interface DashboardStats {
  totalMerchants: number;
  activeMerchants: number;
  pendingApprovals: number;
  rejectedMerchants: number;
  totalTransactions: number;
  transactionVolume: string;
}

export interface MerchantApplication {
  id: string;
  businessName: string;
  businessType: string;
  email: string;
  contactPhone: string;
  address: string;
  bankAccountNumber: string;
  bankName: string;
  status: string;
  submittedAt: string;
  user: {
    email: string;
  };
}

export interface Merchant {
  id: string;
  businessName: string;
  businessType: string;
  balance: string;
  status: string;
  createdAt: string;
  user: {
    email: string;
  };
}

export interface MerchantsResponse {
  merchants: Merchant[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

export interface Transaction {
  id: string;
  merchantId: string;
  type: 'INCOMING' | 'OUTGOING' | 'ADJUSTMENT';
  paymentMethod: 'STRIPE' | 'ALIPAY' | 'UNIONPAY' | 'CRYPTO';
  amount: string;
  status: string;
  createdAt: string;
  merchant: {
    businessName: string;
  };
}

export interface TransactionsResponse {
  transactions: Transaction[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

export interface BalanceAdjustmentDto {
  type: 'ADD' | 'REMOVE';
  amount: number;
  reason: string;
}

export const adminApi = {
  async getDashboardStats(): Promise<DashboardStats> {
    const response = await apiClient.get<ApiResponse<DashboardStats>>('/admin/dashboard/stats');
    if (response.success && response.data) {
      return response.data;
    }
    throw new Error('Failed to get dashboard stats');
  },

  async getApplications(): Promise<MerchantApplication[]> {
    const response = await apiClient.get<ApiResponse<MerchantApplication[]>>('/admin/applications');
    if (response.success && response.data) {
      return response.data;
    }
    throw new Error('Failed to get applications');
  },

  async approveApplication(merchantId: string): Promise<void> {
    const response = await apiClient.post<ApiResponse<any>>(`/admin/applications/${merchantId}/approve`);
    if (!response.success) {
      throw new Error(response.message || 'Failed to approve application');
    }
  },

  async rejectApplication(merchantId: string, reason: string): Promise<void> {
    const response = await apiClient.post<ApiResponse<any>>(`/admin/applications/${merchantId}/reject`, { reason });
    if (!response.success) {
      throw new Error(response.message || 'Failed to reject application');
    }
  },

  async getMerchants(params?: {
    search?: string;
    status?: string;
    page?: number;
    limit?: number;
  }): Promise<MerchantsResponse> {
    const queryParams = new URLSearchParams();
    if (params?.search) queryParams.append('search', params.search);
    if (params?.status) queryParams.append('status', params.status);
    if (params?.page) queryParams.append('page', params.page.toString());
    if (params?.limit) queryParams.append('limit', params.limit.toString());

    const url = `/admin/merchants${queryParams.toString() ? `?${queryParams.toString()}` : ''}`;
    const response = await apiClient.get<ApiResponse<MerchantsResponse>>(url);
    if (response.success && response.data) {
      return response.data;
    }
    throw new Error('Failed to get merchants');
  },

  async getMerchantDetails(merchantId: string): Promise<any> {
    const response = await apiClient.get<ApiResponse<any>>(`/admin/merchants/${merchantId}`);
    if (response.success && response.data) {
      return response.data;
    }
    throw new Error('Failed to get merchant details');
  },

  async adjustBalance(merchantId: string, dto: BalanceAdjustmentDto): Promise<void> {
    const response = await apiClient.post<ApiResponse<any>>(`/admin/merchants/${merchantId}/balance`, dto);
    if (!response.success) {
      throw new Error(response.message || 'Failed to adjust balance');
    }
  },

  async getTransactions(params?: {
    status?: string;
    paymentMethod?: string;
    page?: number;
    limit?: number;
  }): Promise<TransactionsResponse> {
    const queryParams = new URLSearchParams();
    if (params?.status) queryParams.append('status', params.status);
    if (params?.paymentMethod) queryParams.append('paymentMethod', params.paymentMethod);
    if (params?.page) queryParams.append('page', params.page.toString());
    if (params?.limit) queryParams.append('limit', params.limit.toString());

    const url = `/admin/transactions${queryParams.toString() ? `?${queryParams.toString()}` : ''}`;
    const response = await apiClient.get<ApiResponse<TransactionsResponse>>(url);
    if (response.success && response.data) {
      return response.data;
    }
    throw new Error('Failed to get transactions');
  },
};

