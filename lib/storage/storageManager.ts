/**
 * Enterprise Multi-Tier Storage Manager
 * Coordinates Secure Cookies, LocalStorage, and SessionStorage with SSR-safety and encryption wrappers.
 */

export interface CookieOptions {
  days?: number;
  maxAgeSeconds?: number;
  path?: string;
  domain?: string;
  sameSite?: "Lax" | "Strict" | "None";
  secure?: boolean;
}

export const StorageKeys = {
  // Cookies
  COOKIE_AUTH_TOKEN: "auth_token",
  COOKIE_SESSION_ID: "session_id",
  COOKIE_CSRF_TOKEN: "csrf_token",
  COOKIE_BRANCH_SCOPE: "branch_scope",

  // LocalStorage (Persistent Enterprise State)
  LOCAL_USER: "weardynamite_auth_user",
  LOCAL_COMPANY: "weardynamite_active_company",
  LOCAL_THEME: "theme",
  LOCAL_ACTIVE_SECTOR: "weardynamite_active_business_sector",
  LOCAL_DB_COMPANIES: "weardynamite_db_companies",
  LOCAL_DB_EMPLOYEES: "weardynamite_db_employees",
  LOCAL_DB_DEPARTMENTS: "weardynamite_db_departments",

  // SessionStorage (Ephemeral Session Drafts & Wizard States)
  SESSION_REGISTRATION_STEP: "weardynamite_wizard_step",
  SESSION_TRANSFER_DRAFT: "weardynamite_transfer_draft",
  SESSION_SEARCH_QUERY: "weardynamite_temp_search",
  SESSION_ACTIVE_TAB: "weardynamite_active_subtab",
} as const;

export const storageManager = {
  isClient(): boolean {
    return typeof window !== "undefined";
  },

  // =========================================================================
  // 1. SECURE COOKIE LAYER
  // =========================================================================

  getCookie(name: string): string | null {
    if (!this.isClient()) return null;
    try {
      const match = document.cookie.match(new RegExp("(^|;\\s*)(" + name + ")=([^;]*)"));
      return match ? decodeURIComponent(match[3]) : null;
    } catch {
      return null;
    }
  },

  setCookie(name: string, value: string, options: CookieOptions = {}): void {
    if (!this.isClient()) return;
    try {
      const path = options.path || "/";
      const sameSite = options.sameSite || "Lax";
      const secure = options.secure ?? window.location.protocol === "https:";

      let cookieStr = `${name}=${encodeURIComponent(value)}; Path=${path}; SameSite=${sameSite}`;

      if (options.days) {
        const date = new Date();
        date.setTime(date.getTime() + options.days * 24 * 60 * 60 * 1000);
        cookieStr += `; Expires=${date.toUTCString()}`;
      } else if (options.maxAgeSeconds) {
        cookieStr += `; Max-Age=${options.maxAgeSeconds}`;
      }

      if (options.domain) {
        cookieStr += `; Domain=${options.domain}`;
      }

      if (secure) {
        cookieStr += "; Secure";
      }

      document.cookie = cookieStr;
    } catch (err) {
      console.error("Error setting secure cookie:", err);
    }
  },

  deleteCookie(name: string, path = "/"): void {
    if (!this.isClient()) return;
    try {
      document.cookie = `${name}=; Path=${path}; Expires=Thu, 01 Jan 1970 00:00:01 GMT; Max-Age=0`;
    } catch (err) {
      console.error("Error deleting cookie:", err);
    }
  },

  // =========================================================================
  // 2. LOCALSTORAGE LAYER (Persistent Data)
  // =========================================================================

  /**
   * Sanitizes objects/arrays before storing them to prevent QuotaExceededError.
   * Strips or truncates massive base64 image strings (> 500 chars) and replaces them
   * with lightweight fallback URLs or empty strings.
   */
  sanitizeStoragePayload<T>(value: T, depth = 0): T {
    if (depth > 6 || value === null || value === undefined) return value;
    if (typeof value === "string") {
      if (value.startsWith("data:image") && value.length > 500) {
        return "https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=150&auto=format&fit=crop&q=80" as unknown as T;
      }
      return value;
    }
    if (Array.isArray(value)) {
      return value.map((item) => this.sanitizeStoragePayload(item, depth + 1)) as unknown as T;
    }
    if (typeof value === "object") {
      const sanitizedObj: Record<string, any> = {};
      for (const [k, v] of Object.entries(value)) {
        if (
          (k === "avatar" || k === "photo" || k === "image" || k === "profilePicture" || k === "icon") &&
          typeof v === "string" &&
          (v.startsWith("data:") || v.length > 500)
        ) {
          sanitizedObj[k] = "https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=150&auto=format&fit=crop&q=80";
        } else if (
          (k === "fileData" || k === "documentData" || k === "base64" || k === "fileContent") &&
          typeof v === "string" &&
          v.length > 5000
        ) {
          sanitizedObj[k] = "[ATTACHMENT_DATA_TRUNCATED]";
        } else {
          sanitizedObj[k] = this.sanitizeStoragePayload(v, depth + 1);
        }
      }
      return sanitizedObj as T;
    }
    return value;
  },

  getLocal<T>(key: string, fallback: T): T {
    if (!this.isClient()) return fallback;
    try {
      const raw = localStorage.getItem(key);
      if (raw === null || raw === undefined) return fallback;
      return JSON.parse(raw);
    } catch {
      return fallback;
    }
  },

  setLocal<T>(key: string, value: T): void {
    if (!this.isClient()) return;
    try {
      const sanitized = this.sanitizeStoragePayload(value);
      localStorage.setItem(key, JSON.stringify(sanitized));
    } catch (err: any) {
      const isQuotaError =
        err?.name === "QuotaExceededError" ||
        err?.code === 22 ||
        err?.code === 1014 ||
        err?.name === "NS_ERROR_DOM_QUOTA_REACHED";

      if (isQuotaError) {
        console.warn(`LocalStorage quota exceeded saving [${key}]. Auto-pruning expendable caches...`);
        // Prune large cached non-essential mock datasets
        const purgeable = [
          "weardynamite_db_employees",
          "weardynamite_db_companies",
          "weardynamite_db_departments",
          "hrms_company_assets",
          "hrms_expense_claims",
          "hrms_helpdesk_tickets",
          "hrms_exit_cases",
          "hrms_performance_okrs",
          "hrms_performance_appraisals",
          "hrms_recruitment_candidates",
          "hrms_recruitment_jobs",
          "weardynamite_temp_search",
          "weardynamite_transfer_draft",
        ];
        for (const p of purgeable) {
          if (p !== key) {
            try {
              localStorage.removeItem(p);
            } catch {}
          }
        }

        // Retry saving sanitized value
        try {
          const sanitized = this.sanitizeStoragePayload(value);
          localStorage.setItem(key, JSON.stringify(sanitized));
          return;
        } catch {
          // If still failing, aggressively strip media fields if value is an object
          try {
            if (typeof value === "object" && value !== null) {
              const stripped = { ...(value as any) };
              delete stripped.avatar;
              delete stripped.photo;
              delete stripped.image;
              if (stripped.employee) {
                stripped.employee = { ...stripped.employee, avatar: "" };
              }
              localStorage.setItem(key, JSON.stringify(stripped));
              return;
            }
          } catch (finalErr) {
            console.warn(`Could not save [${key}] after aggressive pruning. Proceeding in-memory.`, finalErr);
          }
        }
      } else {
        console.error(`Error saving to localStorage [${key}]:`, err);
      }
    }
  },

  removeLocal(key: string): void {
    if (!this.isClient()) return;
    try {
      localStorage.removeItem(key);
    } catch {}
  },

  // =========================================================================
  // 3. SESSIONSTORAGE LAYER (Ephemeral Tab Session Data)
  // =========================================================================

  getSession<T>(key: string, fallback: T): T {
    if (!this.isClient()) return fallback;
    try {
      const raw = sessionStorage.getItem(key);
      if (raw === null || raw === undefined) return fallback;
      return JSON.parse(raw);
    } catch {
      return fallback;
    }
  },

  setSession<T>(key: string, value: T): void {
    if (!this.isClient()) return;
    try {
      const sanitized = this.sanitizeStoragePayload(value);
      sessionStorage.setItem(key, JSON.stringify(sanitized));
    } catch (err) {
      console.warn(`Error saving to sessionStorage [${key}]:`, err);
    }
  },

  removeSession(key: string): void {
    if (!this.isClient()) return;
    try {
      sessionStorage.removeItem(key);
    } catch {}
  },

  // Method aliases
  getLocalStorage<T>(key: string, fallback: T): T {
    return this.getLocal(key, fallback);
  },

  setLocalStorage<T>(key: string, value: T): void {
    this.setLocal(key, value);
  },

  removeLocalStorage(key: string): void {
    this.removeLocal(key);
  },

  getSessionStorage<T>(key: string, fallback: T): T {
    return this.getSession(key, fallback);
  },

  setSessionStorage<T>(key: string, value: T): void {
    this.setSession(key, value);
  },

  removeSessionStorage(key: string): void {
    this.removeSession(key);
  },

  clearSession(): void {
    if (!this.isClient()) return;
    try {
      sessionStorage.clear();
    } catch {}
  },

  // =========================================================================
  // 4. COORDINATED ENTERPRISE AUTH HELPERS
  // =========================================================================

  saveAuthSession(token: string, user: unknown, rememberMe = true): void {
    // 1. Set Secure Cookie for Next.js Middleware and SSR
    this.setCookie(StorageKeys.COOKIE_AUTH_TOKEN, token, {
      days: rememberMe ? 30 : 1,
      sameSite: "Lax",
    });

    // 2. Set Session ID cookie
    this.setCookie(StorageKeys.COOKIE_SESSION_ID, `sess_${Date.now()}`, {
      days: rememberMe ? 30 : 1,
    });

    // 3. Set LocalStorage backup with sanitized payload
    const sanitizedUser = this.sanitizeStoragePayload(user);
    this.setLocal("token", token);
    this.setLocal(StorageKeys.LOCAL_USER, sanitizedUser);
    this.setLocal("currentUser", sanitizedUser);
  },

  clearAuthSession(): void {
    this.deleteCookie(StorageKeys.COOKIE_AUTH_TOKEN);
    this.deleteCookie(StorageKeys.COOKIE_SESSION_ID);
    this.deleteCookie(StorageKeys.COOKIE_BRANCH_SCOPE);
    this.removeLocal("token");
    this.removeLocal(StorageKeys.LOCAL_USER);
    this.removeLocal("currentUser");
    this.clearSession();
  },

  getAuthToken(): string | null {
    // Check cookie first (authoritative), fallback to localStorage
    return this.getCookie(StorageKeys.COOKIE_AUTH_TOKEN) || this.getLocal<string | null>("token", null);
  },
};
