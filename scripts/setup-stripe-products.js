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
                name: '15 Hours Listening Time',
                description: 'Pay as you go - 15 hours of audiobook listening',
                hours: 15,
                price: 500, // $5.00
            },
            {
                name: '30 Hours Listening Time',
                description: 'Pay as you go - 30 hours of audiobook listening',
                hours: 30,
                price: 1000, // $10.00
            },
            {
                name: 'Ultra Annual Subscription',
                description: 'Unlimited listening, 500+ voices, offline downloads, and more',
                hours: null, // unlimited
                price: 9900, // $99.00
                recurring: true,
            },
        ];

        const priceIds = {};

        for (const productData of products) {
            // Create product
            const product = await stripe.products.create({
                name: productData.name,
                description: productData.description,
                metadata: productData.hours ? {
                    hours: productData.hours.toString(),
                } : {
                    unlimited: 'true',
                },
            });

            console.log(`Created product: ${product.name} (${product.id})`);

            // Create price
            const priceConfig = {
                product: product.id,
                unit_amount: productData.price,
                currency: 'usd',
                metadata: productData.hours ? {
                    hours: productData.hours.toString(),
                } : {
                    unlimited: 'true',
                },
            };

            // Add recurring config for subscription
            if (productData.recurring) {
                priceConfig.recurring = {
                    interval: 'year',
                };
            }

            const price = await stripe.prices.create(priceConfig);

            console.log(`Created price: $${productData.price / 100} (${price.id})`);

            // Store price ID for env vars
            let envKey;
            if (productData.name.includes('15 Hours')) {
                envKey = 'STRIPE_15HR_PRICE_ID';
            } else if (productData.name.includes('30 Hours')) {
                envKey = 'STRIPE_30HR_PRICE_ID';
            } else if (productData.name.includes('Ultra')) {
                envKey = 'STRIPE_ULTRA_ANNUAL_PRICE_ID';
            }

            if (envKey) {
                priceIds[envKey] = price.id;
            }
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
