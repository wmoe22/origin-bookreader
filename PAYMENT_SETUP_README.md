# Payment System Setup Guide

This guide will help you set up the Stripe payment system for purchasing listening hours and Ultra subscriptions.

## Prerequisites

- Stripe account (sign up at https://stripe.com)
- Stripe CLI installed (for webhook testing)
- Environment variables configured

## Step 1: Get Stripe API Keys

1. Go to https://dashboard.stripe.com/test/apikeys
2. Copy your **Publishable key** and **Secret key**
3. Add them to your `.env` file:

```env
STRIPE_SECRET_KEY=sk_test_...
NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY=pk_test_...
NEXT_PUBLIC_APP_URL=http://localhost:3000
```

## Step 2: Create Stripe Products

Run the setup script to create products and prices in Stripe:

```bash
bun run node scripts/setup-stripe-products.js
```

This will create:

- 15 Hours package ($5)
- 30 Hours package ($10)
- Ultra Annual subscription ($99/year)

Copy the generated price IDs and add them to your `.env`:

```env
STRIPE_15HR_PRICE_ID=price_...
STRIPE_30HR_PRICE_ID=price_...
STRIPE_ULTRA_ANNUAL_PRICE_ID=price_...
```

## Step 3: Set Up Database

Run the Prisma migration to add payment tables:

```bash
bunx prisma migrate dev
```

This adds:

- `Transaction` model (tracks all purchases)
- `Subscription` model (tracks Ultra subscriptions)
- Updated `User` model with Stripe customer ID

## Step 4: Set Up Webhooks (Local Development)

### Install Stripe CLI

```bash
# Windows (with Scoop)
scoop install stripe

# macOS
brew install stripe/stripe-cli/stripe

# Or download from https://stripe.com/docs/stripe-cli
```

### Login to Stripe CLI

```bash
stripe login
```

### Forward Webhooks to Local Server

```bash
stripe listen --forward-to localhost:3000/api/stripe/webhook
```

This will output a webhook signing secret. Add it to your `.env`:

```env
STRIPE_WEBHOOK_SECRET=whsec_...
```

Keep this terminal running while testing!

## Step 5: Set Up Webhooks (Production)

1. Go to https://dashboard.stripe.com/webhooks
2. Click "Add endpoint"
3. Enter your webhook URL: `https://yourdomain.com/api/stripe/webhook`
4. Select events to listen to:
   - `checkout.session.completed`
   - `customer.subscription.created`
   - `customer.subscription.updated`
   - `customer.subscription.deleted`
5. Copy the webhook signing secret and add to production environment variables

## Step 6: Test the Payment Flow

1. Start your development server:

   ```bash
   bun run dev
   ```

2. Start Stripe webhook forwarding (in another terminal):

   ```bash
   stripe listen --forward-to localhost:3000/api/stripe/webhook
   ```

3. Navigate to `/library` and click "Get more hours" or "Upgrade to Ultra"

4. Use Stripe test cards:

   - Success: `4242 4242 4242 4242`
   - Decline: `4000 0000 0000 0002`
   - Use any future expiry date and any CVC

5. Complete the checkout and verify:
   - User credits are updated in database
   - Transaction record is created
   - Success dialog is shown
   - Webhook events are logged in Stripe CLI

## Payment Flow Overview

### Hours Purchase Flow

1. User clicks "Get more hours" → Opens `BuyHoursDialog`
2. User selects package (15hr, 30hr, or custom)
3. Frontend calls `/api/stripe/create-checkout-session`
4. User redirected to Stripe Checkout
5. User completes payment
6. Stripe webhook fires → `/api/stripe/webhook`
7. Backend updates user credits in database
8. User redirected back with success
9. `PaymentSuccessDialog` shows confirmation
10. UI updates to reflect new hours

### Ultra Subscription Flow

1. User clicks "Upgrade to Ultra" → Opens `UpgradeToUltraDialog`
2. User clicks upgrade button
3. Frontend calls `/api/stripe/create-checkout-session` with type='subscription'
4. User redirected to Stripe Checkout
5. User completes payment
6. Stripe webhook fires → `/api/stripe/webhook`
7. Backend updates user plan to ULTRA and creates subscription record
8. User redirected back with success
9. `PaymentSuccessDialog` shows confirmation
10. UI shows "Unlimited" hours

## Pricing Structure

| Package | Hours     | Price    | Rate/Hour |
| ------- | --------- | -------- | --------- |
| Small   | 15        | $5       | $0.33     |
| Medium  | 30        | $10      | $0.33     |
| Custom  | 1-100     | Dynamic  | $0.33     |
| Ultra   | Unlimited | $99/year | N/A       |

## Security Notes

- Webhook signatures are verified to prevent tampering
- Price calculations are done server-side
- Idempotency checks prevent duplicate credits
- Ultra users cannot purchase hours (unlimited already)

## Troubleshooting

### Webhook not receiving events

- Check Stripe CLI is running: `stripe listen --forward-to localhost:3000/api/stripe/webhook`
- Verify webhook secret in `.env` matches CLI output
- Check server logs for errors

### Payment succeeds but credits not added

- Check webhook endpoint logs
- Verify database connection
- Check for duplicate transaction (idempotency)
- Ensure user ID is in session metadata

### Checkout session creation fails

- Verify all price IDs are set in `.env`
- Check Stripe API key is correct
- Ensure products exist in Stripe dashboard

## API Endpoints

### POST `/api/stripe/create-checkout-session`

Creates a Stripe checkout session for hours or subscription.

**Request Body:**

```json
{
  "type": "hours" | "subscription",
  "packageId": "15hr" | "30hr" | "custom",
  "customHours": 50  // only for custom
}
```

**Response:**

```json
{
  "url": "https://checkout.stripe.com/..."
}
```

### POST `/api/stripe/webhook`

Handles Stripe webhook events (signature verified).

**Events Handled:**

- `checkout.session.completed` - Adds credits or activates subscription
- `customer.subscription.created` - Creates subscription record
- `customer.subscription.updated` - Updates subscription status
- `customer.subscription.deleted` - Cancels subscription, downgrades to FREE

## Database Schema

### Transaction

```prisma
model Transaction {
  id              String            @id @default(uuid())
  userId          String
  type            TransactionType   // HOURS_PURCHASE | SUBSCRIPTION
  status          TransactionStatus // PENDING | COMPLETED | FAILED | REFUNDED
  amount          Decimal           // in dollars
  currency        String
  hoursAdded      Int?              // in minutes
  stripeSessionId String?           @unique
  stripePaymentId String?           @unique
  metadata        Json?
  createdAt       DateTime          @default(now())
  updatedAt       DateTime          @updatedAt
}
```

### Subscription

```prisma
model Subscription {
  id                   String             @id @default(uuid())
  userId               String
  status               SubscriptionStatus // ACTIVE | CANCELLED | EXPIRED | PAST_DUE
  stripeSubscriptionId String             @unique
  stripePriceId        String
  currentPeriodStart   DateTime
  currentPeriodEnd     DateTime
  cancelAtPeriodEnd    Boolean
  cancelledAt          DateTime?
  createdAt            DateTime           @default(now())
  updatedAt            DateTime           @updatedAt
}
```

## Support

For issues with:

- Stripe integration: https://stripe.com/docs
- Webhook setup: https://stripe.com/docs/webhooks
- Testing: https://stripe.com/docs/testing
