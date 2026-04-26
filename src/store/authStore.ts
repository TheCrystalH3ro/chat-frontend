import { persist } from "zustand/middleware";
import type { AuthUser } from "../types";
import { create } from "zustand";

type AuthStore = 
{
    user: AuthUser | null,
    login: (user: AuthUser) => void,
    logout: () => void,
    isAdmin: () => boolean
};

export const useAuthStore = create<AuthStore>()(
    persist(
        (set, get) => ({
            user: null,
            login: (user) => set({ user }),
            logout: () => set({ user: null }),
            isAdmin: () => get().user?.role === 'ADMIN'
        }),
        { name: 'auth-storage' }
    )
);