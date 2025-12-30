'use client';

import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { useToast } from '@/hooks/use-toast';
import { CheckCircle, Loader2, Upload, X } from 'lucide-react';
import { useState } from 'react';

interface AudioFile {
    file: File;
    id: string;
}

export function VoiceCloneForm() {
    const [voiceName, setVoiceName] = useState('');
    const [description, setDescription] = useState('');
    const [audioFiles, setAudioFiles] = useState<AudioFile[]>([]);
    const [isCloning, setIsCloning] = useState(false);
    const [clonedVoiceId, setClonedVoiceId] = useState<string | null>(null);
    const { toast } = useToast();

    const handleFileUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
        const files = Array.from(event.target.files || []);
        const audioFileTypes = ['audio/mp3', 'audio/wav', 'audio/m4a', 'audio/flac'];

        const validFiles = files.filter(file => audioFileTypes.includes(file.type));

        if (validFiles.length !== files.length) {
            toast({
                title: 'Invalid file type',
                description: 'Please upload only audio files (MP3, WAV, M4A, FLAC)',
                variant: 'destructive',
            });
        }

        const newAudioFiles = validFiles.map(file => ({
            file,
            id: Math.random().toString(36).substr(2, 9),
        }));

        setAudioFiles(prev => [...prev, ...newAudioFiles]);
    };

    const removeFile = (id: string) => {
        setAudioFiles(prev => prev.filter(file => file.id !== id));
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();

        if (!voiceName.trim()) {
            toast({
                title: 'Voice name required',
                description: 'Please enter a name for your voice clone',
                variant: 'destructive',
            });
            return;
        }

        if (audioFiles.length === 0) {
            toast({
                title: 'Audio files required',
                description: 'Please upload at least one audio file',
                variant: 'destructive',
            });
            return;
        }

        setIsCloning(true);

        try {
            const formData = new FormData();
            formData.append('name', voiceName);
            formData.append('description', description);

            audioFiles.forEach((audioFile, index) => {
                formData.append(`files`, audioFile.file);
            });

            const response = await fetch('/api/voice/clone', {
                method: 'POST',
                body: formData,
            });

            if (!response.ok) {
                throw new Error('Failed to clone voice');
            }

            const data = await response.json();
            setClonedVoiceId(data.voice_id);

            toast({
                title: 'Voice cloned successfully!',
                description: `Your voice "${voiceName}" has been created`,
            });

            // Reset form
            setVoiceName('');
            setDescription('');
            setAudioFiles([]);

        } catch (error) {
            console.error('Error cloning voice:', error);
            toast({
                title: 'Error cloning voice',
                description: 'Something went wrong. Please try again.',
                variant: 'destructive',
            });
        } finally {
            setIsCloning(false);
        }
    };

    if (clonedVoiceId) {
        return (
            <Card>
                <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                        <CheckCircle className="h-5 w-5 text-green-500" />
                        Voice Clone Created!
                    </CardTitle>
                    <CardDescription>
                        Your voice has been successfully cloned and is ready to use.
                    </CardDescription>
                </CardHeader>
                <CardContent>
                    <div className="space-y-4">
                        <div>
                            <Label>Voice ID</Label>
                            <Input value={clonedVoiceId} readOnly />
                        </div>
                        <Button
                            onClick={() => {
                                setClonedVoiceId(null);
                            }}
                            variant="outline"
                            className="w-full"
                        >
                            Clone Another Voice
                        </Button>
                    </div>
                </CardContent>
            </Card>
        );
    }

    return (
        <Card>
            <CardHeader>
                <CardTitle>Voice Cloning</CardTitle>
                <CardDescription>
                    Upload 2-5 audio samples (each 30 seconds to 5 minutes) for best results
                </CardDescription>
            </CardHeader>
            <CardContent>
                <form onSubmit={handleSubmit} className="space-y-6">
                    <div className="space-y-2">
                        <Label htmlFor="voiceName">Voice Name *</Label>
                        <Input
                            id="voiceName"
                            value={voiceName}
                            onChange={(e) => setVoiceName(e.target.value)}
                            placeholder="Enter a name for your voice clone"
                            required
                        />
                    </div>

                    <div className="space-y-2">
                        <Label htmlFor="description">Description</Label>
                        <Textarea
                            id="description"
                            value={description}
                            onChange={(e) => setDescription(e.target.value)}
                            placeholder="Optional description of the voice"
                            rows={3}
                        />
                    </div>

                    <div className="space-y-4">
                        <Label>Audio Files *</Label>

                        <div className="border-2 border-dashed border-muted-foreground/25 rounded-lg p-6">
                            <div className="text-center">
                                <Upload className="mx-auto h-12 w-12 text-muted-foreground/50" />
                                <div className="mt-4">
                                    <Label htmlFor="audioFiles" className="cursor-pointer">
                                        <span className="text-sm font-medium text-primary hover:text-primary/80">
                                            Click to upload audio files
                                        </span>
                                        <Input
                                            id="audioFiles"
                                            type="file"
                                            multiple
                                            accept="audio/*"
                                            onChange={handleFileUpload}
                                            className="hidden"
                                        />
                                    </Label>
                                    <p className="text-xs text-muted-foreground mt-1">
                                        MP3, WAV, M4A, FLAC up to 10MB each
                                    </p>
                                </div>
                            </div>
                        </div>

                        {audioFiles.length > 0 && (
                            <div className="space-y-2">
                                <Label>Uploaded Files ({audioFiles.length})</Label>
                                {audioFiles.map((audioFile) => (
                                    <div
                                        key={audioFile.id}
                                        className="flex items-center justify-between p-3 bg-muted rounded-lg"
                                    >
                                        <span className="text-sm truncate">{audioFile.file.name}</span>
                                        <Button
                                            type="button"
                                            variant="ghost"
                                            size="sm"
                                            onClick={() => removeFile(audioFile.id)}
                                        >
                                            <X className="h-4 w-4" />
                                        </Button>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>

                    <Button
                        type="submit"
                        className="w-full"
                        disabled={isCloning}
                    >
                        {isCloning ? (
                            <>
                                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                                Cloning Voice...
                            </>
                        ) : (
                            'Clone Voice'
                        )}
                    </Button>
                </form>
            </CardContent>
        </Card>
    );
}