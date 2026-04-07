import { create } from "zustand";
import { persist } from "zustand/middleware";

/* =========================
   AUTH STORE
========================= */
export const useAuthStore = create(
  persist(
    (set, get) => ({
      token: null,
      user: null,
      isAuthenticated: false,

      // Set auth after login
      setAuth: (token, user) =>
        set({
          token,
          user,
          isAuthenticated: true,
        }),

      // Logout user
      logout: () => {
        set({
          token: null,
          user: null,
          isAuthenticated: false,
        });
      },

      // Update user profile
      updateUser: (user) =>
        set((state) => ({
          user: { ...state.user, ...user },
        })),
    }),
    {
      name: "booknest-auth", // localStorage key

      // Only persist required fields
      partialize: (state) => ({
        token: state.token,
        user: state.user,
        isAuthenticated: state.isAuthenticated,
      }),
    }
  )
);

/* =========================
   CART STORE
========================= */
export const useCartStore = create((set, get) => ({
  itemCount: 0,

  setItemCount: (count) => set({ itemCount: count }),

  increment: () =>
    set((state) => ({
      itemCount: state.itemCount + 1,
    })),

  decrement: () =>
    set((state) => ({
      itemCount: Math.max(0, state.itemCount - 1),
    })),

  resetCart: () => set({ itemCount: 0 }),
}));