import Stripe from 'stripe'

if (!process.env.STRIPE_SECRET_KEY) {
    throw new Error('STRIPE_SECRET_KEY is not set')
}

export const stripe = new Stripe(process.env.STRIPE_SECRET_KEY, {
    apiVersion: "2025-09-30.clover",
    typescript: true,
})

export const STRIPE_HOURS_PACKAGES = {
    '15hr': {
        name: '15 Hours',
        hours: 15,
        minutes: 900, // 15 * 60
        price: 500, // $5.00 in cents
        priceId: process.env.STRIPE_15HR_PRICE_ID || '',
    },
    '30hr': {
        name: '30 Hours',
        hours: 30,
        minutes: 1800, // 30 * 60
        price: 1000, // $10.00 in cents
        priceId: process.env.STRIPE_30HR_PRICE_ID || '',
    },
} as const

export const STRIPE_ULTRA_SUBSCRIPTION = {
    name: 'Ultra Annual',
    price: 9900, // $99.00 in cents
    priceId: process.env.STRIPE_ULTRA_ANNUAL_PRICE_ID || '',
    interval: 'year',
} as const

// Rate for custom hours: $0.33 per hour (based on 30hr/$10)
export const CUSTOM_HOUR_RATE = 0.33 // dollars per hour
export const CUSTOM_HOUR_RATE_CENTS = 33 // cents per hour

export type HoursPackage = keyof typeof STRIPE_HOURS_PACKAGES
