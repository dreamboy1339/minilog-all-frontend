import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { JwtPayload, Role, UserResponse } from '@/types';

interface AuthState {
  jwt: string | null;
  user: UserResponse | null;
  setAuth: (jwt: string, user: UserResponse) => void;
  setUser: (user: UserResponse) => void;
  logout: () => void;
  hasRole: (role: Role) => boolean;
}

export function decodeJwt(token: string): JwtPayload | null {
  try {
    const payload = token.split('.')[1];
    if (!payload) return null;
    const normalized = payload.replace(/-/g, '+').replace(/_/g, '/');
    const padded = normalized + '='.repeat((4 - (normalized.length % 4)) % 4);
    const json = atob(padded);
    return JSON.parse(decodeURIComponent(escape(json))) as JwtPayload;
  } catch {
    return null;
  }
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set, get) => ({
      jwt: null,
      user: null,
      setAuth: (jwt, user) => set({ jwt, user }),
      setUser: (user) => set({ user }),
      logout: () => set({ jwt: null, user: null }),
      hasRole: (role) => {
        const roles = get().user?.roles;
        return roles ? roles.includes(role) : false;
      },
    }),
    {
      name: 'minilog-auth',
      partialize: (state) => ({ jwt: state.jwt, user: state.user }),
    },
  ),
);
