import { create } from 'zustand';

export interface User {
  id: string;
  name: string;
  email: string;
  avatar?: string;
  role: 'admin' | 'analyst' | 'viewer';
  plan: 'free' | 'pro' | 'enterprise';
}

interface AuthState {
  user: User | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  login: (email: string, password: string) => Promise<void>;
  logout: () => void;
  setUser: (user: User) => void;
}

export const useAuthStore = create<AuthState>((set) => ({
  user: {
    id: '1',
    name: 'Alex Morgan',
    email: 'alex.morgan@phishguard.io',
    avatar: undefined,
    role: 'admin',
    plan: 'enterprise',
  },
  isAuthenticated: true,
  isLoading: false,
  login: async (_email: string, _password: string) => {
    set({ isLoading: true });
    await new Promise((resolve) => setTimeout(resolve, 1500));
    set({
      user: {
        id: '1',
        name: 'Alex Morgan',
        email: 'alex.morgan@phishguard.io',
        role: 'admin',
        plan: 'enterprise',
      },
      isAuthenticated: true,
      isLoading: false,
    });
  },
  logout: () => {
    set({ user: null, isAuthenticated: false });
  },
  setUser: (user: User) => set({ user }),
}));
