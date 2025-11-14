export interface ApiHealthResponse {
  status: string;
  service: string;
  timestamp: string;
}

export type UserRole =
  | 'merchant:user'
  | 'merchant:admin'
  | 'psp:analyst'
  | 'psp:admin';

export interface PaginatedResponse<T> {
  data: T[];
  total: number;
  page: number;
  pageSize: number;
}

