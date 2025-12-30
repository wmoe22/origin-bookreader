/**
 * Generate a short, URL-friendly referral code
 * Format: 8 characters, alphanumeric (lowercase + numbers)
 * Example: domnhjn9
 */
export function generateReferralCode(): string {
    const chars = 'abcdefghijklmnopqrstuvwxyz0123456789';
    let code = '';

    for (let i = 0; i < 8; i++) {
        code += chars.charAt(Math.floor(Math.random() * chars.length));
    }

    return code;
}

/**
 * Validate referral code format
 */
export function isValidReferralCode(code: string): boolean {
    return /^[a-z0-9]{8}$/.test(code);
}
