import { create } from 'zustand';

export interface User {
  id?: number | string;
  nombre?: string;
  username: string;
  /** Código SIA del estudiante (claim `codigo` del JWT). */
  codigo?: string;
  /** Código de programa académico del jefe de plan (claim `programa` del JWT). */
  programa?: string;
  rol: string;
  roles?: string[];
  email?: string;
  /** true si el usuario aún no tiene contraseña propia (p.ej. primer login con Google). */
  requiresPasswordSetup?: boolean;
}

interface AuthState {
  token: string | null;
  user: User | null;
  /** Epoch ms - expiración del access token. */
  tokenExpiresAt: number | null;
  /** Epoch ms - fin de sesión (expiración del refresh). */
  sessionExpiresAt: number | null;
  isInitialized: boolean;

  login: (token: string, user: User, expiresIn?: number, sessionExpiresAt?: number) => void;
  setToken: (token: string, expiresIn?: number, sessionExpiresAt?: number) => void;
  logout: () => void;
  setInitialized: () => void;
  updateUser: (patch: Partial<User>) => void;
  isSessionExpired: () => boolean;
}

export const useAuthStore = create<AuthState>()((set, get) => ({
  token:            null,
  user:             null,
  tokenExpiresAt:   null,
  sessionExpiresAt: null,
  isInitialized:    false,

  login: (token, user, expiresIn, sessionExpiresAt) =>
    set({
      token,
      user,
      tokenExpiresAt: expiresIn ? Date.now() + expiresIn * 1000 : null,
      sessionExpiresAt: sessionExpiresAt
        ? sessionExpiresAt * 1000
        : null,
      isInitialized: true,
    }),

  setToken: (token, expiresIn, sessionExpiresAt) =>
    set((state) => ({
      token,
      tokenExpiresAt: expiresIn ? Date.now() + expiresIn * 1000 : state.tokenExpiresAt,
      sessionExpiresAt: sessionExpiresAt
        ? sessionExpiresAt * 1000
        : state.sessionExpiresAt,
    })),

  logout: () =>
    set({
      token:            null,
      user:             null,
      tokenExpiresAt:   null,
      sessionExpiresAt: null,
    }),

  setInitialized: () => set({ isInitialized: true }),

  updateUser: (patch) =>
    set((state) =>
      state.user ? { user: { ...state.user, ...patch } } : state
    ),

  isSessionExpired: () => {
    const { sessionExpiresAt } = get();
    return sessionExpiresAt != null && Date.now() >= sessionExpiresAt;
  },
}));
