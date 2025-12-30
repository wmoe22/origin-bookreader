# Payment System Implementation Plan

## Overview

Implement a complete payment system for purchasing listening hours and Ultra subscription using Stripe. Users can buy hours in preset packages (15hr/$5, 30hr/$10) or use a custom slider (1-100 hours at $0.33/hour), and subscribe to Ultra annual plan ($99/year).

## User Choices

- Pricing: Linear at $0.33/hour (30hr/$10 rate)
- Ultra users: Cannot purchase hours (unlimited already)
- Payment flow: Stripe Checkout (hosted page)
- Success handling: Show success dialog with hours confirmation
- Ultra flow: Separate dialog from hours purchase

---

## Implementation Plan

### Phase 1: Database & Schema Updates

- [ ] Add `Transaction` model to track all purchases
- [ ] Add `Subscription` model to track Ultra subscriptions
- [ ] Add fields: `transactionId`, `stripeCustomerId`, `stripeSubscriptionId` to User model
- [ ] Create migration for new tables
- [ ] Run migration

### Phase 2: Stripe Product Setup

- [ ] Update `scripts/setup-stripe-products.js` to create new products:
  - 15 hours package ($5)
  - 30 hours package ($10)
  - Custom hours (dynamic pricing)
  - Ultra Annual subscription ($99/year)
- [ ] Run script to create products in Stripe
- [ ] Add new price IDs to `.env` file

### Phase 3: Backend API Routes

- [ ] Create `/api/stripe/create-checkout-session` endpoint
  - Handle hours packages (15hr, 30hr, custom)
  - Handle Ultra subscription
  - Create Stripe checkout session
  - Return session URL
- [ ] Create `/api/stripe/webhook` endpoint
  - Verify webhook signature
  - Handle `checkout.session.completed` event
  - Handle `customer.subscription.created` event
  - Handle `customer.subscription.deleted` event
  - Update user credits/plan in database
  - Create transaction records
- [ ] Create `/api/user/transactions` endpoint (optional, for history)

### Phase 4: Stripe Configuration Updates

- [ ] Update `lib/stripe.ts`:
  - Add hours package configurations
  - Add Ultra subscription configuration
  - Add helper functions for checkout session creation
- [ ] Update environment variables documentation

### Phase 5: UI Components - Hours Purchase Dialog

- [ ] Create `components/buy-hours-dialog.tsx`:
  - Three preset options (15hr/$5, 30hr/$10, Custom)
  - Custom slider (1-100 hours) with dynamic price calculation
  - Display price per hour rate
  - "Purchase" button for each option
  - Loading states during checkout
- [ ] Add Stripe checkout redirect logic
- [ ] Style to match existing dark theme

### Phase 6: UI Components - Success Dialog

- [ ] Create `components/payment-success-dialog.tsx`:
  - Show hours purchased
  - Show new total hours
  - Confirmation message
  - "Continue" button to close
- [ ] Handle URL parameters for success/cancel redirects

### Phase 7: Update Existing Components

- [ ] Update `components/upgrade-to-ultra-dialog.tsx`:
  - Replace "Or get more hours" button to open new `BuyHoursDialog`
  - Keep Ultra subscription flow separate
  - Add Stripe checkout for Ultra annual plan
  - Disable Ultra upgrade if user already has Ultra
- [ ] Update `components/app-sidebar.tsx`:
  - Show "Unlimited" for Ultra users instead of hours
  - Update hours display after purchase
- [ ] Update `components/user-widget.tsx` (if exists):
  - Reflect subscription status

### Phase 8: State Management

- [ ] Create/update Zustand store for user data:
  - User credits (hours)
  - User plan (FREE/ULTRA)
  - Subscription status
  - Refresh user data after purchase
- [ ] Add optimistic updates for better UX

### Phase 9: Webhook Setup & Testing

- [ ] Set up Stripe webhook endpoint in Stripe Dashboard
- [ ] Add `STRIPE_WEBHOOK_SECRET` to `.env`
- [ ] Test webhook locally using Stripe CLI
- [ ] Test all payment flows:
  - 15 hour package
  - 30 hour package
  - Custom hours (various amounts)
  - Ultra subscription
  - Failed payments
  - Cancelled checkouts

### Phase 10: Error Handling & Edge Cases

- [ ] Add error handling for failed Stripe API calls
- [ ] Handle duplicate webhook events (idempotency)
- [ ] Prevent Ultra users from buying hours
- [ ] Handle subscription cancellations
- [ ] Add loading states and error messages
- [ ] Add retry logic for failed operations

### Phase 11: Security & Validation

- [ ] Validate webhook signatures
- [ ] Validate price calculations server-side
- [ ] Prevent price manipulation
- [ ] Add rate limiting to checkout endpoints
- [ ] Sanitize user inputs

### Phase 12: Documentation & Environment Setup

- [ ] Update `.env.example` with new Stripe variables
- [ ] Create setup documentation for Stripe configuration
- [ ] Document webhook setup process
- [ ] Add comments to complex payment logic

---

## File Structure

### New Files

```
app/api/stripe/
  ├── create-checkout-session/route.ts
  └── webhook/route.ts

components/
  ├── buy-hours-dialog.tsx
  └── payment-success-dialog.tsx

lib/
  └── stripe-helpers.ts (optional utility functions)

prisma/migrations/
  └── [timestamp]_add_transactions_and_subscriptions/
```

### Modified Files

```
prisma/schema.prisma
lib/stripe.ts
scripts/setup-stripe-products.js
components/upgrade-to-ultra-dialog.tsx
components/app-sidebar.tsx
store/user-store.ts (or create if doesn't exist)
.env
.env.example
```

---

## Environment Variables Needed

```env
# Existing
STRIPE_SECRET_KEY=sk_test_...
NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY=pk_test_...

# New
STRIPE_WEBHOOK_SECRET=whsec_...
STRIPE_15HR_PRICE_ID=price_...
STRIPE_30HR_PRICE_ID=price_...
STRIPE_ULTRA_ANNUAL_PRICE_ID=price_...
NEXT_PUBLIC_APP_URL=http://localhost:3000
```

---

## Pricing Summary

| Package | Hours     | Price    | Rate/Hour |
| ------- | --------- | -------- | --------- |
| Small   | 15        | $5       | $0.33     |
| Medium  | 30        | $10      | $0.33     |
| Custom  | 1-100     | Dynamic  | $0.33     |
| Ultra   | Unlimited | $99/year | N/A       |

---

## Success Flow

1. User clicks "Get more hours" or "Upgrade to Ultra"
2. Dialog opens with options
3. User selects package/subscription
4. Redirect to Stripe Checkout
5. User completes payment
6. Stripe webhook fires
7. Backend updates database
8. User redirected back with success
9. Success dialog shows confirmation
10. UI updates to reflect new hours/plan

---

## Notes

- Ultra users get unlimited hours (24hr/day)
- Free users start with 540 minutes (9 hours)
- All prices in USD
- Stripe handles payment processing, PCI compliance
- Webhook ensures reliable credit updates
- Idempotent webhook handling prevents double-crediting
