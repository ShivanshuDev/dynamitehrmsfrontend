"use client";

import React, { createContext, useContext, useReducer, useEffect, useMemo, ReactNode } from "react";
import { User, UserRole } from "@/types/auth";
import { CompanyProfile, CompanyBranch } from "@/types/company";
import { Employee } from "@/types/employee";
import { storageManager, StorageKeys } from "@/lib/storage/storageManager";

// =============================================================================
// STATE SLICES INTERFACES
// =============================================================================

export interface AuthSliceState {
  user: User | null;
  token: string | null;
  isAuthenticated: boolean;
  role: string;
  branchScope: string;
}

export interface CompanySliceState {
  profile: CompanyProfile | null;
  activeSector: string;
  activeCategory: string;
  branches: CompanyBranch[];
}

export interface WorkforceSliceState {
  employees: Employee[];
  searchQuery: string;
  departmentFilter: string;
  statusFilter: string;
  selectedEmployee: Employee | null;
  cursor: string | null;
}

export interface TransferSliceState {
  pendingCount: number;
  lastUpdated: number;
}

export interface UiSliceState {
  theme: "light" | "dark";
  sidebarCollapsed: boolean;
  activeModal: string | null;
}

export interface RootState {
  auth: AuthSliceState;
  company: CompanySliceState;
  workforce: WorkforceSliceState;
  transfers: TransferSliceState;
  ui: UiSliceState;
}

// Initial State with Storage Hydration
const initialRootState: RootState = {
  auth: {
    user: null,
    token: null,
    isAuthenticated: false,
    role: "employee",
    branchScope: "assigned_branch_only",
  },
  company: {
    profile: null,
    activeSector: "5. Information Technology (IT)",
    activeCategory: "Software Development",
    branches: [],
  },
  workforce: {
    employees: [],
    searchQuery: "",
    departmentFilter: "all",
    statusFilter: "all",
    selectedEmployee: null,
    cursor: null,
  },
  transfers: {
    pendingCount: 0,
    lastUpdated: Date.now(),
  },
  ui: {
    theme: "light",
    sidebarCollapsed: false,
    activeModal: null,
  },
};

// =============================================================================
// ACTIONS & DISPATCH TYPES (Redux / Vuex Pattern)
// =============================================================================

export type AppAction =
  // Auth Actions
  | { type: "auth/setCredentials"; payload: { user: User; token: string } }
  | { type: "auth/logout" }
  | { type: "auth/switchRole"; payload: UserRole }
  // Company Actions
  | { type: "company/setProfile"; payload: CompanyProfile }
  | { type: "company/setSector"; payload: { sector: string; category?: string } }
  | { type: "company/setBranches"; payload: CompanyBranch[] }
  // Workforce Actions
  | { type: "workforce/setEmployees"; payload: Employee[] }
  | { type: "workforce/setFilters"; payload: { search?: string; department?: string; status?: string } }
  | { type: "workforce/selectEmployee"; payload: Employee | null }
  | { type: "workforce/setCursor"; payload: string | null }
  // Transfer Actions
  | { type: "transfers/setPendingCount"; payload: number }
  | { type: "transfers/refreshTrigger" }
  // UI Actions
  | { type: "ui/setTheme"; payload: "light" | "dark" }
  | { type: "ui/toggleSidebar" }
  | { type: "ui/setActiveModal"; payload: string | null };

// =============================================================================
// ROOT REDUCER
// =============================================================================

function rootReducer(state: RootState, action: AppAction): RootState {
  switch (action.type) {
    case "auth/setCredentials": {
      const { user, token } = action.payload;
      storageManager.saveAuthSession(token, user);
      return {
        ...state,
        auth: {
          user,
          token,
          isAuthenticated: true,
          role: user.role || "employee",
          branchScope: user.accessScope || "assigned_branch_only",
        },
      };
    }

    case "auth/logout": {
      storageManager.clearAuthSession();
      return {
        ...state,
        auth: {
          user: null,
          token: null,
          isAuthenticated: false,
          role: "employee",
          branchScope: "assigned_branch_only",
        },
      };
    }

    case "auth/switchRole": {
      if (!state.auth.user) return state;
      const updatedUser: User = { ...state.auth.user, role: action.payload };
      storageManager.setLocal(StorageKeys.LOCAL_USER, updatedUser);
      return {
        ...state,
        auth: {
          ...state.auth,
          user: updatedUser,
          role: action.payload,
        },
      };
    }

    case "company/setProfile": {
      storageManager.setLocal(StorageKeys.LOCAL_COMPANY, action.payload);
      return {
        ...state,
        company: {
          ...state.company,
          profile: action.payload,
          branches: action.payload.branches || state.company.branches,
        },
      };
    }

    case "company/setSector": {
      storageManager.setLocal(StorageKeys.LOCAL_ACTIVE_SECTOR, action.payload);
      return {
        ...state,
        company: {
          ...state.company,
          activeSector: action.payload.sector,
          activeCategory: action.payload.category || state.company.activeCategory,
        },
      };
    }

    case "company/setBranches": {
      return {
        ...state,
        company: {
          ...state.company,
          branches: action.payload,
        },
      };
    }

    case "workforce/setEmployees": {
      return {
        ...state,
        workforce: {
          ...state.workforce,
          employees: action.payload,
        },
      };
    }

    case "workforce/setFilters": {
      // Ephemeral Session Storage sync for active search
      if (action.payload.search !== undefined) {
        storageManager.setSession(StorageKeys.SESSION_SEARCH_QUERY, action.payload.search);
      }
      return {
        ...state,
        workforce: {
          ...state.workforce,
          searchQuery: action.payload.search ?? state.workforce.searchQuery,
          departmentFilter: action.payload.department ?? state.workforce.departmentFilter,
          statusFilter: action.payload.status ?? state.workforce.statusFilter,
        },
      };
    }

    case "workforce/selectEmployee": {
      return {
        ...state,
        workforce: {
          ...state.workforce,
          selectedEmployee: action.payload,
        },
      };
    }

    case "workforce/setCursor": {
      return {
        ...state,
        workforce: {
          ...state.workforce,
          cursor: action.payload,
        },
      };
    }

    case "transfers/setPendingCount": {
      return {
        ...state,
        transfers: {
          ...state.transfers,
          pendingCount: action.payload,
          lastUpdated: Date.now(),
        },
      };
    }

    case "transfers/refreshTrigger": {
      return {
        ...state,
        transfers: {
          ...state.transfers,
          lastUpdated: Date.now(),
        },
      };
    }

    case "ui/setTheme": {
      storageManager.setLocal(StorageKeys.LOCAL_THEME, action.payload);
      return {
        ...state,
        ui: {
          ...state.ui,
          theme: action.payload,
        },
      };
    }

    case "ui/toggleSidebar": {
      return {
        ...state,
        ui: {
          ...state.ui,
          sidebarCollapsed: !state.ui.sidebarCollapsed,
        },
      };
    }

    case "ui/setActiveModal": {
      return {
        ...state,
        ui: {
          ...state.ui,
          activeModal: action.payload,
        },
      };
    }

    default:
      return state;
  }
}

// =============================================================================
// REACT CONTEXT & STORE PROVIDER
// =============================================================================

interface StoreContextType {
  state: RootState;
  dispatch: React.Dispatch<AppAction>;
}

const StoreContext = createContext<StoreContextType | undefined>(undefined);

export function GlobalStoreProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(rootReducer, initialRootState);

  // Hydrate Store from Multi-Tier Storage (Cookies + LocalStorage) on mount
  useEffect(() => {
    try {
      const token = storageManager.getAuthToken();
      const user = storageManager.getLocal<User | null>(StorageKeys.LOCAL_USER, null);
      if (token && user) {
        dispatch({ type: "auth/setCredentials", payload: { user, token } });
      }

      const company = storageManager.getLocal<CompanyProfile | null>(StorageKeys.LOCAL_COMPANY, null);
      if (company) {
        dispatch({ type: "company/setProfile", payload: company });
      }

      const theme = storageManager.getLocal<"light" | "dark">(StorageKeys.LOCAL_THEME, "light");
      dispatch({ type: "ui/setTheme", payload: theme });
    } catch (e) {
      console.error("Store hydration error:", e);
    }
  }, []);

  const value = useMemo(() => ({ state, dispatch }), [state]);

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>;
}

// =============================================================================
// CUSTOM HOOKS (Redux / Vuex Style Selectors & Dispatch)
// =============================================================================

export function useAppDispatch(): React.Dispatch<AppAction> {
  const context = useContext(StoreContext);
  if (!context) {
    throw new Error("useAppDispatch must be used within GlobalStoreProvider");
  }
  return context.dispatch;
}

export function useAppSelector<T>(selector: (state: RootState) => T): T {
  const context = useContext(StoreContext);
  if (!context) {
    throw new Error("useAppSelector must be used within GlobalStoreProvider");
  }
  return selector(context.state);
}

export function useGlobalStore() {
  const context = useContext(StoreContext);
  if (!context) {
    throw new Error("useGlobalStore must be used within GlobalStoreProvider");
  }
  return context;
}
