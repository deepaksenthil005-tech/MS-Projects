export const DEFAULT_ADMIN_TOKEN =
  "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiJhMDAwMDAwMC0wMDAwLTAwMDAtMDAwMC0wMDAwMDAwMDAwMDEiLCJlbWFpbCI6ImFkbWluQG1pdHJhaGFjYWRlbXkuY29tIiwibmFtZSI6IlN5c3RlbSBBZG1pbmlzdHJhdG9yIiwiaHR0cDovL3NjaGVtYXMubWljcm9zb2Z0LmNvbS93cy8yMDA4LzA2L2lkZW50aXR5L2NsYWltcy9yb2xlIjoiQWRtaW5pc3RyYXRvciIsImp0aSI6IjU5NmY5NWY0LTQ2ZmQtNGFjNi1iMzI3LTAxYTI1NGIzOWM5NCIsImV4cCI6MTc5MzM3NDA5NywiaXNzIjoiTWl0cmFoQWNhZGVteSIsImF1ZCI6Ik1pdHJhaEFjYWRlbXlDbGllbnRzIn0.jQDXMkti4MQWB2x9qSXeDBpUh7hwmNp8v6-x8kyYVR4";
import { AuthUser, LoginResponseData } from "@/types/api";
import { extractTenantSlug } from "@/lib/utils/tenantUrl";

export const AUTH_TOKEN_KEY = "auth_token";
export const ACCESS_TOKEN_KEY = "access_token";
export const REFRESH_TOKEN_KEY = "refresh_token";
export const USER_ROLE_KEY = "user_role";
export const USER_DATA_KEY = "auth_user";
export const AUTH_SESSION_CHANGE_EVENT = "auth-session-change";
export const MUST_CHANGE_PASSWORD_KEY = "must_change_password";
export const TENANT_SLUG_KEY = "tenant_slug";

export interface DecodedJwtPayload {
  sub?: string;
  email?: string;
  name?: string;
  role?: string;
  "http://schemas.microsoft.com/ws/2008/06/identity/claims/role"?: string;
  exp?: number;
  nbf?: number;
  iat?: number;
  iss?: string;
  aud?: string;
  [key: string]: unknown;
}

/**
 * Safely parse a JWT string payload in browser and edge runtime
 */
export const parseJwt = (token: string): DecodedJwtPayload | null => {
  if (!token || typeof token !== "string") {
    return null;
  }

  try {
    const parts = token.split(".");
    if (parts.length !== 3) {
      return null;
    }

    const base64Url = parts[1];
    const base64 = base64Url.replace(/-/g, "+").replace(/_/g, "/");
    const jsonPayload = decodeURIComponent(
      atob(base64)
        .split("")
        .map((c) => "%" + ("00" + c.charCodeAt(0).toString(16)).slice(-2))
        .join(""),
    );

    return JSON.parse(jsonPayload) as DecodedJwtPayload;
  } catch {
    return null;
  }
};

/**
 * Check if a JWT token is expired
 */
export const isTokenExpired = (token: string): boolean => {
  const payload = parseJwt(token);
  if (!payload || !payload.exp) {
    return false;
  }

  // Convert exp (seconds) to milliseconds and check with 10s leeway
  return Date.now() >= payload.exp * 1000 - 10000;
};

/**
 * Get cookie value by key in client-side runtime
 */
export const getCookie = (name: string): string | null => {
  if (typeof document === "undefined") {
    return null;
  }

  const match = document.cookie.match(
    new RegExp("(^|;\\s*)" + name + "=([^;]*)"),
  );
  return match ? decodeURIComponent(match[2]) : null;
};

/**
 * Set cookie with standard options (supports number of days, seconds, Date, or ISO string)
 */
export const setCookie = (
  name: string,
  value: string,
  expiresOption?: number | Date | string,
  isSeconds = false,
): void => {
  if (typeof document === "undefined") {
    return;
  }

  let expires = "";
  if (expiresOption instanceof Date) {
    expires = `; expires=${expiresOption.toUTCString()}`;
  } else if (typeof expiresOption === "string") {
    const parsedDate = new Date(expiresOption);
    if (!isNaN(parsedDate.getTime())) {
      expires = `; expires=${parsedDate.toUTCString()}`;
    }
  } else if (typeof expiresOption === "number") {
    const date = new Date();
    if (isSeconds) {
      date.setTime(date.getTime() + expiresOption * 1000);
    } else {
      date.setTime(date.getTime() + expiresOption * 24 * 60 * 60 * 1000);
    }
    expires = `; expires=${date.toUTCString()}`;
  }

  const secure =
    typeof window !== "undefined" && window.location.protocol === "https:"
      ? "; Secure"
      : "";

  document.cookie = `${name}=${encodeURIComponent(value)}${expires}; path=/; SameSite=Lax${secure}`;
};

/**
 * Delete a cookie by key
 */
export const deleteCookie = (name: string): void => {
  if (typeof document === "undefined") {
    return;
  }
  const secure =
    typeof window !== "undefined" && window.location.protocol === "https:"
      ? "; Secure"
      : "";
  document.cookie = `${name}=; path=/; expires=Thu, 01 Jan 1970 00:00:00 GMT; SameSite=Lax${secure}`;
};

/**
 * Get access token from cookie or fallback to localStorage
 */
export const getAccessToken = (): string | null => {
  if (typeof window === "undefined") {
    return null;
  }

  const token =
    getCookie(AUTH_TOKEN_KEY) ||
    getCookie(ACCESS_TOKEN_KEY) ||
    localStorage.getItem(AUTH_TOKEN_KEY) ||
    localStorage.getItem(ACCESS_TOKEN_KEY);

  return token;
};

/**
 * Get refresh token from cookie or fallback to localStorage
 */
export const getRefreshToken = (): string | null => {
  if (typeof window === "undefined") {
    return null;
  }
  return (
    getCookie(REFRESH_TOKEN_KEY) || localStorage.getItem(REFRESH_TOKEN_KEY)
  );
};

/**
 * Get the current user's role from cookies, decoded token, or localStorage
 */
export const getUserRole = (): string | null => {
  if (typeof window === "undefined") {
    return null;
  }

  const cookieRole = getCookie(USER_ROLE_KEY);
  if (cookieRole) return cookieRole;

  const token = getAccessToken();
  if (token) {
    const payload = parseJwt(token);
    const jwtRole =
      payload?.[
        "http://schemas.microsoft.com/ws/2008/06/identity/claims/role"
      ] || payload?.role;
    if (jwtRole) return jwtRole;
  }

  const storedUser = localStorage.getItem(USER_DATA_KEY);
  if (storedUser) {
    try {
      const parsed = JSON.parse(storedUser);
      return parsed.role ?? null;
    } catch {
      // Ignore
    }
  }

  return null;
};

/**
 * Get the stored user profile data
 */
export const getUserData = (): AuthUser | null => {
  if (typeof window === "undefined") {
    return null;
  }

  const cookieData = getCookie(USER_DATA_KEY);
  if (cookieData) {
    try {
      return JSON.parse(cookieData) as AuthUser;
    } catch {
      // Ignore
    }
  }

  const localData = localStorage.getItem(USER_DATA_KEY);
  if (localData) {
    try {
      return JSON.parse(localData) as AuthUser;
    } catch {
      // Ignore
    }
  }

  return null;
};

/**
 * Store the full login response session (token, expiration, role, user info)
 */
export const setAuthSession = (
  data:
    | LoginResponseData
    | {
        token: string;
        expiresAtUtc?: string;
        role?: string;
        userId?: string;
        fullName?: string;
        email?: string;
        loginApprovalStatus?: string;
        tenantId?: number | null;
        tenantSlug?: string | null;
        mustChangePassword?: boolean;
        avatarUrl?: string;
        profileImage?: string;
      },
): void => {
  if (typeof window === "undefined" || !data.token) {
    return;
  }

  const expiresOption = data.expiresAtUtc || 7; // default 7 days if no expiresAtUtc

  // Store tokens in cookies
  setCookie(AUTH_TOKEN_KEY, data.token, expiresOption);
  setCookie(ACCESS_TOKEN_KEY, data.token, expiresOption);

  // Store user role
  const role = data.role || "Student";
  setCookie(USER_ROLE_KEY, role, expiresOption);

  // User payload
  const userPayload: AuthUser = {
    userId: data.userId || "",
    tenantId: data.tenantId ?? null,
    tenantSlug: data.tenantSlug ?? null,
    fullName: data.fullName || "",
    email: data.email || "",
    role: role,
    loginApprovalStatus: data.loginApprovalStatus,
    mustChangePassword: Boolean(data.mustChangePassword),
    avatarUrl: data.avatarUrl || data.profileImage,
    profileImage: data.profileImage || data.avatarUrl,
  };

  if (data.mustChangePassword) {
    setCookie(MUST_CHANGE_PASSWORD_KEY, "true", expiresOption);
  } else {
    deleteCookie(MUST_CHANGE_PASSWORD_KEY);
  }

  if (data.tenantSlug) {
    setCookie(TENANT_SLUG_KEY, data.tenantSlug, expiresOption);
  } else {
    deleteCookie(TENANT_SLUG_KEY);
  }

  const userString = JSON.stringify(userPayload);
  setCookie(USER_DATA_KEY, userString, expiresOption);

  // Also store in localStorage for client persistence
  try {
    localStorage.setItem(AUTH_TOKEN_KEY, data.token);
    localStorage.setItem(ACCESS_TOKEN_KEY, data.token);
    localStorage.setItem(USER_ROLE_KEY, role);
    localStorage.setItem(USER_DATA_KEY, userString);
    localStorage.setItem(
      "mitrah_user",
      JSON.stringify({
        name: data.fullName || "User",
        role: role,
        email: data.email,
        id: data.userId,
        avatarUrl: data.avatarUrl || data.profileImage,
      }),
    );
  } catch {
    // Ignore storage quota errors
  }

  window.dispatchEvent(new Event(AUTH_SESSION_CHANGE_EVENT));
};

/**
 * Update cached user information (such as avatar or name) in cookies & localStorage
 */
export const updateStoredUser = (updates: Partial<AuthUser>): void => {
  if (typeof window === "undefined") {
    return;
  }

  const current = getUserData() || ({} as AuthUser);
  const updated: AuthUser = {
    ...current,
    ...updates,
    avatarUrl:
      updates.avatarUrl ??
      updates.profileImage ??
      current.avatarUrl ??
      current.profileImage,
    profileImage:
      updates.profileImage ??
      updates.avatarUrl ??
      current.profileImage ??
      current.avatarUrl,
  };

  const userString = JSON.stringify(updated);
  setCookie(USER_DATA_KEY, userString, 7);

  if (updates.mustChangePassword !== undefined) {
    if (updates.mustChangePassword) {
      setCookie(MUST_CHANGE_PASSWORD_KEY, "true", 7);
    } else {
      deleteCookie(MUST_CHANGE_PASSWORD_KEY);
    }
  }

  try {
    localStorage.setItem(USER_DATA_KEY, userString);
    const mitrahUserRaw = localStorage.getItem("mitrah_user");
    if (mitrahUserRaw) {
      const parsed = JSON.parse(mitrahUserRaw);
      if (updated.avatarUrl) {
        parsed.avatarUrl = updated.avatarUrl;
      }
      if (updated.fullName) {
        parsed.name = updated.fullName;
      }
      localStorage.setItem("mitrah_user", JSON.stringify(parsed));
    }
  } catch {
    // Ignore storage errors
  }
};

/**
 * Store access & refresh tokens (compatible with legacy callers)
 */
export const setTokens = (
  accessToken: string,
  refreshToken?: string,
  expiresIn?: number | Date | string,
): void => {
  if (typeof window === "undefined" || !accessToken) {
    return;
  }

  setCookie(
    AUTH_TOKEN_KEY,
    accessToken,
    expiresIn || 3600,
    typeof expiresIn === "number",
  );
  setCookie(
    ACCESS_TOKEN_KEY,
    accessToken,
    expiresIn || 3600,
    typeof expiresIn === "number",
  );

  if (refreshToken) {
    setCookie(REFRESH_TOKEN_KEY, refreshToken, 7);
    try {
      localStorage.setItem(REFRESH_TOKEN_KEY, refreshToken);
    } catch {
      // Ignore
    }
  }

  try {
    localStorage.setItem(AUTH_TOKEN_KEY, accessToken);
    localStorage.setItem(ACCESS_TOKEN_KEY, accessToken);
  } catch {
    // Ignore
  }

  window.dispatchEvent(new Event(AUTH_SESSION_CHANGE_EVENT));
};

/**
 * Clear all stored authentication tokens and cookies
 */
export const clearAuthTokens = (): void => {
  if (typeof window === "undefined") {
    return;
  }

  deleteCookie(AUTH_TOKEN_KEY);
  deleteCookie(ACCESS_TOKEN_KEY);
  deleteCookie(REFRESH_TOKEN_KEY);
  deleteCookie(USER_ROLE_KEY);
  deleteCookie(USER_DATA_KEY);
  deleteCookie(MUST_CHANGE_PASSWORD_KEY);
  deleteCookie(TENANT_SLUG_KEY);
  deleteCookie("token");

  try {
    localStorage.removeItem(AUTH_TOKEN_KEY);
    localStorage.removeItem(ACCESS_TOKEN_KEY);
    localStorage.removeItem(REFRESH_TOKEN_KEY);
    localStorage.removeItem(USER_ROLE_KEY);
    localStorage.removeItem(USER_DATA_KEY);
    localStorage.removeItem("mitrah_user");
    localStorage.removeItem("mitrah.admin-employment-profile");
    sessionStorage.clear();
  } catch {
    // Ignore
  }

  window.dispatchEvent(new Event(AUTH_SESSION_CHANGE_EVENT));
};

export const clearTokens = clearAuthTokens;

/**
 * Resolves a fallback tenant slug from the authenticated session, tenant cookie,
 * or same-origin referrer when the current URL does not carry one.
 */
export const getFallbackTenantSlug = (): string | undefined => {
  if (typeof window === "undefined") {
    return undefined;
  }

  const user = getUserData();
  const isSuperAdmin = user?.role?.toLowerCase() === "superadmin";
  if (!isSuperAdmin) {
    const stored = user?.tenantSlug || getCookie(TENANT_SLUG_KEY);
    if (stored) return stored;
  }

  if (document.referrer) {
    try {
      const refUrl = new URL(document.referrer);
      if (refUrl.origin === window.location.origin) {
        return extractTenantSlug(refUrl.pathname);
      }
    } catch {
      // Ignore malformed referrer URL
    }
  }

  return undefined;
};
