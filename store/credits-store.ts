import { create } from 'zustand'

type Plan = 'FREE' | 'BASIC' | 'ULTRA'

interface UserCredits {
    credits: number
    dailyCreditsUsed: number
    lastCreditReset: Date
    plan?: Plan
}

interface CreditsState {
    userCredits: UserCredits | null
    loading: boolean
    setUserCredits: (credits: UserCredits) => void
    setLoading: (loading: boolean) => void
    updateCredits: (credits: number) => void
    updateDailyCredits: (used: number) => void
    updatePlan: (plan: Plan) => void
    getTotalAvailableCredits: () => number
    isUltraUser: () => boolean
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
    updatePlan: (plan) =>
        set((state) =>
            state.userCredits
                ? { userCredits: { ...state.userCredits, plan } }
                : state
        ),
    getTotalAvailableCredits: () => {
        const { userCredits } = get()
        if (!userCredits) return 0

        // Ultra users have unlimited credits
        if (userCredits.plan === 'ULTRA') return Infinity

        const today = new Date().toDateString()
        const lastReset = userCredits.lastCreditReset.toDateString()
        const dailyCreditsAvailable = today === lastReset
            ? Math.max(0, 3 - userCredits.dailyCreditsUsed)
            : 3

        return userCredits.credits + dailyCreditsAvailable
    },
    isUltraUser: () => {
        const { userCredits } = get()
        return userCredits?.plan === 'ULTRA'
    },
}))