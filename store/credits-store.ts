import { create } from 'zustand'

interface UserCredits {
    credits: number
    dailyCreditsUsed: number
    lastCreditReset: Date
}

interface CreditsState {
    userCredits: UserCredits | null
    loading: boolean
    setUserCredits: (credits: UserCredits) => void
    setLoading: (loading: boolean) => void
    updateCredits: (credits: number) => void
    updateDailyCredits: (used: number) => void
    getTotalAvailableCredits: () => number
}

export const useCreditsStore = create<CreditsState>((set, get) => ({
    userCredits: null,
    loading: false,
    setUserCredits: (credits) => set({ userCredits: credits }),
    setLoading: (loading) => set({ loading }),
    updateCredits: (credits) =>
        set((state) =>
            state.userCredits
                ? { userCredits: { ...state.userCredits, credits } }
                : state
        ),
    updateDailyCredits: (used) =>
        set((state) =>
            state.userCredits
                ? { userCredits: { ...state.userCredits, dailyCreditsUsed: used } }
                : state
        ),
    getTotalAvailableCredits: () => {
        const { userCredits } = get()
        if (!userCredits) return 0

        const today = new Date().toDateString()
        const lastReset = userCredits.lastCreditReset.toDateString()
        const dailyCreditsAvailable = today === lastReset
            ? Math.max(0, 3 - userCredits.dailyCreditsUsed)
            : 3

        return userCredits.credits + dailyCreditsAvailable
    },
}))