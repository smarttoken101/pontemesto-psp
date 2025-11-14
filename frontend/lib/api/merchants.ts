import { apiClient, ApiResponse } from '../api-client';

export interface MerchantProfile {
  id: string;
  businessName: string;
  businessType: string;
  contactPhone: string;
  address: string;
  balance: string;
  status: string;
  createdAt: string;
}

export interface DashboardStats {
  balance: string;
  businessName: string;
  status: string;
  todayTransactions: number;
  todayVolume: string;
  pendingPayments: number;
  pendingAmount: string;
}

export interface Transaction {
  id: string;
  type: 'INCOMING' | 'OUTGOING' | 'ADJUSTMENT';
  paymentMethod: 'STRIPE' | 'ALIPAY' | 'UNIONPAY' | 'CRYPTO';
  amount: string;
  status: 'PENDING' | 'PROCESSING' | 'COMPLETED' | 'FAILED' | 'REFUNDED';
  createdAt: string;
  description?: string;
}

export interface TransactionsResponse {
  transactions: Transaction[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

export const merchantsApi = {
  async getProfile(): Promise<MerchantProfile> {
    const response = await apiClient.get<ApiResponse<MerchantProfile>>('/merchants/me');
    if (response.success && response.data) {
      return response.data;
    }
    throw new Error('Failed to get merchant profile');
  },

  async getDashboard(): Promise<DashboardStats> {
    const response = await apiClient.get<ApiResponse<DashboardStats>>('/merchants/me/dashboard');
    if (response.success && response.data) {
      return response.data;
    }
    throw new Error('Failed to get dashboard stats');
  },

  async getTransactions(params?: {
    status?: string;
    type?: string;
    paymentMethod?: string;
    page?: number;
    limit?: number;
  }): Promise<TransactionsResponse> {
    const queryParams = new URLSearchParams();
    if (params?.status) queryParams.append('status', params.status);
    if (params?.type) queryParams.append('type', params.type);
    if (params?.paymentMethod) queryParams.append('paymentMethod', params.paymentMethod);
    if (params?.page) queryParams.append('page', params.page.toString());
    if (params?.limit) queryParams.append('limit', params.limit.toString());

    const url = `/merchants/me/transactions${queryParams.toString() ? `?${queryParams.toString()}` : ''}`;
    const response = await apiClient.get<ApiResponse<TransactionsResponse>>(url);
    if (response.success && response.data) {
      return response.data;
    }
    throw new Error('Failed to get transactions');
  },

  async getBalance(): Promise<{ balance: string; currency: string }> {
    const response = await apiClient.get<ApiResponse<{ balance: string; currency: string }>>('/merchants/me/balance');
    if (response.success && response.data) {
      return response.data;
    }
    throw new Error('Failed to get balance');
  },
};

