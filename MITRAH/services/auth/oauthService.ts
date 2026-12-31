import { api } from "@/services/api";
import { ApiResponse } from "@/types/api";

export type OAuthProvider = "google" | "linkedin";

// ── Client Config ──────────────────────────────────────────────────────────

export interface OAuthClientConfig {
  google: {
    clientId: string;
  };
  linkedIn: {
    clientId: string;
    redirectUri: string;
  };
}

// ── Social Login ───────────────────────────────────────────────────────────

export interface SocialLoginRequest {
  provider: string;
  token: string;
  fullName?: string;
  email?: string;
  profileImage?: string;
  phoneNumber?: string;
  countryId?: number;
  isWhatsAppNumber?: boolean;
  dateOfBirth?: string;
  gender?: string;
  address?: string;
  qualification?: string;
  isRegistration?: boolean;
  tenantId?: number;
  tenantSlug?: string;
  locationId?: number;
}

export interface SocialLoginAuth {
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
}

export interface SocialLoginData {
  isNewUser: boolean;
  userId: string | null;
  status: string | null;
  email: string;
  fullName: string;
  profileImage: string;
  provider: string;
  /** Returned only when isNewUser=true; use this as `token` on the follow-up registration call */
  registrationToken: string | null;
  /** Returned only when isNewUser=false (login) */
  auth: SocialLoginAuth | null;
}

// ── Service ────────────────────────────────────────────────────────────────

export const oauthService = {
  /**
   * Fetch OAuth client configuration from the backend.
   * Returns Google clientId and LinkedIn clientId + redirectUri.
   *
   * Backend route: GET /Auth/client-config
   */
  getClientConfig: async (): Promise<ApiResponse<OAuthClientConfig>> => {
    return api.get<OAuthClientConfig>("/Auth/client-config");
  },

  /**
   * Perform social login or registration.
   * - For login (existing user):       set isRegistration=false (or omit), token = provider id_token / access_token
   * - For initial probe (new user):    set isRegistration=false, token = provider id_token / access_token
   * - For registration completion:     set isRegistration=true,  token = registrationToken from the probe response
   *
   * Backend route: POST /Auth/social-login
   */
  socialLogin: async (
    data: SocialLoginRequest,
  ): Promise<ApiResponse<SocialLoginData>> => {
    return api.post<SocialLoginData>("/Auth/social-login", data);
  },
};

export default oauthService;
