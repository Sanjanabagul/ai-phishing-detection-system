import { create } from 'zustand';
import type { User } from '@/types';

interface AuthState {
  user: User;
  isAuthenticated: boolean;
  setUser: (user: Partial<User>) => void;
  logout: () => void;
}

const defaultUser: User = {
  id: 'usr_1',
  name: 'Alex Morgan',
  email: 'alex@phishguard.io',
  avatar: undefined,
  plan: 'pro',
  cyberSafetyScore: 78,
  totalScans: 247,
  threatsBlocked: 34,
  joinedAt: '2025-09-15T10:00:00Z',
};

export const useAuthStore = create<AuthState>((set) => ({
  user: defaultUser,
  isAuthenticated: true,
  setUser: (partial) =>
    set((state) => ({ user: { ...state.user, ...partial } })),
  logout: () => set({ isAuthenticated: false }),
}));
