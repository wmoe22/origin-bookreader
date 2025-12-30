"use server";

import { prisma } from "@/lib/prisma";

export async function getHostListings(hostId: string) {
    try {
        const listings = await prisma.listing.findMany({
            where: { host_id: hostId },
            include: {
                photos: { orderBy: { is_cover: "desc" } },
                bookings: {
                    where: { status: { in: ["CONFIRMED", "PENDING"] } },
                    select: { id: true },
                },
                reviews: { select: { rating: true } },
            },
            orderBy: { created_at: "desc" },
        });

        return listings.map((listing) => {
            const avgRating =
                listing.reviews.length > 0
                    ? listing.reviews.reduce((sum, r) => sum + r.rating, 0) / listing.reviews.length
                    : null;

            return {
                id: listing.id,
                title: listing.title,
                city: listing.city,
                country: listing.country,
                status: listing.status,
                price: Number(listing.price_per_night),
                pricePerChild: listing.price_per_child ? Number(listing.price_per_child) : null,
                coverImage: listing.photos.find((p) => p.is_cover)?.url || listing.photos[0]?.url,
                bookingsCount: listing.bookings.length,
                rating: avgRating ? Number(avgRating.toFixed(2)) : null,
                reviewCount: listing.reviews.length,
                createdAt: listing.created_at,
            };
        });
    } catch (error) {
        console.error("Error fetching host listings:", error);
        return [];
    }
}

export async function updateListingDetails(listingId: string, hostId: string, data: any) {
    try {
        // Verify the listing belongs to the host
        const listing = await prisma.listing.findFirst({
            where: { id: listingId, host_id: hostId },
        });

        if (!listing) {
            throw new Error("Listing not found or unauthorized");
        }

        const updated = await prisma.listing.update({
            where: { id: listingId },
            data: {
                title: data.title,
                description: data.description,
                price_per_night: data.pricePerNight,
                price_per_child: data.pricePerChild,
                cleaning_fee: data.cleaningFee,
                max_guests: data.maxGuests,
                max_adults: data.maxAdults,
                max_children: data.maxChildren,
                bedrooms: data.bedrooms,
                beds: data.beds,
                bathrooms: data.bathrooms,
                check_in_time: data.checkInTime,
                check_out_time: data.checkOutTime,
                latitude: data.latitude,
                longitude: data.longitude,
            },
        });

        return { success: true, listing: updated };
    } catch (error) {
        console.error("Error updating listing:", error);
        return { success: false, error: "Failed to update listing" };
    }
}

export async function updateListingStatus(
    listingId: string,
    hostId: string,
    status: "DRAFT" | "PUBLISHED" | "UNLISTED"
) {
    try {
        const listing = await prisma.listing.findFirst({
            where: { id: listingId, host_id: hostId },
        });

        if (!listing) {
            throw new Error("Listing not found or unauthorized");
        }

        await prisma.listing.update({
            where: { id: listingId },
            data: { status },
        });

        return { success: true };
    } catch (error) {
        console.error("Error updating listing status:", error);
        return { success: false, error: "Failed to update status" };
    }
}
