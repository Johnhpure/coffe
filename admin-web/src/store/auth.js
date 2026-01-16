import { create } from 'zustand'
import { persist } from 'zustand/middleware'

export const useAuthStore = create(
  persist(
    (set) => ({
      token: null,
      userInfo: null,

      setAuth: (token, userInfo) => set({ token, userInfo }),

      logout: () => set({ token: null, userInfo: null }),
    }),
    {
      name: 'coffee-admin-auth',
      partialize: (state) => ({ token: state.token, userInfo: state.userInfo }),
    }
  )
)
