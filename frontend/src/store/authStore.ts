import { create } from "zustand";
import { authApi } from "@/lib/auth";
import type { LoginRequest, RegisterRequest, UserRead } from "@/types/auth";

interface AuthState {
  user: UserRead | null;
  isLoading: boolean;
  isChecked: boolean;
  error: string | null;
  checkAuth: () => Promise<void>;
  login: (data: LoginRequest) => Promise<void>;
  register: (data: RegisterRequest) => Promise<void>;
  logout: () => Promise<void>;
  clearAuth: () => void;
  clearError: () => void;
}

export const useAuthStore = create<AuthState>((set) => ({
  user: null,
  isLoading: false,
  isChecked: false,
  error: null,

  checkAuth: async () => {
    set({ isLoading: true, error: null });
    try {
      const user = await authApi.me();
      set({ user, isChecked: true });
    } catch {
      set({ user: null, isChecked: true });
    } finally {
      set({ isLoading: false });
    }
  },

  login: async (data) => {
    set({ isLoading: true, error: null });
    try {
      const user = await authApi.login(data);
      set({ user, isChecked: true });
    } catch (error: unknown) {
      set({
        user: null,
        error: error instanceof Error ? error.message : "Login failed",
      });
      throw error;
    } finally {
      set({ isLoading: false });
    }
  },

  register: async (data) => {
    set({ isLoading: true, error: null });
    try {
      const user = await authApi.register(data);
      set({ user, isChecked: true });
    } catch (error: unknown) {
      set({
        user: null,
        error: error instanceof Error ? error.message : "Registration failed",
      });
      throw error;
    } finally {
      set({ isLoading: false });
    }
  },

  logout: async () => {
    set({ isLoading: true, error: null });
    try {
      await authApi.logout();
      set({ user: null, isChecked: true });
    } catch (error: unknown) {
      set({
        error: error instanceof Error ? error.message : "Logout failed",
      });
      throw error;
    } finally {
      set({ isLoading: false });
    }
  },

  clearAuth: () => set({ user: null, error: null, isChecked: true }),
  clearError: () => set({ error: null }),
}));
