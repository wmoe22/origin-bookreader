import { NextRequest, NextResponse } from 'next/server';

export async function GET(req: NextRequest) {
    try {
        const response = await fetch('https://api.deepgram.com/v1/models', {
            method: 'GET',
            headers: {
                'Authorization': `Token ${process.env.DEEPGRAM_API_KEY}`,
                'Content-Type': 'application/json',
            },
        });

        if (!response.ok) {
            throw new Error(`Deepgram API error: ${response.status} ${response.statusText}`);
        }

        const data = await response.json();

        return NextResponse.json(data);
    } catch (error) {
        console.error('Error fetching Deepgram models:', error);
        return NextResponse.json(
            { error: 'Failed to fetch models from Deepgram' },
            { status: 500 }
        );
    }
}