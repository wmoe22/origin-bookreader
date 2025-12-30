'use client';

import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Skeleton } from '@/components/ui/skeleton';
import { useToast } from '@/hooks/use-toast';
import { Pause, Play, Volume2 } from 'lucide-react';
import { useEffect, useState } from 'react';

interface Voice {
    id: string;
    name: string;
    provider: 'elevenlabs' | 'deepgram';
    category?: string;
    description?: string;
    preview_url?: string;
    language?: string;
}

interface VoiceSelectorProps {
    selectedVoiceId?: string;
    onVoiceSelect: (voice: Voice) => void;
}

export function VoiceSelector({ selectedVoiceId, onVoiceSelect }: VoiceSelectorProps) {
    const [voices, setVoices] = useState<Voice[]>([]);
    const [loading, setLoading] = useState(true);
    const [previewPlaying, setPreviewPlaying] = useState<string | null>(null);
    const [filterProvider, setFilterProvider] = useState<'all' | 'elevenlabs' | 'deepgram'>('all');
    const { toast } = useToast();

    useEffect(() => {
        fetchVoices();
    }, []);

    const fetchVoices = async () => {
        try {
            const response = await fetch('/api/voices');
            if (response.ok) {
                const data = await response.json();
                setVoices(data.voices || []);
            } else {
                throw new Error('Failed to fetch voices');
            }
        } catch (error) {
            console.error('Error fetching voices:', error);
            toast({
                title: 'Error',
                description: 'Failed to load voices',
                variant: 'destructive',
            });
        } finally {
            setLoading(false);
        }
    };

    const playPreview = async (voice: Voice) => {
        if (previewPlaying === voice.id) {
            setPreviewPlaying(null);
            return;
        }

        setPreviewPlaying(voice.id);

        try {
            if (voice.provider === 'elevenlabs' && voice.preview_url) {
                // Play ElevenLabs preview
                const audio = new Audio(voice.preview_url);
                audio.onended = () => setPreviewPlaying(null);
                audio.onerror = () => setPreviewPlaying(null);
                await audio.play();
            } else {
                // Generate preview for Deepgram or ElevenLabs without preview URL
                const response = await fetch('/api/voices/preview', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({
                        voiceId: voice.id,
                        provider: voice.provider,
                        text: 'Hello, this is a preview of my voice. How do I sound?'
                    }),
                });

                if (response.ok) {
                    const blob = await response.blob();
                    const audioUrl = URL.createObjectURL(blob);
                    const audio = new Audio(audioUrl);
                    audio.onended = () => {
                        setPreviewPlaying(null);
                        URL.revokeObjectURL(audioUrl);
                    };
                    audio.onerror = () => {
                        setPreviewPlaying(null);
                        URL.revokeObjectURL(audioUrl);
                    };
                    await audio.play();
                } else {
                    throw new Error('Failed to generate preview');
                }
            }
        } catch (error) {
            console.error('Error playing preview:', error);
            setPreviewPlaying(null);
            toast({
                title: 'Preview Error',
                description: 'Could not play voice preview',
                variant: 'destructive',
            });
        }
    };

    const filteredVoices = voices.filter(voice =>
        filterProvider === 'all' || voice.provider === filterProvider
    );

    const selectedVoice = voices.find(v => v.id === selectedVoiceId);

    if (loading) {
        return (
            <Card>
                <CardHeader>
                    <CardTitle>Voice Selection</CardTitle>
                    <CardDescription>Choose your preferred voice for text-to-speech</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                    <Skeleton className="h-10 w-full" />
                    <div className="grid gap-3">
                        {[1, 2, 3].map(i => (
                            <Skeleton key={i} className="h-16 w-full" />
                        ))}
                    </div>
                </CardContent>
            </Card>
        );
    }

    return (
        <Card>
            <CardHeader>
                <CardTitle>Voice Selection</CardTitle>
                <CardDescription>
                    Choose your preferred voice for text-to-speech from ElevenLabs or Deepgram
                </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
                {selectedVoice && (
                    <div className="p-3 bg-primary/10 rounded-lg border">
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="font-medium">{selectedVoice.name}</p>
                                <div className="flex items-center gap-2 mt-1">
                                    <Badge variant={selectedVoice.provider === 'elevenlabs' ? 'default' : 'secondary'}>
                                        {selectedVoice.provider === 'elevenlabs' ? 'ElevenLabs' : 'Deepgram'}
                                    </Badge>
                                    {selectedVoice.language && (
                                        <Badge variant="outline">{selectedVoice.language}</Badge>
                                    )}
                                </div>
                            </div>
                            <Button
                                variant="ghost"
                                size="sm"
                                onClick={() => playPreview(selectedVoice)}
                                disabled={previewPlaying !== null}
                            >
                                {previewPlaying === selectedVoice.id ? (
                                    <Pause className="h-4 w-4" />
                                ) : (
                                    <Play className="h-4 w-4" />
                                )}
                            </Button>
                        </div>
                    </div>
                )}

                <div className="flex items-center gap-2">
                    <Select value={filterProvider} onValueChange={(value: any) => setFilterProvider(value)}>
                        <SelectTrigger className="w-40">
                            <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                            <SelectItem value="all">All Providers</SelectItem>
                            <SelectItem value="elevenlabs">ElevenLabs</SelectItem>
                            <SelectItem value="deepgram">Deepgram</SelectItem>
                        </SelectContent>
                    </Select>
                    <p className="text-sm text-muted-foreground">
                        {filteredVoices.length} voices available
                    </p>
                </div>

                <div className="grid gap-2 max-h-60 overflow-y-auto">
                    {filteredVoices.map((voice) => (
                        <div
                            key={voice.id}
                            className={`p-3 border rounded-lg cursor-pointer transition-all hover:bg-muted/50 ${selectedVoiceId === voice.id ? 'ring-2 ring-primary bg-primary/5' : ''
                                }`}
                            onClick={() => onVoiceSelect(voice)}
                        >
                            <div className="flex items-center justify-between">
                                <div className="flex-1">
                                    <div className="flex items-center gap-2">
                                        <p className="font-medium">{voice.name}</p>
                                        <Badge variant={voice.provider === 'elevenlabs' ? 'default' : 'secondary'}>
                                            {voice.provider === 'elevenlabs' ? 'ElevenLabs' : 'Deepgram'}
                                        </Badge>
                                        {voice.language && (
                                            <Badge variant="outline">{voice.language}</Badge>
                                        )}
                                    </div>
                                    {voice.description && (
                                        <p className="text-xs text-muted-foreground mt-1">{voice.description}</p>
                                    )}
                                    {voice.category && (
                                        <p className="text-xs text-muted-foreground">{voice.category}</p>
                                    )}
                                </div>
                                <Button
                                    variant="ghost"
                                    size="sm"
                                    onClick={(e) => {
                                        e.stopPropagation();
                                        playPreview(voice);
                                    }}
                                    disabled={previewPlaying !== null}
                                >
                                    {previewPlaying === voice.id ? (
                                        <Pause className="h-4 w-4" />
                                    ) : (
                                        <Volume2 className="h-4 w-4" />
                                    )}
                                </Button>
                            </div>
                        </div>
                    ))}
                </div>

                {filteredVoices.length === 0 && (
                    <div className="text-center py-8 text-muted-foreground">
                        <p>No voices available for the selected provider</p>
                    </div>
                )}
            </CardContent>
        </Card>
    );
}