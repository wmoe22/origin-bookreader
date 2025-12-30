import { PrismaClient } from '@prisma/client';
import { generateReferralCode } from '../lib/referral-code';

const prisma = new PrismaClient();

async function migrateReferralCodes() {
    console.log('Starting referral code migration...');

    try {
        // Get all users
        const users = await prisma.user.findMany({
            select: { id: true, referralCode: true }
        });

        console.log(`Found ${users.length} users to migrate`);

        let updated = 0;
        let skipped = 0;

        for (const user of users) {
            // Check if referral code is already short (8 chars, alphanumeric)
            if (/^[a-z0-9]{8}$/.test(user.referralCode)) {
                skipped++;
                continue;
            }

            // Generate new short code
            let newCode = generateReferralCode();
            let attempts = 0;
            const maxAttempts = 10;

            // Ensure uniqueness
            while (attempts < maxAttempts) {
                const existing = await prisma.user.findUnique({
                    where: { referralCode: newCode }
                });

                if (!existing) break;

                newCode = generateReferralCode();
                attempts++;
            }

            if (attempts >= maxAttempts) {
                console.error(`Failed to generate unique code for user ${user.id}`);
                continue;
            }

            // Update user
            await prisma.user.update({
                where: { id: user.id },
                data: { referralCode: newCode }
            });

            updated++;
            console.log(`Updated user ${user.id}: ${user.referralCode} -> ${newCode}`);
        }

        console.log(`\nMigration complete!`);
        console.log(`Updated: ${updated}`);
        console.log(`Skipped: ${skipped}`);
    } catch (error) {
        console.error('Migration failed:', error);
        process.exit(1);
    } finally {
        await prisma.$disconnect();
    }
}

migrateReferralCodes();
