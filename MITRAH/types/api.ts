export interface ApiResponse<T = unknown> {
  success: boolean;
  statusCode: number;
  message: string;
  errorCode?: string | null;
  data: T;
}

export interface ApiErrorResponse {
  success: false;
  statusCode: number;
  message: string;
  errorCode: string;
  data: null;
}

export interface TokenData {
  access_token: string;
  refresh_token: string;
  expires_in?: number;
  token_type?: string;
}

export interface PagedResult<T = unknown> {
  items: T[];
  pageNumber: number;
  pageSize: number;
  totalCount: number;
  totalPages: number;
}
export interface LoginResponseData {
  token: string;
  expiresAtUtc: string;
  userId: string;
  tenantId?: number | null;
  tenantSlug?: string | null;
  fullName: string;
  email: string;
  role: string;
  loginApprovalStatus: string;
  mustChangePassword?: boolean;
  profileImage?: string;
  avatarUrl?: string;
}

export interface AuthUser {
  userId: string;
  tenantId?: number | null;
  tenantSlug?: string | null;
  fullName: string;
  email: string;
  role: string;
  loginApprovalStatus?: string;
  mustChangePassword?: boolean;
  avatarUrl?: string;
  profileImage?: string;
}

export interface ForgotPasswordRequest {
  email: string;
}

export interface ResetPasswordRequest {
  token: string;
  newPassword: string;
}

export interface ChangePasswordRequest {
  currentPassword: string;
  newPassword: string;
}
