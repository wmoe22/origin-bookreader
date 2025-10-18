'use client'

import { Button } from "@/components/ui/button"
import {
    Field,
    FieldDescription,
    FieldGroup,
    FieldLabel,
} from "@/components/ui/field"
import {
    InputOTP,
    InputOTPGroup,
    InputOTPSeparator,
    InputOTPSlot,
} from "@/components/ui/input-otp"
import { cn } from "@/lib/utils"
import { createClient } from "@/utils/supabase/client"
import { useRouter, useSearchParams } from "next/navigation"
import { useState } from "react"

export function OTPForm({ className, ...props }: React.ComponentProps<"div">) {
    const [otp, setOtp] = useState("")
    const [isLoading, setIsLoading] = useState(false)
    const [error, setError] = useState("")
    const router = useRouter()
    const searchParams = useSearchParams()
    const email = searchParams.get('email')
    const supabase = createClient()

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault()
        if (otp.length !== 6) {
            setError("Please enter a valid 6-digit code")
            return
        }

        setIsLoading(true)
        setError("")

        try {
            const { error } = await supabase.auth.verifyOtp({
                email: email || '',
                token: otp,
                type: 'signup'
            })

            if (error) {
                setError(error.message)
            } else {
                router.push("/dashboard")
            }
        } catch (err) {
            setError("An unexpected error occurred")
        } finally {
            setIsLoading(false)
        }
    }

    const handleResend = async () => {
        if (!email) {
            setError("Email not found. Please go back to sign up.")
            return
        }

        setIsLoading(true)
        try {
            const { error } = await supabase.auth.resend({
                type: 'signup',
                email: email
            })

            if (error) {
                setError(error.message)
            } else {
                setError("")
                // Show success message or toast
            }
        } catch (err) {
            setError("Failed to resend code")
        } finally {
            setIsLoading(false)
        }
    }

    return (
        <div className={cn("flex flex-col gap-6", className)} {...props}>
            <form onSubmit={handleSubmit}>
                <FieldGroup>
                    <div className="flex flex-col items-center gap-1 text-center">
                        <h1 className="text-2xl font-bold">Enter verification code</h1>
                        <p className="text-muted-foreground text-sm text-balance">
                            We sent a 6-digit code to {email ? email : 'your email'}.
                        </p>
                    </div>
                    {error && (
                        <div className="text-destructive text-sm text-center">
                            {error}
                        </div>
                    )}
                    <Field>
                        <FieldLabel htmlFor="otp" className="sr-only">
                            Verification code
                        </FieldLabel>
                        <InputOTP
                            maxLength={6}
                            id="otp"
                            value={otp}
                            onChange={setOtp}
                            required
                        >
                            <InputOTPGroup className="gap-2 *:data-[slot=input-otp-slot]:rounded-md *:data-[slot=input-otp-slot]:border">
                                <InputOTPSlot index={0} />
                                <InputOTPSlot index={1} />
                            </InputOTPGroup>
                            <InputOTPSeparator />
                            <InputOTPGroup className="gap-2 *:data-[slot=input-otp-slot]:rounded-md *:data-[slot=input-otp-slot]:border">
                                <InputOTPSlot index={2} />
                                <InputOTPSlot index={3} />
                            </InputOTPGroup>
                            <InputOTPSeparator />
                            <InputOTPGroup className="gap-2 *:data-[slot=input-otp-slot]:rounded-md *:data-[slot=input-otp-slot]:border">
                                <InputOTPSlot index={4} />
                                <InputOTPSlot index={5} />
                            </InputOTPGroup>
                        </InputOTP>
                        <FieldDescription className="text-center">
                            Enter the 6-digit code sent to your email.
                        </FieldDescription>
                    </Field>
                    <Button type="submit" disabled={isLoading || otp.length !== 6}>
                        {isLoading ? "Verifying..." : "Verify"}
                    </Button>
                    <FieldDescription className="text-center">
                        Didn&apos;t receive the code? {" "}
                        <button
                            type="button"
                            onClick={handleResend}
                            disabled={isLoading}
                            className="text-primary hover:underline"
                        >
                            Resend
                        </button>
                    </FieldDescription>
                </FieldGroup>
            </form>
        </div>
    )
}
