import { apiClient } from '../../../lib/axios';
import { useAuthStore } from '../../../store/authStore';
import type { User, UserRole } from '../../../store/authStore';

function parseJwt(token: string): { sub: string; roles: UserRole[]; exp: number } | null {
  try {
    const payload = JSON.parse(atob(token.split('.')[1]));
    return {
      sub: payload.sub ?? '',
      roles: payload.roles ?? [],
      exp: payload.exp ?? 0,
    };
  } catch {
    return null;
  }
}

export const authService = {
  login: async (username: string, password: string) => {
    const response = await apiClient.post('/api/auth/login', { username, password });
    const { accessToken, refreshToken } = response.data;

    const payload = parseJwt(accessToken);
    const user: User = payload
      ? { sub: payload.sub, roles: payload.roles, exp: payload.exp }
      : { sub: username, roles: [] };

    useAuthStore.getState().login(accessToken, refreshToken ?? '', user);
    return response.data;
  },

  logout: () => {
    useAuthStore.getState().logout();
  },
};

