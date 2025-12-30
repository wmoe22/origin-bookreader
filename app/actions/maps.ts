"use server";

import axios from "axios";

export async function getMapData(location: string) {
    try {
        const options = {
            method: "POST",
            url: "https://google-api31.p.rapidapi.com/map",
            headers: {
                "x-rapidapi-key": process.env.RAPIDAPI_KEY || "",
                "x-rapidapi-host": "google-api31.p.rapidapi.com",
                "Content-Type": "application/json",
            },
            data: {
                text: location,
                place: location,
                street: "",
                city: "",
                country: "",
                state: "",
                postalcode: "",
                latitude: "",
                longitude: "",
                radius: "",
            },
        };

        const response = await axios.request(options);
        return response.data;
    } catch (error) {
        console.error("Error fetching map data:", error);
        return null;
    }
}

export async function getMapDataByCoordinates(latitude: number, longitude: number) {
    try {
        const options = {
            method: "POST",
            url: "https://google-api31.p.rapidapi.com/map",
            headers: {
                "x-rapidapi-key": process.env.RAPIDAPI_KEY || "",
                "x-rapidapi-host": "google-api31.p.rapidapi.com",
                "Content-Type": "application/json",
            },
            data: {
                text: "",
                place: "",
                street: "",
                city: "",
                country: "",
                state: "",
                postalcode: "",
                latitude: latitude.toString(),
                longitude: longitude.toString(),
                radius: "5000",
            },
        };

        const response = await axios.request(options);
        return response.data;
    } catch (error) {
        console.error("Error fetching map data:", error);
        return null;
    }
}
