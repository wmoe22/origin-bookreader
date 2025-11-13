'use client';

import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { useAuthInit } from '@/hooks/use-auth-init';
import { useAuthStore } from '@/store/auth-store';
import { useCreditStore } from '@/store/credit-store';
import { Coins, Download, Loader2, Play, Volume2 } from 'lucide-react';
import { useEffect, useState } from 'react';
import { toast } from 'sonner';
import { InsufficientCreditsModal } from '../insufficient-credits-modal';

const TextToSpeech = ({
  selectedVoice,
}: {
  selectedVoice: string;
}) => {
  const [text, setText] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [audioUrl, setAudioUrl] = useState<string | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [showInsufficientCredits, setShowInsufficientCredits] = useState(false);
  const { user } = useAuthStore();
  const { credits, setCredits, deductCredits } = useCreditStore();

  // Initialize auth
  useAuthInit();

  // Fetch credits when user is available
  useEffect(() => {
    if (user) {
      fetchCredits();
    }
  }, [user]);

  const fetchCredits = async () => {
    try {
      const response = await fetch('/api/credits');
      if (response.ok) {
        const data = await response.json();
        setCredits(data.credits);
      }
    } catch (error) {
      console.error('Failed to fetch credits:', error);
    }
  };

  const handleConvertToSpeech = async () => {
    if (!text.trim()) {
      toast.error('Please enter some text to convert');
      return;
    }

    if (!user) {
      toast.error('Please sign in to use text-to-speech');
      return;
    }

    // Check if user has enough credits
    if (credits < 1) {
      setShowInsufficientCredits(true);
      return;
    }

    setIsLoading(true);
    setAudioUrl(null);

    try {
      const response = await fetch('/api/text-to-speech', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ text: text.trim(), voice: selectedVoice }),
      });

      if (!response.ok) {
        const error = await response.json();
        if (error.code === 'INSUFFICIENT_CREDITS') {
          setShowInsufficientCredits(true);
          return;
        }
        throw new Error(error.error || 'Failed to convert text to speech');
      }

      const audioBlob = await response.blob();
      const url = URL.createObjectURL(audioBlob);
      setAudioUrl(url);

      // Deduct credit from local state
      deductCredits(1);

      toast.success('Audio generated successfully! (1 credit used)');
    } catch (error) {
      console.error('Error converting text to speech:', error);
      toast.error(error instanceof Error ? error.message : 'Failed to generate audio');
    } finally {
      setIsLoading(false);
    }
  };

  const handleDownload = () => {
    if (audioUrl) {
      const a = document.createElement('a');
      a.href = audioUrl;
      a.download = `speech-${Date.now()}.wav`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      toast.success('Audio downloaded!');
    }
  };

  const handlePlay = () => {
    if (audioUrl) {
      const audio = new Audio(audioUrl);
      setIsPlaying(true);
      audio.play();
      audio.onended = () => setIsPlaying(false);
      audio.onerror = () => {
        setIsPlaying(false);
        toast.error('Error playing audio');
      };
    }
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Volume2 className="h-5 w-5" />
          Text to Speech
        </CardTitle>
        <CardDescription>
          Convert your text into natural-sounding speech using AI voices
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        <div className="space-y-2">
          <Label htmlFor="text-input">Text to Convert</Label>
          <Textarea
            id="text-input"
            placeholder="Enter the text you want to convert to speech..."
            value={text}
            onChange={(e) => setText(e.target.value)}
            className="min-h-[200px] resize-none"
            maxLength={5000}
          />
          <div className="flex justify-between text-sm text-muted-foreground">
            <span>Maximum 5,000 characters</span>
            <span>{text.length}/5000</span>
          </div>
        </div>

        <div className="space-y-2">
          <Button
            onClick={handleConvertToSpeech}
            disabled={isLoading || !text.trim() || !user}
            className="w-full"
            size="lg"
          >
            {isLoading ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                Generating Speech...
              </>
            ) : (
              <>
                <Volume2 className="mr-2 h-4 w-4" />
                Convert to Speech (1 credit)
              </>
            )}
          </Button>

          {user && (
            <div className="flex items-center justify-center gap-2 text-sm text-muted-foreground">
              <Coins className="size-4 text-yellow-500" />
              <span>{credits} credits remaining</span>
            </div>
          )}
        </div>

        {!user && (
          <div className="text-center p-4 bg-muted/50 rounded-lg">
            <p className="text-sm text-muted-foreground">
              Please sign in to use the text-to-speech feature
            </p>
          </div>
        )}

        {audioUrl && (
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Generated Audio</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center justify-center">
                <audio
                  controls
                  src={audioUrl}
                  className="w-full max-w-md"
                  preload="metadata"
                />
              </div>

              <div className="flex gap-2 justify-center">
                <Button
                  variant="outline"
                  onClick={handlePlay}
                  disabled={isPlaying}
                  className="flex items-center gap-2"
                >
                  {isPlaying ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    <Play className="h-4 w-4" />
                  )}
                  {isPlaying ? 'Playing...' : 'Play'}
                </Button>

                <Button
                  variant="outline"
                  onClick={handleDownload}
                  className="flex items-center gap-2"
                >
                  <Download className="h-4 w-4" />
                  Download
                </Button>
              </div>
            </CardContent>
          </Card>
        )}

        <InsufficientCreditsModal
          open={showInsufficientCredits}
          onOpenChange={setShowInsufficientCredits}
          requiredCredits={1}
          currentCredits={credits}
        />
      </CardContent>
    </Card>
  );
};

export default TextToSpeech;