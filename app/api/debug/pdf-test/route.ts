import { extractTextFromPDF } from "@/lib/text-extraction";
import { NextResponse } from "next/server";

export async function GET() {
    try {
        // Create a simple test PDF buffer (this is just for testing the parser)
        console.log('Testing PDF extraction...');

        // You can test with a real PDF file if you have one
        // For now, let's test the parser initialization
        const testBuffer = Buffer.from('test');

        try {
            const result = await extractTextFromPDF(testBuffer);
            return NextResponse.json({
                success: true,
                text: result,
                length: result.length
            });
        } catch (error) {
            console.error('PDF test error:', error);
            return NextResponse.json({
                success: false,
                error: error instanceof Error ? error.message : 'Unknown error',
                details: error
            });
        }
    } catch (error) {
        console.error('Test endpoint error:', error);
        return NextResponse.json({
            success: false,
            error: 'Test failed',
            details: error instanceof Error ? error.message : 'Unknown error'
        });
    }
}