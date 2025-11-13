'use client';

import { Badge } from '@/components/ui/badge';
import { Card } from '@/components/ui/card';
import { WebsiteMetadata } from '@/lib/web-content-processor';
import { Clock, Globe } from 'lucide-react';
import { useEffect, useState } from 'react';
import { WebChat } from './web-chat';
import { WebUrlInput } from './web-url-input';

interface ProcessedWebsite {
    url: string;
    metadata: WebsiteMetadata;
    docId: string;
}

export function WebChatInterface() {
    const [sessionId] = useState(() => `session_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`);
    const [currentWebsite, setCurrentWebsite] = useState<ProcessedWebsite | null>(null);
    const [processedWebsites, setProcessedWebsites] = useState<ProcessedWebsite[]>([]);

    // Load session data on mount
    useEffect(() => {
        const loadSessionData = async () => {
            try {
                const response = await fetch(`/api/web-scraper/process?sessionId=${sessionId}`);
                const result = await response.json();

                if (result.success && result.data.urls.length > 0) {
                    const websites = result.data.urls
                        .filter((item: any) => item.metadata && item.docId)
                        .map((item: any) => ({
                            url: item.url,
                            metadata: item.metadata,
                            docId: item.docId,
                        }));

                    setProcessedWebsites(websites);

                    // Set the most recent as current
                    if (websites.length > 0) {
                        setCurrentWebsite(websites[websites.length - 1]);
                    }
                }
            } catch (error) {
                console.error('Failed to load session data:', error);
            }
        };

        loadSessionData();
    }, [sessionId]);

    const handleWebsiteProcessed = (url: string, metadata: WebsiteMetadata, docId: string) => {
        const newWebsite: ProcessedWebsite = {
            url,
            metadata,
            docId, // Use the docId returned from the API
        };

        setProcessedWebsites(prev => [...prev, newWebsite]);
        setCurrentWebsite(newWebsite);
    };

    const handleWebsiteSelect = (website: ProcessedWebsite) => {
        setCurrentWebsite(website);
    };

    return (
        <div className="h-full flex flex-col lg:flex-row gap-4">
            {/* Left Panel - URL Input & Website List */}
            <div className="lg:w-1/3 space-y-4">
                <Card className="p-4">
                    <h2 className="font-semibold mb-4 flex items-center gap-2">
                        <Globe className="h-5 w-5" />
                        Add Website
                    </h2>
                    <WebUrlInput
                        onProcess={handleWebsiteProcessed}
                        sessionId={sessionId}
                        disabled={false}
                    />
                </Card>
                {processedWebsites.length > 0 && (
                    <Card className="p-4">
                        <h3 className="font-medium mb-3 flex items-center gap-2">
                            <Clock className="h-4 w-4" />
                            Session Websites ({processedWebsites.length})
                        </h3>
                        <div className="space-y-2 max-h-64 overflow-auto">
                            {processedWebsites.map((website, index) => (
                                <div
                                    key={index}
                                    onClick={() => handleWebsiteSelect(website)}
                                    className={`p-3 rounded-lg border cursor-pointer transition-colors ${currentWebsite?.url === website.url
                                        ? 'border-primary bg-primary/5'
                                        : 'border-gray-200 hover:border-gray-300 hover:bg-gray-50'
                                        }`}
                                >
                                    <div className="flex items-start gap-2">
                                        {website.metadata.favicon && (
                                            <img
                                                src={website.metadata.favicon}
                                                alt=""
                                                className="w-4 h-4 rounded mt-0.5 flex-shrink-0"
                                                onError={(e) => {
                                                    e.currentTarget.style.display = 'none';
                                                }}
                                            />
                                        )}
                                        <div className="min-w-0 flex-1">
                                            <h4 className="font-medium text-sm truncate">
                                                {website.metadata.title}
                                            </h4>
                                            <p className="text-xs text-gray-500 truncate">
                                                {new URL(website.url).hostname}
                                            </p>
                                            <div className="flex items-center gap-2 mt-1">
                                                <Badge variant="secondary" className="text-xs">
                                                    {website.metadata.wordCount.toLocaleString()} words
                                                </Badge>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </Card>
                )}
            </div>

            {/* Right Panel - Chat Interface */}
            <div className="lg:w-2/3">
                <Card className="h-full">
                    {currentWebsite ? (
                        <WebChat
                            websiteTitle={currentWebsite.metadata.title}
                            websiteUrl={currentWebsite.url}
                            sessionId={sessionId}
                            docId={currentWebsite.docId}
                        />
                    ) : (
                        <div className="h-full flex items-center justify-center text-center p-8">
                            <div className="max-w-md">
                                <Globe className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                                <h3 className="text-lg font-medium text-gray-900 mb-2">
                                    No Website Selected
                                </h3>
                                <p className="text-gray-500">
                                    Enter a website URL to start chatting with its content. The AI will analyze the page and answer questions based on the information found.
                                </p>
                            </div>
                        </div>
                    )}
                </Card>
            </div>
        </div>
    );
}