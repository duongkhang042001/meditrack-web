import { create } from "zustand"
import { persist } from "zustand/middleware"
import type { User } from "../types/users"
import { authService } from "../services/authService"
import axiosInstance from "../config/axiosInstance"

interface AuthState {
  user: User | null
  token: string | null
  refreshToken: string | null
  isAuthenticated: boolean
  isLoading: boolean
  error: string | null
}

interface AuthActions {
  login: (email: string, password: string) => Promise<void>
  logout: () => void
  setUser: (user: User, token: string, refreshToken: string) => void
  clearError: () => void
  setLoading: (loading: boolean) => void
  setError: (error: string) => void
  refreshAuthToken: () => Promise<void>
  getCurrentUser: () => Promise<void>
}

type AuthStore = AuthState & AuthActions

export const useAuthStore = create<AuthStore>()(
  persist(
    (set) => ({
      // State
      user: null,
      token: null,
      refreshToken: null,
      isAuthenticated: false,
      isLoading: false,
      error: null,

      // Actions
      login: async (email: string, password: string) => {
        set({ isLoading: true, error: null })

        try {
          const response = await authService.login(email, password);

          if (response.status === 200) {
            const { accessToken, refreshToken } = response.data;

            axiosInstance.defaults.headers.common["Authorization"] = `Bearer ${accessToken}`;

            const userResponse = await authService.getCurrentUser();

            const userData = userResponse.data;

            set({
              user: userData,
              token: accessToken,
              refreshToken: refreshToken,
              isAuthenticated: true,
              isLoading: false,
              error: null,
            });
          } else {
            throw new Error(response.message || "Đăng nhập thất bại");
          }
        } catch (error) {
          set({
            isLoading: false,
            error: error instanceof Error ? error.message : "Đăng nhập thất bại",
          });
          throw error;
        }
      },

      logout: () => {
        delete axiosInstance.defaults.headers.common["Authorization"];

        set({
          user: null,
          token: null,
          refreshToken: null,
          isAuthenticated: false,
          error: null,
        });
      },

      setUser: (user: User, token: string, refreshToken: string) => {
        axiosInstance.defaults.headers.common["Authorization"] = `Bearer ${token}`;

        set({
          user,
          token,
          refreshToken,
          isAuthenticated: true,
          error: null,
        });
      },

      clearError: () => {
        set({ error: null });
      },

      setLoading: (loading: boolean) => {
        set({ isLoading: loading });
      },

      setError: (error: string) => {
        set({ error });
      },

      refreshAuthToken: async () => {
        const state = useAuthStore.getState();
        const currentRefreshToken = state.refreshToken;

        if (!currentRefreshToken) {
          throw new Error("No refresh token available");
        }

        try {
          const response = await authService.refreshToken(currentRefreshToken);

          if (response.status === 200) {
            const { accessToken, refreshToken } = response.data;

            // Update tokens
            set({
              token: accessToken,
              refreshToken: refreshToken
            });

            // Update axios headers
            axiosInstance.defaults.headers.common["Authorization"] = `Bearer ${accessToken}`;
          } else {
            throw new Error("Failed to refresh token");
          }
        } catch (error) {
          // If refresh fails, logout user
          useAuthStore.getState().logout();
          throw error;
        }
      },

      getCurrentUser: async () => {
        set({ isLoading: true });

        try {
          const response = await authService.getCurrentUser();

          if (response.status === 200) {
            set({
              user: response.data,
              isLoading: false
            });
          } else {
            throw new Error("Failed to get current user");
          }
        } catch (error) {
          set({ isLoading: false });
          throw error;
        }
      },
    }),
    {
      name: "auth-storage",
      partialize: (state) => ({
        user: state.user,
        token: state.token,
        refreshToken: state.refreshToken,
        isAuthenticated: state.isAuthenticated,
      }),
    },
  ),
)
