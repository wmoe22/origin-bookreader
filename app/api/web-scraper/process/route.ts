import { cache } from '@/lib/cache';
import { WebContentProcessor, WebsiteMetadata } from '@/lib/web-content-processor';
import { storeWebDocumentWithNamespace } from '@/lib/web-rag-namespace';
import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';

const ProcessRequest = z.object({
    url: z.string().url(),
    sessionId: z.string(),
});

export async function POST(request: NextRequest) {
    try {
        const body = await request.json();
        const { url, sessionId } = ProcessRequest.parse(body);

        // Check if already processed in this session
        const sessionKey = `web-session:${sessionId}:${url}`;
        const existingData = await cache.get<{ docId: string; metadata: WebsiteMetadata }>(sessionKey);

        if (existingData) {
            return NextResponse.json({
                success: true,
                data: {
                    docId: existingData.docId,
                    metadata: existingData.metadata,
                    cached: true,
                },
            });
        }

        // Extract content
        const metadata = await WebContentProcessor.extractContent(url);

        // Generate session-specific document ID
        const docId = `web_${sessionId}_${Date.now()}`;

        // Store in vector database with session namespace
        await storeWebDocumentWithNamespace(
            metadata.content,
            metadata.title,
            {
                docId,
                sessionId,
                source: url,
            }
        );

        // Cache the processed data for this session (expires in 2 hours)
        const sessionData = { docId, metadata };
        await cache.set(sessionKey, sessionData, { ttl: 7200 });

        // Also store session metadata for cleanup
        const sessionMetaKey = `web-session-meta:${sessionId}`;
        const sessionMeta = await cache.get<{ urls: string[]; createdAt: number }>(sessionMetaKey) || {
            urls: [],
            createdAt: Date.now(),
        };

        if (!sessionMeta.urls.includes(url)) {
            sessionMeta.urls.push(url);
            await cache.set(sessionMetaKey, sessionMeta, { ttl: 7200 });
        }

        return NextResponse.json({
            success: true,
            data: {
                docId,
                metadata,
                cached: false,
            },
        });

    } catch (error) {
        console.error('Web processing error:', error);

        if (error instanceof z.ZodError) {
            return NextResponse.json(
                { error: 'Invalid request format', details: error.issues },
                { status: 400 }
            );
        }

        return NextResponse.json(
            {
                error: error instanceof Error ? error.message : 'Failed to process website content',
                success: false
            },
            { status: 500 }
        );
    }
}

// Get session info
export async function GET(request: NextRequest) {
    try {
        const { searchParams } = new URL(request.url);
        const sessionId = searchParams.get('sessionId');

        if (!sessionId) {
            return NextResponse.json(
                { error: 'Session ID required' },
                { status: 400 }
            );
        }

        const sessionMetaKey = `web-session-meta:${sessionId}`;
        const sessionMeta = await cache.get<{ urls: string[]; createdAt: number }>(sessionMetaKey);

        if (!sessionMeta) {
            return NextResponse.json({
                success: true,
                data: { urls: [], createdAt: null },
            });
        }

        // Get metadata for each URL
        const urlsWithMetadata = await Promise.all(
            sessionMeta.urls.map(async (url) => {
                const sessionKey = `web-session:${sessionId}:${url}`;
                const data = await cache.get<{ docId: string; metadata: WebsiteMetadata }>(sessionKey);
                return {
                    url,
                    metadata: data?.metadata,
                    docId: data?.docId,
                };
            })
        );

        return NextResponse.json({
            success: true,
            data: {
                urls: urlsWithMetadata,
                createdAt: sessionMeta.createdAt,
            },
        });

    } catch (error) {
        console.error('Session info error:', error);
        return NextResponse.json(
            { error: 'Failed to get session info' },
            { status: 500 }
        );
    }
}