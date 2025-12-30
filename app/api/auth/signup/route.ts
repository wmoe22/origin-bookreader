import { createClient } from "@/utils/supabase/server"
import { NextResponse } from "next/server"

export async function POST(request: Request) {
    try {
        const { email, password, name, referralCode } = await request.json()

        if (!email || !password) {
            return NextResponse.json(
                { error: "Email and password are required" },
                { status: 400 }
            )
        }

        if (password.length < 8) {
            return NextResponse.json(
                { error: "Password must be at least 8 characters long" },
                { status: 400 }
            )
        }

        const supabase = await createClient()

        const { data, error } = await supabase.auth.signUp({
            email,
            password,
            options: {
                data: {
                    name: name || email.split('@')[0],
                    referral_code: referralCode || undefined,
                }
            }
        })

        if (error) {
            return NextResponse.json(
                { error: error.message },
                { status: 400 }
            )
        }

        return NextResponse.json({
            success: true,
            user: data.user,
            session: data.session,
            message: "Account created successfully! Please check your email to verify your account."
        })
    } catch (error) {
        console.error("Signup error:", error)
        return NextResponse.json(
            { error: "An error occurred during signup" },
            { status: 500 }
        )
    }
}
