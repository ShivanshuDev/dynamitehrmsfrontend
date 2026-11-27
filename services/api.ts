import axios, { AxiosError, AxiosInstance, InternalAxiosRequestConfig } from "axios";
import { storageManager } from "@/lib/storage/storageManager";

// Environment variable with fallback
const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || "https://dynamitehrmsbackend.onrender.com/api/v1";

export const apiClient: AxiosInstance = axios.create({
  baseURL: API_BASE_URL,
  timeout: 60000,
  headers: {
    "Content-Type": "application/json",
    Accept: "application/json",
  },
});

// Request Interceptor: Injects Bearer token from cookie or localStorage
apiClient.interceptors.request.use(
  (config: InternalAxiosRequestConfig) => {
    if (typeof window !== "undefined") {
      const token = storageManager.getAuthToken();
      if (token && config.headers) {
        config.headers.Authorization = `Bearer ${token}`;
      }
    }
    return config;
  },
  (error: AxiosError) => {
    return Promise.reject(error);
  }
);

// Response Interceptor: Handles global 401 Unauthorized & extracts backend validation messages
apiClient.interceptors.response.use(
  (response) => response,
  async (error: AxiosError) => {
    const originalRequest = error.config as InternalAxiosRequestConfig & { _retry?: boolean };

    // Format rich error message from backend envelope
    const errorData = error.response?.data as {
      message?: string;
      errors?: { code?: string; status?: string } | Array<{ field: string; message: string }>;
    } | undefined;

    if (errorData?.errors && Array.isArray(errorData.errors) && errorData.errors.length > 0) {
      const details = errorData.errors.map((e) => `${e.field ? `${e.field}: ` : ""}${e.message}`).join("; ");
      error.message = details;
    } else if (errorData?.message) {
      error.message = errorData.message;
    }

    const isPublicEndpoint =
      Boolean(originalRequest?.url?.includes("/auth/login") ||
      originalRequest?.url?.includes("/company/register") ||
      originalRequest?.url?.includes("/company/current"));

    if (error.response?.status === 401) {
      if (typeof window !== "undefined" && !isPublicEndpoint) {
        const isErrorsObj = errorData?.errors && !Array.isArray(errorData.errors);
        const errorCode = isErrorsObj ? (errorData.errors as { code?: string }).code : undefined;
        const msg = (errorData?.message || "").toLowerCase();

        const isAccountInactive =
          errorCode === "ACCOUNT_INACTIVE" ||
          msg.includes("account status is currently") ||
          msg.includes("no longer active");

        const isTokenRevoked =
          errorCode === "TOKEN_REVOKED" ||
          msg.includes("revoked");

        // Only kick user to login if their account is explicitly deactivated or revoked
        if (isAccountInactive || isTokenRevoked) {
          storageManager.clearAuthSession();
          window.dispatchEvent(
            new CustomEvent("auth:logout", {
              detail: {
                reason: error.message || "Your account has been deactivated or revoked.",
              },
            })
          );
        }
      }
    }

    return Promise.reject(error);
  }
);

// Helper for simulated latency in mock mode
export const delay = (ms: number = 350): Promise<void> =>
  new Promise((resolve) => setTimeout(resolve, ms));
