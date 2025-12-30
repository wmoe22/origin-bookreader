'use client';

import { useAudioPlayerStore } from '@/store/audio-player-store';
import { AudioPlayer } from './audio-player';

export function AudioPlayerWrapper() {
    const {
        isOpen,
        isPlaying,
        currentTime,
        duration,
        playbackSpeed,
        bookTitle,
        bookCover,
        bookCoverColor,
        narrator,
        narratorImage,
        togglePlayPause,
        setCurrentTime,
        changeSpeed,
        rewind,
        forward,
    } = useAudioPlayerStore();

    if (!isOpen) return null;

    return (
        <AudioPlayer
            bookTitle={bookTitle}
            bookCover={bookCover}
            bookCoverColor={bookCoverColor}
            narrator={narrator}
            narratorImage={narratorImage}
            currentTime={currentTime}
            duration={duration}
            isPlaying={isPlaying}
            playbackSpeed={playbackSpeed}
            onPlayPause={togglePlayPause}
            onSeek={setCurrentTime}
            onSpeedChange={changeSpeed}
            onRewind={rewind}
            onForward={forward}
        />
    );
}
