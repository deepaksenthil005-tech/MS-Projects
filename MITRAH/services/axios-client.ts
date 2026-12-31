import axios from "axios";
import {
  getAccessToken,
  getRefreshToken,
  getUserData,
  setTokens,
  clearAuthTokens,
} from "@/src/lib/utils/cookies";
import { withTenantSlug } from "@/lib/utils/tenantUrl";
import { showToast } from "@/src/utils/toast";
import { getAuthSource } from "../utils/auth";
import { signupService } from "@/src/services/signup";
import { clearAllApiCaches } from "@/src/lib/react-query/query-client";

import { API_BASE_URL } from "@/src/lib/config";

export const axiosInstance = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    "Content-Type": "application/json",
  },
  withCredentials: true,
});

axiosInstance.interceptors.request.use((config) => {
  if (config.headers) {
    if (typeof FormData !== "undefined" && config.data instanceof FormData) {
      if (typeof (config.headers as any).delete === "function") {
        (config.headers as any).delete("Content-Type");
        (config.headers as any).delete("content-type");
      } else {
        delete config.headers["Content-Type"];
        delete config.headers["content-type"];
      }
    }

    config.headers["X-Client-Platform"] = getAuthSource();

    const requestUrl = (config.url || "").toLowerCase();
    const isPublicAuthEndpoint =
      requestUrl.includes("/auth/client-config") ||
      requestUrl.includes("/auth/social-login") ||
      requestUrl.includes("/auth/login") ||
      requestUrl.includes("/auth/register") ||
      requestUrl.includes("/auth/signin") ||
      requestUrl.includes("/auth/signup") ||
      requestUrl.includes("/auth/forgot-password") ||
      requestUrl.includes("/auth/reset-password") ||
      requestUrl.includes("/auth/validate-reset-token") ||
      requestUrl.includes("/tenant/public/") ||
      requestUrl.includes("/classlocation/public");

    if (!isPublicAuthEndpoint) {
      const token = getAccessToken();
      if (token && !config.headers.Authorization) {
        config.headers.Authorization = `Bearer ${token}`;
      }
      if ((config.method || "get").toLowerCase() === "get") {
        config.headers["Cache-Control"] = "no-store, no-cache, must-revalidate";
        config.headers["Pragma"] = "no-cache";
      }
    }
  }

  return config;
});

let isRefreshing = false;
let isLoggingOut = false;
let failedQueue: Array<{
  resolve: () => void;
  reject: (error: unknown) => void;
}> = [];

const processQueue = (error: unknown | null) => {
  failedQueue.forEach(({ resolve, reject }) => {
    if (error) {
      reject(error);
    } else {
      resolve();
    }
  });
  failedQueue = [];
};

const redirectToSignIn = () => {
  if (typeof window !== "undefined" && !isLoggingOut) {
    isLoggingOut = true;
    showToast.error("Session expired. Please sign in again.");

    const expiredToken = getAccessToken();
    if (expiredToken) {
      void axiosInstance
        .post(
          "/Auth/logout",
          { token: expiredToken },
          { headers: { Authorization: `Bearer ${expiredToken}` } },
        )
        .catch(() => {});
    }

    const tenantSlug = getUserData()?.tenantSlug;

    void clearAllApiCaches();
    clearAuthTokens();
    setTimeout(() => {
      window.location.href = withTenantSlug("/sign-in", tenantSlug);
    }, 1500);
  }
};

const attemptTokenRefresh = async () => {
  const refreshToken = getRefreshToken();

  if (!refreshToken) {
    throw new Error("No refresh token available");
  }

  // Use the service method for refresh
  const response = await signupService.refreshToken(refreshToken);

  if (!response.data) {
    throw new Error("Failed to refresh access token");
  }

  const tokens = response.data;
  setTokens(tokens.access_token, tokens.refresh_token, tokens.expires_in);
};

// Response Interceptor: Handle authentication errors
axiosInstance.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config;
    const status = error.response?.status;
    const requestUrl = originalRequest?.url || "";

    // Ignore 401/403 errors for auth routes to prevent loops
    const lowerUrl = requestUrl.toLowerCase();
    if (
      lowerUrl.includes("/auth/login") ||
      lowerUrl.includes("/auth/signin") ||
      lowerUrl.includes("/auth/register") ||
      lowerUrl.includes("/auth/signup") ||
      lowerUrl.includes("/auth/refresh") ||
      lowerUrl.includes("/auth/logout") ||
      lowerUrl.includes("/auth/password-reset") ||
      lowerUrl.includes("/auth/reset-password") ||
      lowerUrl.includes("/auth/forgot-password") ||
      lowerUrl.includes("/auth/validate-reset-token") ||
      lowerUrl.includes("/auth/social-login") ||
      lowerUrl.includes("/auth/client-config") ||
      lowerUrl.includes("/tenant/public/") ||
      lowerUrl.includes("/classlocation/public")
    ) {
      return Promise.reject(error);
    }

    if (isLoggingOut) {
      return Promise.reject(error);
    }

    if (status === 401 && !originalRequest._retry) {
      if (isRefreshing) {
        return new Promise((resolve, reject) => {
          failedQueue.push({
            resolve: () => resolve(undefined),
            reject,
          });
        }).then(() => axiosInstance(originalRequest));
      }

      originalRequest._retry = true;
      isRefreshing = true;

      try {
        await attemptTokenRefresh();
        processQueue(null);
        return axiosInstance(originalRequest);
      } catch (refreshError) {
        processQueue(refreshError);
        redirectToSignIn();
        return Promise.reject(refreshError);
      } finally {
        isRefreshing = false;
      }
    }

    if (status === 401 || status === 403) {
      if (status === 403 && lowerUrl.includes("/notification/send")) {
        return Promise.reject(error);
      }
      redirectToSignIn();
      return Promise.reject(error);
    }

    return Promise.reject(error);
  },
);

// Export helper to set logout state
export const setIsLoggingOut = (value: boolean) => {
  isLoggingOut = value;
};

export default axiosInstance;
