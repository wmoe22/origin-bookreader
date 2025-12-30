"use client"

import { Button } from "@/components/ui/button"
import { Dialog, DialogContent } from "@/components/ui/dialog"
import { useAuthStore } from "@/store/auth-store"
import { Check } from "lucide-react"
import { useEffect, useState } from "react"

interface ReferFriendDialogProps {
    open: boolean
    onOpenChange: (open: boolean) => void
}

export function ReferFriendDialog({
    open,
    onOpenChange
}: ReferFriendDialogProps) {
    const [copied, setCopied] = useState(false)
    const [referralCode, setReferralCode] = useState("")
    const [loading, setLoading] = useState(true)
    const { user } = useAuthStore()

    useEffect(() => {
        if (open && user) {
            fetchReferralCode()
        }
    }, [open, user])

    const fetchReferralCode = async () => {
        setLoading(true)
        try {
            const response = await fetch('/api/user/referral')
            const data = await response.json()
            if (data.referralCode) {
                setReferralCode(data.referralCode)
            }
        } catch (error) {
            console.error('Error fetching referral code:', error)
        } finally {
            setLoading(false)
        }
    }

    const referralLink = referralCode
        ? `${typeof window !== 'undefined' ? window.location.origin : ''}/referral/${referralCode}`
        : "Loading..."

    const handleCopyLink = async () => {
        try {
            await navigator.clipboard.writeText(referralLink)
            setCopied(true)
            setTimeout(() => setCopied(false), 2000)
        } catch (err) {
            console.error('Failed to copy:', err)
        }
    }

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="max-w-3xl bg-black text-white border-gray-800 p-0 overflow-hidden">
                <div className="relative">
                    {/* Hero Section with Gradient Background */}
                    <div className="relative h-64 flex items-center justify-center bg-gradient-to-br from-gray-700 via-gray-600 to-purple-900/30 overflow-hidden">
                        {/* Decorative shapes */}
                        <div className="absolute inset-0 opacity-20">
                            <div className="absolute top-10 left-20 w-32 h-48 bg-gray-400 transform -rotate-12 rounded-lg" />
                            <div className="absolute top-10 right-20 w-32 h-48 bg-gray-400 transform rotate-12 rounded-lg" />
                            <div className="absolute bottom-0 left-1/4 w-40 h-32 bg-gray-500 transform -rotate-6 rounded-lg" />
                            <div className="absolute bottom-0 right-1/4 w-40 h-32 bg-gray-500 transform rotate-6 rounded-lg" />
                        </div>

                        {/* Text Content */}
                        <div className="relative z-10 text-center px-8">
                            <h2 className="text-5xl font-bold mb-4 text-white drop-shadow-lg">
                                Refer a friend.
                            </h2>
                            <p className="text-4xl font-bold text-white drop-shadow-lg">
                                Earn 5 hours of listening
                            </p>
                        </div>
                    </div>

                    {/* Content Section */}
                    <div className="p-8">
                        <div className="mb-8">
                            <h3 className="text-2xl font-bold mb-3">
                                Get 5 more hours for every new user you refer.
                            </h3>
                            <p className="text-gray-400 text-lg">
                                You'll both get 5 hours of listening once they sign up, valid for 12 months.
                            </p>
                        </div>

                        {/* Referral Link Section */}
                        <div className="flex gap-3">
                            <div className="flex-1 border-2 border-white rounded-lg px-6 py-4 bg-black">
                                <span className="text-blue-400 text-lg font-medium break-all">
                                    {referralLink}
                                </span>
                            </div>
                            <Button
                                onClick={handleCopyLink}
                                className="bg-white text-black hover:bg-gray-200 font-semibold px-8 py-6 text-lg rounded-lg min-w-[140px]"
                            >
                                {copied ? (
                                    <span className="flex items-center gap-2">
                                        <Check className="h-5 w-5" />
                                        Copied
                                    </span>
                                ) : (
                                    "Copy link"
                                )}
                            </Button>
                        </div>
                    </div>
                </div>
            </DialogContent>
        </Dialog>
    )
}
