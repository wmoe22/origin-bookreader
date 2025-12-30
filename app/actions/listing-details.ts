"use server";

import { prisma } from "@/lib/prisma";

export async function getListingById(id: string) {
    try {
        const listing = await prisma.listing.findUnique({
            where: {
                id,
                status: "PUBLISHED",
            },
            include: {
                photos: {
                    orderBy: {
                        is_cover: "desc",
                    },
                },
                host: true,
                amenities: {
                    include: {
                        amenity: true,
                    },
                },
                house_rules: {
                    include: {
                        house_rule: true,
                    },
                },
                reviews: {
                    include: {
                        reviewer: true,
                    },
                    orderBy: {
                        created_at: "desc",
                    },
                    take: 10,
                },
            },
        });

        if (!listing) {
            return null;
        }

        // Calculate average ratings
        const avgRatings = listing.reviews.reduce(
            (acc, review) => {
                acc.overall += review.rating;
                acc.cleanliness += review.cleanliness_rating || 0;
                acc.accuracy += review.accuracy_rating || 0;
                acc.checkin += review.checkin_rating || 0;
                acc.communication += review.communication_rating || 0;
                acc.location += review.location_rating || 0;
                acc.value += review.value_rating || 0;
                acc.count += 1;
                return acc;
            },
            {
                overall: 0,
                cleanliness: 0,
                accuracy: 0,
                checkin: 0,
                communication: 0,
                location: 0,
                value: 0,
                count: 0,
            }
        );

        const reviewCount = avgRatings.count || 1;

        return {
            ...listing,
            averageRatings: {
                overall: (avgRatings.overall / reviewCount).toFixed(2),
                cleanliness: (avgRatings.cleanliness / reviewCount).toFixed(1),
                accuracy: (avgRatings.accuracy / reviewCount).toFixed(1),
                checkin: (avgRatings.checkin / reviewCount).toFixed(1),
                communication: (avgRatings.communication / reviewCount).toFixed(1),
                location: (avgRatings.location / reviewCount).toFixed(1),
                value: (avgRatings.value / reviewCount).toFixed(1),
            },
        };
    } catch (error) {
        console.error("Error fetching listing:", error);
        return null;
    }
}
