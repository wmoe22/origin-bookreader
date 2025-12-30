'use client';

import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import { Slider } from '@/components/ui/slider';
import { Bookmark, Pause, Play, RotateCcw, RotateCw } from 'lucide-react';
import Image from 'next/image';
import { useState } from 'react';

interface AudioPlayerProps {
    bookTitle: string;
    bookCover?: string;
    bookCoverColor?: string;
    narrator: string;
    narratorImage?: string;
    currentTime?: number;
    duration?: number;
    isPlaying?: boolean;
    playbackSpeed?: number;
    onPlayPause?: () => void;
    onSeek?: (time: number) => void;
    onSpeedChange?: () => void;
    onBookmark?: () => void;
    onRewind?: () => void;
    onForward?: () => void;
}

export function AudioPlayer({
    bookTitle,
    bookCover,
    bookCoverColor = 'bg-gray-700',
    narrator,
    narratorImage,
    currentTime = 0,
    duration = 0,
    isPlaying = false,
    playbackSpeed = 1,
    onPlayPause,
    onSeek,
    onSpeedChange,
    onBookmark,
    onRewind,
    onForward,
}: AudioPlayerProps) {
    const [localIsPlaying, setLocalIsPlaying] = useState(isPlaying);

    const formatTime = (seconds: number) => {
        const mins = Math.floor(seconds / 60);
        const secs = Math.floor(seconds % 60);
        return `${mins}:${secs.toString().padStart(2, '0')}`;
    };

    const handlePlayPause = () => {
        setLocalIsPlaying(!localIsPlaying);
        onPlayPause?.();
    };

    return (
        <div className="fixed bottom-0 left-0 right-0 bg-background border-t shadow-lg z-50">
            <div className="container mx-auto px-4 py-3">
                <div className="flex items-center gap-4">
                    <div className="flex items-center gap-3 flex-1 min-w-0">
                        <div className={`w-12 h-12 ${bookCoverColor} rounded flex-shrink-0 overflow-hidden`}>
                            {bookCover ? (
                                <Image
                                    src={bookCover}
                                    alt={bookTitle}
                                    width={48}
                                    height={48}
                                    className="object-cover w-full h-full"
                                />
                            ) : (
                                <div className="w-full h-full flex items-center justify-center">
                                    <span className="text-white text-xs font-bold text-center p-1">
                                        {bookTitle.substring(0, 3)}
                                    </span>
                                </div>
                            )}
                        </div>
                        <div className="min-w-0 flex-1">
                            <p className="font-semibold text-sm truncate">{bookTitle}</p>
                            <p className="text-xs text-muted-foreground">
                                <span className="hidden sm:inline">Read by </span>
                                {narrator}
                            </p>
                        </div>
                    </div>

                    <div className="flex items-center gap-2">
                        <Button
                            size="icon"
                            variant="ghost"
                            onClick={onBookmark}
                            className="hidden sm:flex"
                        >
                            <Bookmark className="h-4 w-4" />
                        </Button>

                        <Button
                            size="icon"
                            variant="ghost"
                            onClick={onRewind}
                        >
                            <RotateCcw className="h-4 w-4" />
                        </Button>

                        <Button
                            size="icon"
                            className="h-10 w-10"
                            onClick={handlePlayPause}
                        >
                            {localIsPlaying ? (
                                <Pause className="h-5 w-5" />
                            ) : (
                                <Play className="h-5 w-5" />
                            )}
                        </Button>

                        <Button
                            size="icon"
                            variant="ghost"
                            onClick={onForward}
                        >
                            <RotateCw className="h-4 w-4" />
                        </Button>

                        <Button
                            size="sm"
                            variant="ghost"
                            onClick={onSpeedChange}
                            className="hidden sm:flex min-w-[3rem]"
                        >
                            {playbackSpeed}x
                        </Button>
                    </div>

                    <div className="hidden md:flex items-center gap-2">
                        <Avatar className="h-8 w-8">
                            <AvatarImage src={narratorImage} alt={narrator} />
                            <AvatarFallback>{narrator.split(' ').map(n => n[0]).join('')}</AvatarFallback>
                        </Avatar>
                        <div className="text-xs">
                            <p className="text-muted-foreground">Read by</p>
                            <p className="font-medium">{narrator}</p>
                        </div>
                    </div>
                </div>

                <div className="flex items-center gap-3 mt-2">
                    <span className="text-xs text-muted-foreground min-w-[2.5rem]">
                        {formatTime(currentTime)}
                    </span>
                    <Slider
                        value={[currentTime]}
                        max={duration}
                        step={1}
                        onValueChange={(value) => onSeek?.(value[0])}
                        className="flex-1"
                    />
                    <span className="text-xs text-muted-foreground min-w-[2.5rem]">
                        {formatTime(duration)}
                    </span>
                </div>
            </div>
        </div>
    );
}
