"use server";

import { prisma } from "@/lib/prisma";
import { addDays, differenceInDays, eachDayOfInterval, format } from "date-fns";

export async function checkAvailability(
    listingId: string,
    checkIn: Date,
    checkOut: Date
) {
    try {
        // Get all dates in the range
        const dateRange = eachDayOfInterval({ start: checkIn, end: checkOut });

        // Check if any dates are marked as unavailable
        const unavailableDates = await prisma.availability.findMany({
            where: {
                listing_id: listingId,
                date: {
                    in: dateRange,
                },
                is_available: false,
            },
        });

        // Check if any bookings exist for these dates
        const existingBookings = await prisma.booking.findMany({
            where: {
                listing_id: listingId,
                status: {
                    in: ["PENDING", "CONFIRMED"],
                },
                OR: [
                    {
                        check_in: { lte: checkOut },
                        check_out: { gte: checkIn },
                    },
                ],
            },
        });

        const isAvailable = unavailableDates.length === 0 && existingBookings.length === 0;

        return {
            isAvailable,
            unavailableDates: unavailableDates.map((d) => format(d.date, "yyyy-MM-dd")),
            conflictingBookings: existingBookings.length,
        };
    } catch (error) {
        console.error("Error checking availability:", error);
        return { isAvailable: false, unavailableDates: [], conflictingBookings: 0 };
    }
}

export async function calculatePrice(
    listingId: string,
    checkIn: Date,
    checkOut: Date,
    adults: number,
    children: number
) {
    try {
        const listing = await prisma.listing.findUnique({
            where: { id: listingId },
            select: {
                price_per_night: true,
                price_per_child: true,
                cleaning_fee: true,
                service_fee_percent: true,
            },
        });

        if (!listing) {
            throw new Error("Listing not found");
        }

        const nights = differenceInDays(checkOut, checkIn);
        const pricePerNight = Number(listing.price_per_night);
        const pricePerChild = listing.price_per_child ? Number(listing.price_per_child) : 0;
        const cleaningFee = Number(listing.cleaning_fee);

        // Calculate nightly costs
        const adultsTotal = pricePerNight * nights * adults;
        const childrenTotal = pricePerChild * nights * children;
        const subtotal = adultsTotal + childrenTotal;

        // Calculate fees
        const serviceFee = (subtotal * listing.service_fee_percent) / 100;
        const total = subtotal + cleaningFee + serviceFee;

        return {
            nights,
            pricePerNight,
            pricePerChild,
            adultsTotal,
            childrenTotal,
            subtotal,
            cleaningFee,
            serviceFee,
            total,
        };
    } catch (error) {
        console.error("Error calculating price:", error);
        return null;
    }
}

export async function getUnavailableDates(listingId: string) {
    try {
        // Get unavailable dates from availability table
        const unavailableFromTable = await prisma.availability.findMany({
            where: {
                listing_id: listingId,
                is_available: false,
            },
            select: { date: true },
        });

        // Get booked dates
        const bookings = await prisma.booking.findMany({
            where: {
                listing_id: listingId,
                status: {
                    in: ["PENDING", "CONFIRMED"],
                },
            },
            select: {
                check_in: true,
                check_out: true,
            },
        });

        // Convert all booked date ranges to individual dates
        const bookedDates: Date[] = [];
        bookings.forEach((booking) => {
            const dates = eachDayOfInterval({
                start: booking.check_in,
                end: addDays(booking.check_out, -1), // Don't include checkout day
            });
            bookedDates.push(...dates);
        });

        // Combine both sources
        const allUnavailable = [
            ...unavailableFromTable.map((d) => d.date),
            ...bookedDates,
        ];

        return allUnavailable;
    } catch (error) {
        console.error("Error getting unavailable dates:", error);
        return [];
    }
}
