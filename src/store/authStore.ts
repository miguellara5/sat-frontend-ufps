import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export interface User {
  id?: number | string;
  nombre?: string;
  username: string;
  rol: string;
  email?: string;
}

interface AuthState {
  token: string | null;
  user: User | null;
  tokenExpiresAt: number | null;
  lastActivityAt: number | null;
  login: (token: string, user: User) => void;
  logout: () => void;
  refreshActivity: () => void;
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      token: null,
      user: null,
      tokenExpiresAt: null,
      lastActivityAt: null,
      login: (token, user) =>
        set({
          token,
          user,
          tokenExpiresAt: Date.now() + 24 * 60 * 60 * 1000, // 24h
          lastActivityAt: Date.now(),
        }),
      logout: () =>
        set({
          token: null,
          user: null,
          tokenExpiresAt: null,
          lastActivityAt: null,
        }),
      refreshActivity: () =>
        set((state) =>
          state.token
            ? {
                ...state,
                lastActivityAt: Date.now(),
              }
            : state
        ),
    }),
    { name: 'auth-storage' }
  )
);
