import { create } from 'zustand'

interface CreditState {
    credits: number
    loading: boolean
    setCredits: (credits: number) => void
    setLoading: (loading: boolean) => void
    deductCredits: (amount: number) => void
    addCredits: (amount: number) => void
}

export const useCreditStore = create<CreditState>((set) => ({
    credits: 0,
    loading: false,
    setCredits: (credits) => set({ credits }),
    setLoading: (loading) => set({ loading }),
    deductCredits: (amount) => set((state) => ({ credits: Math.max(0, state.credits - amount) })),
    addCredits: (amount) => set((state) => ({ credits: state.credits + amount })),
}))