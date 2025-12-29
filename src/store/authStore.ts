import { create } from 'zustand';

interface User {
  id: number;
  uuid: string;
  username: string;
  email: string;
  mfaEnabled?: boolean;
  roles: Array<{
    id: number;
    name: string;
    displayName: string;
    permissions: Array<{
      id: number;
      name: string;
      resource: string;
      action: string;
    }>;
  }>;
}

interface AuthStore {
  user: User | null;
  accessToken: string | null;
  isAuthenticated: boolean;

  login: (user: User, accessToken: string, refreshToken: string) => void;
  logout: () => void;
  hasPermission: (permission: string) => boolean;
  hasAnyPermission: (...permissions: string[]) => boolean;
  getUserRoles: () => string[];
}

export const useAuthStore = create<AuthStore>((set, get) => ({
  user: JSON.parse(localStorage.getItem('user') || 'null'),
  accessToken: localStorage.getItem('accessToken'),
  isAuthenticated: !!localStorage.getItem('accessToken'),

  login: (user, accessToken, refreshToken) => {
    localStorage.setItem('user', JSON.stringify(user));
    localStorage.setItem('accessToken', accessToken);
    localStorage.setItem('refreshToken', refreshToken);
    set({ user, accessToken, isAuthenticated: true });
  },

  logout: () => {
    localStorage.removeItem('user');
    localStorage.removeItem('accessToken');
    localStorage.removeItem('refreshToken');
    set({ user: null, accessToken: null, isAuthenticated: false });
  },

  hasPermission: (permission: string) => {
    const { user } = get();
    if (!user || !user.roles || !Array.isArray(user.roles)) return false;

    return user.roles.some(role =>
      role.permissions && Array.isArray(role.permissions) && role.permissions.some(p => p.name === permission)
    );
  },

  hasAnyPermission: (...permissions: string[]) => {
    const { hasPermission } = get();
    return permissions.some(p => hasPermission(p));
  },

  getUserRoles: () => {
    const { user } = get();
    if (!user) return [];
    return user.roles.map(r => r.name);
  },
}));
