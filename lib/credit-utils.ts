export interface CreditError {
    success: false
    error: string
    message: string
    code: 'INSUFFICIENT_CREDITS' | 'UNAUTHORIZED'
    details?: {
        required: number
        available: number
        shortfall: number
        breakdown?: {
            purchasedCredits: number
            dailyFreeCredits: number
            dailyCreditsUsed: number
        }
    }
    suggestions: string[]
}

export interface CreditResponse {
    success: boolean
    error?: string
    message?: string
    code?: string
    details?: any
    suggestions?: string[]
}

export class CreditUtils {
    /**
     * Check if a response indicates insufficient credits
     */
    static isInsufficientCredits(response: any): response is CreditError {
        return response?.code === 'INSUFFICIENT_CREDITS'
    }

    /**
     * Check if a response indicates unauthorized access
     */
    static isUnauthorized(response: any): boolean {
        return response?.code === 'UNAUTHORIZED'
    }

    /**
     * Get a user-friendly error message for credit issues
     */
    static getErrorMessage(response: CreditError): string {
        if (response.code === 'INSUFFICIENT_CREDITS') {
            const { required, available, shortfall } = response.details || {}

            if (shortfall === 1) {
                return `You need 1 more credit to continue. You have ${available} credits remaining.`
            } else {
                return `You need ${shortfall} more credits to continue. You have ${available} credits remaining.`
            }
        }

        return response.message || response.error || 'An error occurred'
    }

    /**
     * Get suggestions for resolving credit issues
     */
    static getSuggestions(response: CreditError): string[] {
        return response.suggestions || [
            'Purchase more credits from your account dashboard',
            'Try again with a smaller file or shorter content',
            'Check if you have any free daily credits available'
        ]
    }

    /**
     * Format credit information for display
     */
    static formatCreditInfo(details: CreditError['details']): string {
        if (!details) return ''

        const { required, available, breakdown } = details

        let info = `Required: ${required} credits\nAvailable: ${available} credits`

        if (breakdown) {
            info += `\n\nBreakdown:`
            info += `\n• Purchased credits: ${breakdown.purchasedCredits}`
            info += `\n• Daily free credits: ${breakdown.dailyFreeCredits}`
            info += `\n• Daily credits used: ${breakdown.dailyCreditsUsed}`
        }

        return info
    }

    /**
     * Show a user-friendly toast/alert for credit errors
     */
    static showCreditError(response: CreditError, showToast?: (message: string, type: 'error' | 'warning') => void) {
        const message = this.getErrorMessage(response)
        const suggestions = this.getSuggestions(response)

        const fullMessage = `${message}\n\nSuggestions:\n${suggestions.map(s => `• ${s}`).join('\n')}`

        if (showToast) {
            showToast(fullMessage, 'warning')
        }

        return {
            title: 'Not Enough Credits',
            message,
            suggestions,
            fullMessage
        }
    }

    /**
     * Check if user needs to purchase credits
     */
    static needsToPurchase(response: CreditError): boolean {
        const breakdown = response.details?.breakdown
        if (!breakdown) return true

        // If user has no purchased credits and has used daily credits, they need to purchase
        return breakdown.purchasedCredits === 0 && breakdown.dailyCreditsUsed >= 3
    }

    /**
     * Get the next action user should take
     */
    static getNextAction(response: CreditError): 'purchase' | 'wait' | 'reduce_usage' {
        if (this.needsToPurchase(response)) {
            return 'purchase'
        }

        const breakdown = response.details?.breakdown
        if (breakdown && breakdown.dailyFreeCredits === 0 && breakdown.dailyCreditsUsed >= 3) {
            return 'wait' // Wait for daily reset
        }

        return 'reduce_usage' // Try with smaller content
    }
}

export default CreditUtils