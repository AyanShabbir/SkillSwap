// store/authStore.js
// Manages the logged-in user state. Persisted to localStorage so sessions survive page refresh.

import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { connectSocket, disconnectSocket } from '../services/socket';

export const useAuthStore = create(
  persist(
    (set, get) => ({
      user:  null,
      token: null,
      isAuthenticated: false,

      setAuth: ({ user, token }) => {
        set({ user, token, isAuthenticated: true });
        // Connect real-time when the user logs in
        connectSocket(token);
      },

      updateUser: (updates) => {
        set((state) => ({
          user: state.user ? { ...state.user, ...updates } : null,
        }));
      },

      logout: () => {
        disconnectSocket();
        set({ user: null, token: null, isAuthenticated: false });
      },
    }),
    {
      name: 'skillswap-auth',
      // Only persist what we need — don't store derived state
      partialize: (state) => ({ user: state.user, token: state.token }),
      onRehydrateStorage: () => (state) => {
        // Reconnect the socket when the page loads with a stored session
        if (state?.token) {
          state.isAuthenticated = true;
          connectSocket(state.token);
        }
      },
    }
  )
);