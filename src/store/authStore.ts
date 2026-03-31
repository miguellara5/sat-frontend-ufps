import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export type UserRole =
  | 'ADMIN'
  | 'VICERRECTOR'
  | 'PSICOLOGO'
  | 'MEDICO'
  | 'TUTOR'
  | 'COORDINADOR'
  | 'DOCENTE'
  | 'ESTUDIANTE';

export interface User {
  sub: string;
  roles: UserRole[];
  exp?: number;
}

interface AuthState {
  token: string | null;
  refreshToken: string | null;
  user: User | null;
  lastActivityAt: number | null;
  login: (token: string, refreshToken: string, user: User) => void;
  logout: () => void;
  refreshActivity: () => void;
  hasRole: (role: UserRole) => boolean;
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set, get) => ({
      token: null,
      refreshToken: null,
      user: null,
      lastActivityAt: null,
      login: (token, refreshToken, user) =>
        set({
          token,
          refreshToken,
          user,
          lastActivityAt: Date.now(),
        }),
      logout: () =>
        set({
          token: null,
          refreshToken: null,
          user: null,
          lastActivityAt: null,
        }),
      refreshActivity: () =>
        set((state) =>
          state.token ? { ...state, lastActivityAt: Date.now() } : state
        ),
      hasRole: (role: UserRole) => {
        const { user } = get();
        return user?.roles.includes(role) ?? false;
      },
    }),
    { name: 'sat-auth' }
  )
);
