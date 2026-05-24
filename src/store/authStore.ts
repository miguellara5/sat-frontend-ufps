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
  refreshToken: string | null;
  user: User | null;
  tokenExpiresAt: number | null;
  lastActivityAt: number | null;
  login: (token: string, user: User, refreshToken?: string) => void;
  setToken: (token: string) => void;
  logout: () => void;
  refreshActivity: () => void;
  updateUser: (patch: Partial<User>) => void;
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      token: null,
      refreshToken: null,
      user: null,
      tokenExpiresAt: null,
      lastActivityAt: null,
      login: (token, user, refreshToken) =>
        set({
          token,
          refreshToken: refreshToken ?? null,
          user,
          tokenExpiresAt: Date.now() + 24 * 60 * 60 * 1000, // 24h
          lastActivityAt: Date.now(),
        }),
      setToken: (token) =>
        set((state) => ({
          ...state,
          token,
          tokenExpiresAt: Date.now() + 24 * 60 * 60 * 1000,
          lastActivityAt: Date.now(),
        })),
      logout: () =>
        set({
          token: null,
          refreshToken: null,
          user: null,
          tokenExpiresAt: null,
          lastActivityAt: null,
        }),
      updateUser: (patch) =>
        set((state) =>
          state.user ? { user: { ...state.user, ...patch } } : state
        ),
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
    {
      name: 'auth-storage',
      version: 1,
      migrate: (persistedState: unknown, version: number) => {
        const s = persistedState as Partial<AuthState>;
        // v0 → v1: el rol ADMIN fue unificado con VICERRECTOR
        if (version < 1 && s.user?.rol === 'ADMIN') {
          s.user = { ...s.user, rol: 'VICERRECTOR' };
        }
        return s as AuthState;
      },
    }
  )
);
