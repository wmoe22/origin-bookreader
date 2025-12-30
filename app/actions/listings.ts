"use server";

import { prisma } from "@/lib/prisma";

export async function getListingsByCity(city: string) {
    try {
        const listings = await prisma.listing.findMany({
            where: {
                city,
                status: "PUBLISHED",
            },
            include: {
                photos: {
                    orderBy: {
                        is_cover: "desc",
                    },
                },
            },
            take: 10,
        });

        return listings;
    } catch (error) {
        console.error("Error fetching listings:", error);
        return [];
    }
}

export async function getAllPublishedListings() {
    try {
        const listings = await prisma.listing.findMany({
            where: {
                status: "PUBLISHED",
            },
            include: {
                photos: {
                    orderBy: {
                        is_cover: "desc",
                    },
                },
            },
            take: 30,
        });

        return listings;
    } catch (error) {
        console.error("Error fetching listings:", error);
        return [];
    }
}
