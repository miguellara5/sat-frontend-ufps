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
  | 'DIRECTOR'
  | 'ESTUDIANTE';

export interface User {
  // Campos del JWT (rama SAT-alerts)
  sub?: string;
  roles?: UserRole[];
  exp?: number;
  // Campos del perfil de usuario (rama main)
  id?: number | string;
  nombre?: string;
  username?: string;
  rol?: string;
  email?: string;
}

export interface AuthState {
  token: string | null;
  refreshToken: string | null;
  user: User | null;
  lastActivityAt: number | null;
  login: (token: string, refreshToken: string, user: User) => void;
  logout: () => void;
  refreshActivity: () => void;
  hasRole: (role: UserRole) => boolean;
  updateUser: (patch: Partial<User>) => void;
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
        if (!user) return false;
        return user.roles?.includes(role) ?? user.rol === role;
      },
      updateUser: (patch) =>
        set((state) =>
          state.user ? { user: { ...state.user, ...patch } } : state
        ),
    }),
    { name: 'sat-auth' }
  )
);
