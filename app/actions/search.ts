"use server";

import { prisma } from "@/lib/prisma";

export interface SearchFilters {
    location?: string;
    checkIn?: string;
    checkOut?: string;
    guests?: number;
    minPrice?: number;
    maxPrice?: number;
    propertyType?: string;
    bedrooms?: number;
    beds?: number;
    bathrooms?: number;
}

export async function searchListings(filters: SearchFilters) {
    try {
        const where: any = {
            status: "PUBLISHED",
        };

        // Location filter (city or country)
        if (filters.location) {
            where.OR = [
                { city: { contains: filters.location, mode: "insensitive" } },
                { country: { contains: filters.location, mode: "insensitive" } },
            ];
        }

        // Guest capacity
        if (filters.guests) {
            where.max_guests = { gte: filters.guests };
        }

        // Price range
        if (filters.minPrice || filters.maxPrice) {
            where.price_per_night = {};
            if (filters.minPrice) where.price_per_night.gte = filters.minPrice;
            if (filters.maxPrice) where.price_per_night.lte = filters.maxPrice;
        }

        // Property type
        if (filters.propertyType) {
            where.property_type = filters.propertyType;
        }

        // Bedrooms, beds, bathrooms
        if (filters.bedrooms) where.bedrooms = { gte: filters.bedrooms };
        if (filters.beds) where.beds = { gte: filters.beds };
        if (filters.bathrooms) where.bathrooms = { gte: filters.bathrooms };

        const listings = await prisma.listing.findMany({
            where,
            include: {
                photos: { orderBy: { is_cover: "desc" } },
                host: { select: { full_name: true, is_superhost: true } },
                reviews: { select: { rating: true } },
            },
            take: 50,
        });

        // Calculate average rating for each listing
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
                price: Number(listing.price_per_night),
                images: listing.photos.map((p) => p.url),
                rating: avgRating ? Number(avgRating.toFixed(2)) : null,
                reviewCount: listing.reviews.length,
                bedrooms: listing.bedrooms,
                beds: listing.beds,
                bathrooms: listing.bathrooms,
                maxGuests: listing.max_guests,
                propertyType: listing.property_type,
                isSuperhost: listing.host.is_superhost,
                latitude: listing.latitude ? Number(listing.latitude) : null,
                longitude: listing.longitude ? Number(listing.longitude) : null,
            };
        });
    } catch (error) {
        console.error("Error searching listings:", error);
        return [];
    }
}

export async function getSearchResultsCount(filters: SearchFilters) {
    try {
        const where: any = { status: "PUBLISHED" };

        if (filters.location) {
            where.OR = [
                { city: { contains: filters.location, mode: "insensitive" } },
                { country: { contains: filters.location, mode: "insensitive" } },
            ];
        }

        if (filters.guests) where.max_guests = { gte: filters.guests };

        const count = await prisma.listing.count({ where });
        return count;
    } catch (error) {
        console.error("Error counting listings:", error);
        return 0;
    }
}
