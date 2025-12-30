"use server";

import { prisma } from "@/lib/prisma";
import { nanoid } from "nanoid";

export async function createShare(
    listingId: string,
    userId?: string,
    platform?: string
) {
    try {
        const shareCode = nanoid(10);

        const share = await prisma.share.create({
            data: {
                listing_id: listingId,
                user_id: userId,
                share_code: shareCode,
                platform,
            },
        });

        return { success: true, shareCode: share.share_code };
    } catch (error) {
        console.error("Error creating share:", error);
        return { success: false, error: "Failed to create share" };
    }
}

export async function trackShare(shareCode: string) {
    try {
        const share = await prisma.share.findUnique({
            where: { share_code: shareCode },
            include: { listing: true },
        });

        return share;
    } catch (error) {
        console.error("Error tracking share:", error);
        return null;
    }
}

export async function saveListing(userId: string, listingId: string) {
    try {
        const existing = await prisma.savedListing.findUnique({
            where: {
                user_id_listing_id: {
                    user_id: userId,
                    listing_id: listingId,
                },
            },
        });

        if (existing) {
            // Unsave
            await prisma.savedListing.delete({
                where: { id: existing.id },
            });
            return { success: true, saved: false };
        } else {
            // Save
            await prisma.savedListing.create({
                data: {
                    user_id: userId,
                    listing_id: listingId,
                },
            });
            return { success: true, saved: true };
        }
    } catch (error) {
        console.error("Error saving listing:", error);
        return { success: false, error: "Failed to save listing" };
    }
}

export async function checkIfSaved(userId: string, listingId: string) {
    try {
        const saved = await prisma.savedListing.findUnique({
            where: {
                user_id_listing_id: {
                    user_id: userId,
                    listing_id: listingId,
                },
            },
        });

        return !!saved;
    } catch (error) {
        console.error("Error checking saved status:", error);
        return false;
    }
}

export async function getSavedListings(userId: string) {
    try {
        const saved = await prisma.savedListing.findMany({
            where: { user_id: userId },
            include: {
                listing: {
                    include: {
                        photos: { orderBy: { is_cover: "desc" } },
                        reviews: { select: { rating: true } },
                    },
                },
            },
            orderBy: { created_at: "desc" },
        });

        return saved.map((s) => {
            const avgRating =
                s.listing.reviews.length > 0
                    ? s.listing.reviews.reduce((sum, r) => sum + r.rating, 0) /
                    s.listing.reviews.length
                    : null;

            return {
                id: s.listing.id,
                title: s.listing.title,
                city: s.listing.city,
                country: s.listing.country,
                price: Number(s.listing.price_per_night),
                coverImage: s.listing.photos.find((p) => p.is_cover)?.url || s.listing.photos[0]?.url,
                rating: avgRating ? Number(avgRating.toFixed(2)) : null,
                reviewCount: s.listing.reviews.length,
            };
        });
    } catch (error) {
        console.error("Error getting saved listings:", error);
        return [];
    }
}
