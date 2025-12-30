import { User } from '@supabase/supabase-js'
import { create } from 'zustand'

interface AuthState {
    user: User | null
    loading: boolean
    setUser: (user: User | null) => void
    setLoading: (loading: boolean) => void
    clear: () => void
}

export const useAuthStore = create<AuthState>((set) => ({
    user: null,
    loading: true,
    setUser: (user) => {
        console.debug('[auth] setUser', user)
        set(() => ({ user }))
    },
    setLoading: (loading) => {
        console.debug('[auth] setLoading', loading)
        set(() => ({ loading }))
    },
    clear: () => set(() => ({ user: null, loading: false })),
}))