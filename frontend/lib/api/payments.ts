import { apiClient, ApiResponse } from '../api-client';

export interface ReceivePaymentDto {
  amount: number;
  paymentMethod: 'STRIPE' | 'ALIPAY' | 'UNIONPAY' | 'CRYPTO';
  description?: string;
  customerEmail?: string;
}

export interface SendPaymentDto {
  recipientEmail: string;
  amount: number;
  paymentMethod: 'STRIPE' | 'ALIPAY' | 'UNIONPAY' | 'CRYPTO';
  description?: string;
}

export interface ReceivePaymentResponse {
  transactionId: string;
  paymentLink: string;
  amount: string;
  paymentMethod: string;
  status: string;
}

export interface SendPaymentResponse {
  transactionId: string;
  amount: string;
  recipientEmail: string;
  status: string;
}

export const paymentsApi = {
  async receivePayment(dto: ReceivePaymentDto): Promise<ReceivePaymentResponse> {
    const response = await apiClient.post<ApiResponse<ReceivePaymentResponse>>('/payments/receive', dto);
    if (response.success && response.data) {
      return response.data;
    }
    throw new Error(response.message || 'Failed to generate payment link');
  },

  async sendPayment(dto: SendPaymentDto): Promise<SendPaymentResponse> {
    const response = await apiClient.post<ApiResponse<SendPaymentResponse>>('/payments/send', dto);
    if (response.success && response.data) {
      return response.data;
    }
    throw new Error(response.message || 'Failed to send payment');
  },
};

