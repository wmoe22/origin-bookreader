# Stripe Integration Setup

This guide will help you set up Stripe payments for the credit system.

## Prerequisites

1. A Stripe account (sign up at https://stripe.com)
2. Node.js installed
3. Environment variables configured

## Setup Steps

### 1. Get Stripe Keys

1. Go to your Stripe Dashboard
2. Navigate to Developers > API keys
3. Copy your **Publishable key** and **Secret key**
4. Add them to your `.env` file:

```env
STRIPE_SECRET_KEY="sk_test_..."
NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY="pk_test_..."
```

### 2. Create Products and Prices

Run the setup script to create Stripe products:

```bash
node scripts/setup-stripe-products.js
```

This will create three products:

- **Starter**: 100 credits for $9.99
- **Professional**: 500 credits for $39.99
- **Enterprise**: 1000 credits for $99.99

Copy the generated price IDs to your `.env` file.

### 3. Set up Webhooks

1. Go to Stripe Dashboard > Developers > Webhooks
2. Click "Add endpoint"
3. Set the endpoint URL to: `https://yourdomain.com/api/stripe/webhook`
4. Select these events:
   - `checkout.session.completed`
   - `payment_intent.succeeded`
   - `payment_intent.payment_failed`
5. Copy the webhook signing secret and add to `.env`:

```env
STRIPE_WEBHOOK_SECRET="whsec_..."
```

### 4. Update App URL

Set your app URL in the environment:

```env
NEXT_PUBLIC_APP_URL="https://yourdomain.com"
```

For local development, use:

```env
NEXT_PUBLIC_APP_URL="http://localhost:3000"
```

### 5. Database Migration

Run the Prisma migration to add the new tables:

```bash
npx prisma db push
```

## Testing

### Test Mode

- Use Stripe test keys (starting with `sk_test_` and `pk_test_`)
- Use test card numbers:
  - Success: `4242 4242 4242 4242`
  - Decline: `4000 0000 0000 0002`

### Webhook Testing

Use Stripe CLI to forward webhooks to your local server:

```bash
stripe listen --forward-to localhost:3000/api/stripe/webhook
```

## Production Checklist

- [ ] Replace test keys with live keys
- [ ] Update webhook endpoint to production URL
- [ ] Test the complete purchase flow
- [ ] Monitor webhook delivery in Stripe Dashboard
- [ ] Set up proper error monitoring

## Troubleshooting

### Common Issues

1. **Webhook signature verification failed**

   - Check that `STRIPE_WEBHOOK_SECRET` is correct
   - Ensure the webhook endpoint URL is accessible

2. **Invalid price ID**

   - Verify price IDs in your `.env` file
   - Make sure you're using the correct environment (test vs live)

3. **Credits not added after payment**
   - Check webhook logs in Stripe Dashboard
   - Verify the webhook handler is processing events correctly

### Debug Mode

Add this to your webhook handler for debugging:

```javascript
console.log("Webhook event:", event.type);
console.log("Event data:", JSON.stringify(event.data, null, 2));
```

## Support

For Stripe-specific issues, check:

- [Stripe Documentation](https://stripe.com/docs)
- [Stripe Support](https://support.stripe.com)
