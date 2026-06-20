import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export interface User {
  id: string;
  email: string;
  name: string;
  avatar: string;
  cyberSafetyScore: number;
}

interface AuthState {
  user: User | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  login: (email: string, password: string) => Promise<void>;
  register: (email: string, password: string, name: string) => Promise<void>;
  logout: () => void;
  updateSafetyScore: (score: number) => void;
}

const generateId = (): string =>
  `usr_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 9)}`;

const generateAvatar = (name: string): string => {
  const parts = name.trim().split(/\s+/);
  const initials =
    parts.length >= 2
      ? `${parts[0][0]}${parts[1][0]}`.toUpperCase()
      : name.slice(0, 2).toUpperCase();
  return initials;
};

const randomSafetyScore = (): number =>
  Math.floor(Math.random() * (95 - 60 + 1)) + 60;

export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      user: null,
      isAuthenticated: false,
      isLoading: false,

      login: async (email: string, _password: string) => {
        set({ isLoading: true });

        return new Promise<void>((resolve, reject) => {
          setTimeout(() => {
            if (!email || !_password) {
              set({ isLoading: false });
              reject(new Error('Email and password are required'));
              return;
            }

            const namePart = email.split('@')[0];
            const displayName = namePart
              .replace(/[._-]/g, ' ')
              .replace(/\b\w/g, (c) => c.toUpperCase());

            const user: User = {
              id: generateId(),
              email,
              name: displayName,
              avatar: generateAvatar(displayName),
              cyberSafetyScore: randomSafetyScore(),
            };

            set({ user, isAuthenticated: true, isLoading: false });
            resolve();
          }, 1000);
        });
      },

      register: async (email: string, _password: string, name: string) => {
        set({ isLoading: true });

        return new Promise<void>((resolve, reject) => {
          setTimeout(() => {
            if (!email || !_password || !name) {
              set({ isLoading: false });
              reject(new Error('All fields are required'));
              return;
            }

            const user: User = {
              id: generateId(),
              email,
              name,
              avatar: generateAvatar(name),
              cyberSafetyScore: randomSafetyScore(),
            };

            set({ user, isAuthenticated: true, isLoading: false });
            resolve();
          }, 1000);
        });
      },

      logout: () => {
        set({ user: null, isAuthenticated: false, isLoading: false });
      },

      updateSafetyScore: (score: number) => {
        set((state) => {
          if (!state.user) return state;
          const clamped = Math.max(0, Math.min(100, score));
          return {
            user: { ...state.user, cyberSafetyScore: clamped },
          };
        });
      },
    }),
    {
      name: 'phishguard-auth',
      partialize: (state) => ({
        user: state.user,
        isAuthenticated: state.isAuthenticated,
      }),
    },
  ),
);
