import { create } from 'zustand';

export interface User {
  id?: number | string;
  nombre?: string;
  username: string;
  rol: string;
  email?: string;
}

interface AuthState {
  /** Access token en memoria (nunca en localStorage). */
  token: string | null;
  /** Info del usuario extraída del JWT al hacer login o silent refresh. */
  user: User | null;
  /** Cuándo expira el access token (epoch ms). */
  tokenExpiresAt: number | null;
  /**
   * true una vez que el AuthInitializer terminó de intentar
   * el silent refresh al cargar la app. Mientras sea false,
   * PrivateRoute no redirige — espera el resultado.
   */
  isInitialized: boolean;

  login: (token: string, user: User, expiresIn?: number) => void;
  setToken: (token: string, expiresIn?: number) => void;
  logout: () => void;
  setInitialized: () => void;
  updateUser: (patch: Partial<User>) => void;
}

export const useAuthStore = create<AuthState>()((set) => ({
  token:          null,
  user:           null,
  tokenExpiresAt: null,
  isInitialized:  false,

  login: (token, user, expiresIn) =>
    set({
      token,
      user,
      tokenExpiresAt: expiresIn ? Date.now() + expiresIn * 1000 : null,
      isInitialized: true,
    }),

  setToken: (token, expiresIn) =>
    set((state) => ({
      ...state,
      token,
      tokenExpiresAt: expiresIn ? Date.now() + expiresIn * 1000 : state.tokenExpiresAt,
    })),

  logout: () =>
    set({
      token:          null,
      user:           null,
      tokenExpiresAt: null,
    }),

  setInitialized: () => set({ isInitialized: true }),

  updateUser: (patch) =>
    set((state) =>
      state.user ? { user: { ...state.user, ...patch } } : state
    ),
}));
