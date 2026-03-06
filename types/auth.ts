export interface LoginCredentials {
  email: string;
  password: string;
}

export interface User {
  id: number;
  name: string;
  email: string;
  type?: string;
  language?: string;
  theme?: string;
  permissions?: string[];
}

export interface AuthResponse {
  token?: string;
  access_token?: string;
  user: User;
  data?: {
    token: string;
    user: User;
  };
}

export interface AuthContextType {
  user: User | null;
  token: string | null;
  login: (credentials: LoginCredentials) => Promise<User | null>;
  logout: (navigateToLogin?: () => void) => void;
  isLoading: boolean;
  isAuthenticated: boolean;
}

export interface UserListResponse {
  data: User[];
  pagination?: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
    hasNext: boolean;
    hasPrev: boolean;
  };
}

export interface UserListParams {
  page?: number;
  limit?: number;
  search?: string;
  sortBy?: string;
  sortOrder?: 'asc' | 'desc';
}