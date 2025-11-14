import { apiClient, ApiResponse } from '../api-client';
import { AuthTokens, User, setAuthTokens, setUser } from '../auth';

export interface LoginDto {
  email: string;
  password: string;
}

export interface RegisterDto {
  email: string;
  password: string;
  businessName: string;
  businessType: string;
  contactPhone: string;
  address: string;
  bankAccountNumber: string;
  bankName: string;
}

export interface LoginResponse {
  accessToken: string;
  refreshToken: string;
  user: User;
}

export const authApi = {
  async login(dto: LoginDto): Promise<LoginResponse> {
    const response = await apiClient.post<ApiResponse<LoginResponse>>('/auth/login', dto);
    if (response.success && response.data) {
      setAuthTokens({
        accessToken: response.data.accessToken,
        refreshToken: response.data.refreshToken,
      });
      setUser(response.data.user);
      return response.data;
    }
    throw new Error(response.message || 'Login failed');
  },

  async register(dto: RegisterDto): Promise<{ id: string; email: string }> {
    const response = await apiClient.post<ApiResponse<{ id: string; email: string; merchantProfile: any }>>(
      '/auth/register',
      dto
    );
    if (response.success && response.data) {
      return { id: response.data.id, email: response.data.email };
    }
    throw new Error(response.message || 'Registration failed');
  },

  async getProfile(): Promise<User> {
    const response = await apiClient.get<ApiResponse<User>>('/auth/me');
    if (response.success && response.data) {
      setUser(response.data);
      return response.data;
    }
    throw new Error('Failed to get profile');
  },

  async refreshToken(): Promise<string> {
    const refreshToken = localStorage.getItem('refreshToken');
    if (!refreshToken) {
      throw new Error('No refresh token available');
    }
    const response = await apiClient.post<ApiResponse<{ accessToken: string }>>('/auth/refresh', {
      refreshToken,
    });
    if (response.success && response.data) {
      localStorage.setItem('accessToken', response.data.accessToken);
      return response.data.accessToken;
    }
    throw new Error('Token refresh failed');
  },
};

