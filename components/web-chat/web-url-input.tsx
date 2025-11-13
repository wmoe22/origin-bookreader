'use client';

import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { WebsiteMetadata } from '@/lib/web-content-processor';
import { AlertCircle, ExternalLink, Globe, Loader2 } from 'lucide-react';
import { useState } from 'react';

interface WebUrlInputProps {
    onProcess: (url: string, metadata: WebsiteMetadata, docId: string) => void;
    sessionId: string;
    disabled?: boolean;
}

export function WebUrlInput({ onProcess, sessionId, disabled }: WebUrlInputProps) {
    const [url, setUrl] = useState('');
    const [isProcessing, setIsProcessing] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [preview, setPreview] = useState<WebsiteMetadata | null>(null);

    const validateUrl = (input: string): boolean => {
        try {
            const parsed = new URL(input);
            return ['http:', 'https:'].includes(parsed.protocol);
        } catch {
            return false;
        }
    };

    const handleExtract = async () => {
        if (!url.trim()) {
            setError('Please enter a URL');
            return;
        }

        if (!validateUrl(url)) {
            setError('Please enter a valid HTTP or HTTPS URL');
            return;
        }

        setError(null);
        setIsProcessing(true);

        try {
            // First extract content for preview
            const extractResponse = await fetch('/api/web-scraper/extract', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ url }),
            });

            const extractResult = await extractResponse.json();

            if (!extractResult.success) {
                throw new Error(extractResult.error || 'Failed to extract content');
            }

            setPreview(extractResult.data);
        } catch (err) {
            setError(err instanceof Error ? err.message : 'Failed to extract website content');
        } finally {
            setIsProcessing(false);
        }
    };

    const handleProcess = async () => {
        if (!preview) return;

        setIsProcessing(true);
        setError(null);

        try {
            const processResponse = await fetch('/api/web-scraper/process', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ url, sessionId }),
            });

            const processResult = await processResponse.json();

            if (!processResult.success) {
                throw new Error(processResult.error || 'Failed to process content');
            }

            onProcess(url, processResult.data.metadata, processResult.data.docId);
            setUrl('');
            setPreview(null);
        } catch (err) {
            setError(err instanceof Error ? err.message : 'Failed to process website');
        } finally {
            setIsProcessing(false);
        }
    };

    return (
        <div className="space-y-4">
            <div className="flex gap-2">
                <div className="flex-1">
                    <Input
                        type="url"
                        placeholder="Enter website URL (e.g., https://example.com)"
                        value={url}
                        onChange={(e) => setUrl(e.target.value)}
                        disabled={disabled || isProcessing}
                        className="font-mono text-sm"
                    />
                </div>
                <Button
                    onClick={handleExtract}
                    disabled={disabled || isProcessing || !url.trim()}
                    variant="outline"
                >
                    {isProcessing ? (
                        <Loader2 className="h-4 w-4 animate-spin" />
                    ) : (
                        <Globe className="h-4 w-4" />
                    )}
                    Extract
                </Button>
            </div>

            {error && (
                <div className="flex items-center gap-2 text-sm text-red-600 bg-red-50 p-3 rounded-md">
                    <AlertCircle className="h-4 w-4" />
                    {error}
                </div>
            )}

            {preview && (
                <div className="border rounded-lg p-4 bg-gray-50">
                    <div className="flex items-start justify-between gap-4">
                        <div className="flex-1 min-w-0">
                            <div className="flex items-center gap-2 mb-2">
                                {preview.favicon && (
                                    <img
                                        src={preview.favicon}
                                        alt=""
                                        className="w-4 h-4 rounded"
                                        onError={(e) => {
                                            e.currentTarget.style.display = 'none';
                                        }}
                                    />
                                )}
                                <h3 className="font-medium text-sm truncate">{preview.title}</h3>
                                <a
                                    href={preview.url}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="text-gray-400 hover:text-gray-600"
                                >
                                    <ExternalLink className="h-3 w-3" />
                                </a>
                            </div>

                            {preview.description && (
                                <p className="text-sm text-gray-600 mb-2 line-clamp-2">
                                    {preview.description}
                                </p>
                            )}

                            <div className="flex items-center gap-2 text-xs text-gray-500">
                                <Badge variant="secondary" className="text-xs">
                                    {preview.wordCount.toLocaleString()} words
                                </Badge>
                                <span>•</span>
                                <span>{new URL(preview.url).hostname}</span>
                            </div>
                        </div>

                        <Button
                            onClick={handleProcess}
                            disabled={isProcessing}
                            size="sm"
                        >
                            {isProcessing ? (
                                <>
                                    <Loader2 className="h-3 w-3 animate-spin mr-1" />
                                    Processing...
                                </>
                            ) : (
                                'Process & Chat'
                            )}
                        </Button>
                    </div>
                </div>
            )}
        </div>
    );
}