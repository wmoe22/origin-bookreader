import Stripe from 'stripe'

if (!process.env.STRIPE_SECRET_KEY) {
    throw new Error('STRIPE_SECRET_KEY is not set')
}

export const stripe = new Stripe(process.env.STRIPE_SECRET_KEY, {
    apiVersion: "2025-09-30.clover",
    typescript: true,
})

export const STRIPE_PLANS = {
    starter: {
        name: 'Starter',
        credits: 100,
        price: 999, // $9.99 in cents
        priceId: process.env.STRIPE_STARTER_PRICE_ID || '',
    },
    professional: {
        name: 'Professional',
        credits: 500,
        price: 3999, // $39.99 in cents
        priceId: process.env.STRIPE_PROFESSIONAL_PRICE_ID || '',
    },
    enterprise: {
        name: 'Enterprise',
        credits: 1000,
        price: 9999, // $99.99 in cents
        priceId: process.env.STRIPE_ENTERPRISE_PRICE_ID || '',
    },
} as const

export type StripePlan = keyof typeof STRIPE_PLANS