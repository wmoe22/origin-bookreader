import { createClient } from "@/utils/supabase/client";

export const signUp = async (email: string, password: string) => {
    const supabase = createClient();
    const { data, error } = await supabase.auth.signUp({
        email,
        password,
    })
    return { data, error }
}

export const signIn = async (email: string, password: string) => {
    const supabase = createClient();
    const { data, error } = await supabase.auth.signInWithPassword({
        email,
        password,
    })
    return { data, error }
}

export const signOut = async () => {
    const supabase = createClient();
    const { error } = await supabase.auth.signOut()
    return { error }
}

export const getCurrentUser = async () => {
    const supabase = createClient();
    const { data: { user } } = await supabase.auth.getUser()
    return user
}

export const resetDailyCredits = async (userId: string) => {
    const supabase = createClient();

    const today = new Date().toISOString().split('T')[0]

    const { data, error } = await supabase
        .from('users')
        .update({
            daily_credits_used: 0,
            last_credit_reset: today
        })
        .eq('id', userId)
        .select()
        .single()

    return { data, error }
}

export const useCredits = async (userId: string, amount: number) => {
    const supabase = createClient();

    const { data: user, error: fetchError } = await supabase
        .from('users')
        .select('*')
        .eq('id', userId)
        .single()

    if (fetchError || !user) return { error: fetchError }

    const today = new Date().toISOString().split('T')[0]
    const lastReset = user.last_credit_reset

    // Reset daily credits if it's a new day
    if (lastReset !== today) {
        await resetDailyCredits(userId)
        user.daily_credits_used = 0
    }

    // Check if user has enough credits
    const totalAvailable = user.credits + (3 - user.daily_credits_used) // 3 free daily credits
    if (totalAvailable < amount) {
        return { error: { message: 'Insufficient credits' } }
    }

    // Deduct from daily credits first, then paid credits
    let newDailyUsed = user.daily_credits_used
    let newCredits = user.credits

    if (user.daily_credits_used < 3) {
        const dailyToUse = Math.min(amount, 3 - user.daily_credits_used)
        newDailyUsed += dailyToUse
        amount -= dailyToUse
    }

    if (amount > 0) {
        newCredits -= amount
    }

    const { data, error } = await supabase
        .from('users')
        .update({
            credits: newCredits,
            daily_credits_used: newDailyUsed
        })
        .eq('id', userId)
        .select()
        .single()

    return { data, error }
}