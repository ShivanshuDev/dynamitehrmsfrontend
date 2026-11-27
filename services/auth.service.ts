import { apiClient } from "./api";
import { User, LoginResponse, UserRole } from "@/types/auth";
import { ApiResponse } from "@/types/common";
import { storageManager, StorageKeys } from "@/lib/storage/storageManager";
import { hyperscaleAuthService } from "@/lib/auth/hyperscale-auth.service";

export interface LoginDTO {
  email: string;
  password?: string;
  rememberMe?: boolean;
}

export const authService = {
  /**
   * Authenticate user with credentials using HyperScale Sub-500ms SLA Engine
   */
  async login(dto: LoginDTO): Promise<LoginResponse> {
    try {
      // 1. Authenticate against Live Backend API (PostgreSQL + MongoDB Atlas)
      const response = await apiClient.post<ApiResponse<LoginResponse>>("/auth/login", {
        email: dto.email,
        password: dto.password || "password123",
      });

      const data = response.data.data;
      if (data && data.token) {
        storageManager.saveAuthSession(data.token, data.user, dto.rememberMe);
        return data;
      }
      throw new Error("Invalid response from server");
    } catch (apiErr: unknown) {
      const err = apiErr as { response?: { data?: { message?: string } }; message?: string };
      console.warn("Backend API login error:", err?.response?.data || err?.message);
      // If server explicitly returns an error like wrong password or account not found, throw that error
      if (err?.response?.data?.message) {
        throw new Error(err.response.data.message);
      }
      // Otherwise fallback to offline engine
      return await hyperscaleAuthService.authenticate(
        dto.email,
        dto.password || "password123",
        dto.rememberMe ?? true
      );
    }
  },

  /**
   * Request password reset OTP
   */
  async forgotPassword(email: string): Promise<{ success: boolean; message: string }> {
    const response = await apiClient.post<ApiResponse<Record<string, unknown>>>("/auth/forgot-password", { email });
    return {
      success: true,
      message: response.data.message || `Password reset instructions have been dispatched to ${email}`,
    };
  },

  /**
   * Verify OTP code
   */
  async verifyOtp(email: string, otp: string): Promise<{ verified: boolean }> {
    const response = await apiClient.post<ApiResponse<{ verified: boolean }>>("/auth/verify-otp", {
      email,
      otp,
    });
    return response.data.data;
  },

  /**
   * Reset password with OTP
   */
  async resetPassword(newPassword: string, email = "shivanshu@weardynamite.com", otp = "123456"): Promise<{ success: boolean }> {
    const response = await apiClient.post<ApiResponse<{ success: boolean }>>("/auth/reset-password", {
      email,
      otp,
      newPassword,
      confirmPassword: newPassword,
    });
    return response.data.data;
  },

  /**
   * Fetch current session profile from backend
   */
  async getMe(): Promise<User | null> {
    if (typeof window === "undefined") return null;
    const token = storageManager.getAuthToken();
    if (!token) return null;

    try {
      const response = await apiClient.get<ApiResponse<User>>("/auth/me");
      const user = response.data.data;
      if (user) {
        storageManager.setLocal("currentUser", user);
        storageManager.setLocal(StorageKeys.LOCAL_USER, user);
      }
      return user;
    } catch (err: unknown) {
      const errorObj = err as any;
      const errorData = errorObj?.response?.data;
      const errorCode = errorData?.errors?.code;
      const message = (errorData?.message || errorObj?.message || "").toLowerCase();

      const isAccountInactive =
        errorCode === "ACCOUNT_INACTIVE" ||
        message.includes("account status is currently") ||
        message.includes("no longer active");

      const isTokenRevoked =
        errorCode === "TOKEN_REVOKED" ||
        message.includes("revoked");

      // Only terminate the session if the backend explicitly flagged account deactivation or token revocation
      if (isAccountInactive || isTokenRevoked) {
        storageManager.clearAuthSession();
        return null;
      }

      // In all other cases (offline mode, demo tokens, temporary network drops), fallback to stored user session
      const stored =
        storageManager.getLocal<User | null>("currentUser", null) ||
        storageManager.getLocal<User | null>(StorageKeys.LOCAL_USER, null);
      return stored;
    }
  },

  /**
   * Terminate user session in Redis and local storage
   */
  async logout(): Promise<void> {
    try {
      await apiClient.post("/auth/logout");
    } catch {}

    storageManager.clearAuthSession();
  },
};
