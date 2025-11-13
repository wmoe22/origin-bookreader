import { CreditUtils, type CreditError, type CreditResponse } from '@/lib/credit-utils'
import { useCallback, useState } from 'react'
import { toast } from 'sonner'

export interface CreditState {
    isLoading: boolean
    error: string | null
    lastResponse: CreditResponse | null
}

export function useCredits() {
    const [state, setState] = useState<CreditState>({
        isLoading: false,
        error: null,
        lastResponse: null
    })

    const handleCreditResponse = useCallback((response: CreditResponse) => {
        setState(prev => ({ ...prev, lastResponse: response }))

        if (CreditUtils.isInsufficientCredits(response)) {
            const errorInfo = CreditUtils.showCreditError(response)

            // Show user-friendly toast
            toast.error(errorInfo.title, {
                description: errorInfo.message,
                duration: 8000, // Longer duration for important info
                action: {
                    label: 'View Details',
                    onClick: () => {
                        // Could open a modal with full details and suggestions
                        console.log('Credit details:', errorInfo)
                    }
                }
            })

            setState(prev => ({ ...prev, error: errorInfo.message }))
            return false // Indicates failure
        }

        if (CreditUtils.isUnauthorized(response)) {
            toast.error('Authentication Required', {
                description: 'Please sign in to continue using this service.',
                action: {
                    label: 'Sign In',
                    onClick: () => {
                        // Redirect to sign in
                        window.location.href = '/auth/signin'
                    }
                }
            })

            setState(prev => ({ ...prev, error: 'Authentication required' }))
            return false
        }

        // Success case
        if (response.success) {
            setState(prev => ({ ...prev, error: null }))
            return true
        }

        // Generic error
        const errorMessage = response.message || response.error || 'An error occurred'
        toast.error('Error', { description: errorMessage })
        setState(prev => ({ ...prev, error: errorMessage }))
        return false
    }, [])

    const checkCreditsBeforeAction = useCallback(async (
        action: () => Promise<CreditResponse>,
        loadingMessage?: string
    ) => {
        setState(prev => ({ ...prev, isLoading: true, error: null }))

        if (loadingMessage) {
            toast.loading(loadingMessage)
        }

        try {
            const response = await action()
            const success = handleCreditResponse(response)

            if (loadingMessage) {
                toast.dismiss()
            }

            return { success, response }
        } catch (error) {
            console.error('Credit action error:', error)

            if (loadingMessage) {
                toast.dismiss()
            }

            toast.error('Error', {
                description: 'Something went wrong. Please try again.'
            })

            setState(prev => ({
                ...prev,
                error: 'Something went wrong. Please try again.'
            }))

            return { success: false, response: null }
        } finally {
            setState(prev => ({ ...prev, isLoading: true }))
        }
    }, [handleCreditResponse])

    const showCreditPurchasePrompt = useCallback((response: CreditError) => {
        const nextAction = CreditUtils.getNextAction(response)

        switch (nextAction) {
            case 'purchase':
                toast.error('Credits Required', {
                    description: 'You need to purchase credits to continue using this service.',
                    duration: 10000,
                    action: {
                        label: 'Buy Credits',
                        onClick: () => {
                            window.location.href = '/credits/purchase'
                        }
                    }
                })
                break

            case 'wait':
                toast.warning('Daily Limit Reached', {
                    description: 'You\'ve used all your free daily credits. They will reset tomorrow, or you can purchase more credits.',
                    duration: 8000,
                    action: {
                        label: 'Buy Credits',
                        onClick: () => {
                            window.location.href = '/credits/purchase'
                        }
                    }
                })
                break

            case 'reduce_usage':
                toast.warning('Not Enough Credits', {
                    description: 'Try with a smaller file or shorter content to use fewer credits.',
                    duration: 6000
                })
                break
        }
    }, [])

    return {
        ...state,
        handleCreditResponse,
        checkCreditsBeforeAction,
        showCreditPurchasePrompt,
        isInsufficientCredits: (response: any) => CreditUtils.isInsufficientCredits(response),
        isUnauthorized: (response: any) => CreditUtils.isUnauthorized(response)
    }
}

export default useCredits