const Stripe = require('stripe');

if (!process.env.STRIPE_SECRET_KEY) {
    console.error('Please set STRIPE_SECRET_KEY environment variable');
    process.exit(1);
}

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY);

async function createProducts() {
    try {
        console.log('Creating Stripe products and prices...');

        // Create products
        const products = [
            {
                name: 'Starter Credit Package',
                description: '100 credits for text-to-speech, transcription, and book uploads',
                credits: 100,
                price: 999, // $9.99
            },
            {
                name: 'Professional Credit Package',
                description: '500 credits for text-to-speech, transcription, and book uploads',
                credits: 500,
                price: 3999, // $39.99
            },
            {
                name: 'Enterprise Credit Package',
                description: '1000 credits for text-to-speech, transcription, and book uploads',
                credits: 1000,
                price: 9999, // $99.99
            },
        ];

        const priceIds = {};

        for (const productData of products) {
            // Create product
            const product = await stripe.products.create({
                name: productData.name,
                description: productData.description,
                metadata: {
                    credits: productData.credits.toString(),
                },
            });

            console.log(`Created product: ${product.name} (${product.id})`);

            // Create price
            const price = await stripe.prices.create({
                product: product.id,
                unit_amount: productData.price,
                currency: 'usd',
                metadata: {
                    credits: productData.credits.toString(),
                },
            });

            console.log(`Created price: $${productData.price / 100} (${price.id})`);

            // Store price ID for env vars
            const planName = productData.name.toLowerCase().includes('starter')
                ? 'STARTER'
                : productData.name.toLowerCase().includes('professional')
                    ? 'PROFESSIONAL'
                    : 'ENTERPRISE';

            priceIds[`STRIPE_${planName}_PRICE_ID`] = price.id;
        }

        console.log('\n✅ All products and prices created successfully!');
        console.log('\nAdd these to your .env file:');
        console.log('=====================================');

        Object.entries(priceIds).forEach(([key, value]) => {
            console.log(`${key}="${value}"`);
        });

        console.log('\n📝 Next steps:');
        console.log('1. Add the price IDs to your .env file');
        console.log('2. Set up a webhook endpoint in Stripe Dashboard');
        console.log('3. Add the webhook secret to your .env file');
        console.log('4. Test the payment flow');

    } catch (error) {
        console.error('Error creating products:', error.message);
        process.exit(1);
    }
}

createProducts();