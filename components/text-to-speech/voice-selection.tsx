import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useEffect, useState } from 'react';

const VoiceSelection = ({
  selectedVoice,
  onVoiceChange,
}: {
  selectedVoice: string;
  onVoiceChange: (voice: string) => void;
}) => {
  const [models, setModels] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchModels = async () => {
      try {
        setLoading(true);
        const response = await fetch('/api/text-to-speech/models');

        if (!response.ok) {
          throw new Error('Failed to fetch models');
        }

        const data = await response.json();
        setModels(data);
        console.log('Deepgram models:', data);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Unknown error');
        console.error('Error fetching models:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchModels();
  }, []);

  // Get available voices from TTS models or fallback
  const availableVoices = models?.tts || [
    { canonical_name: 'aura-asteria-en', name: 'asteria', metadata: { display_name: 'Asteria' } },
    { canonical_name: 'aura-luna-en', name: 'luna', metadata: { display_name: 'Luna' } },
    { canonical_name: 'aura-stella-en', name: 'stella', metadata: { display_name: 'Stella' } },
  ];

  // Find selected voice details
  const selectedVoiceDetails = availableVoices.find((voice: any) => voice.canonical_name === selectedVoice);

  console.log("models", models)

  return (
    <Card>
      <CardHeader>
        <CardTitle>Choose a Voice</CardTitle>
        <CardDescription>
          Select from our collection of natural-sounding AI voices
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="space-y-2">
          <Label htmlFor="voice-select">Voice</Label>
          <Select value={selectedVoice} onValueChange={onVoiceChange} disabled={loading}>
            <SelectTrigger id="voice-select">
              <SelectValue placeholder={loading ? "Loading voices..." : "Select a voice"} />
            </SelectTrigger>
            <SelectContent>
              {availableVoices.map((voice: any) => (
                <SelectItem key={voice.canonical_name} value={voice.canonical_name}>
                  <div className="flex items-center gap-2">
                    {voice.metadata?.image && (
                      <img
                        src={voice.metadata.image}
                        alt={voice.metadata?.display_name || voice.name}
                        className="w-6 h-6 rounded-full"
                      />
                    )}
                    <span className="font-medium">
                      {voice.metadata?.display_name || voice.name}
                    </span>
                  </div>
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        {/* Selected Voice Details */}
        {selectedVoiceDetails && (
          <div className="mt-4 p-4 bg-black rounded-lg border border-zinc-700">
            <div className="flex items-center gap-3 mb-3">
              {selectedVoiceDetails.metadata?.image && (
                <img
                  src={selectedVoiceDetails.metadata.image}
                  alt={selectedVoiceDetails.metadata?.display_name || selectedVoiceDetails.name}
                  className="w-12 h-12 rounded-full"
                />
              )}
              <div>
                <h3 className="font-medium text-lg text-white">
                  {selectedVoiceDetails.metadata?.display_name || selectedVoiceDetails.name}
                </h3>
                <p className="text-sm text-gray-400">
                  {selectedVoiceDetails.canonical_name}
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
              {selectedVoiceDetails.languages && (
                <div>
                  <span className="font-medium text-gray-400">Languages:</span>
                  <p className="text-gray-300">{selectedVoiceDetails.languages.join(', ')}</p>
                </div>
              )}

              {selectedVoiceDetails.metadata?.accent && (
                <div>
                  <span className="font-medium text-gray-400">Accent:</span>
                  <p className="text-gray-300">{selectedVoiceDetails.metadata.accent}</p>
                </div>
              )}

              {selectedVoiceDetails.metadata?.age && (
                <div>
                  <span className="font-medium text-gray-400">Age:</span>
                  <p className="text-gray-300">{selectedVoiceDetails.metadata.age}</p>
                </div>
              )}

              {selectedVoiceDetails.metadata?.tags && (
                <div className="md:col-span-2">
                  <span className="font-medium text-gray-400">Tags:</span>
                  <div className="flex flex-wrap gap-1 mt-1">
                    {selectedVoiceDetails.metadata.tags.map((tag: string, index: number) => (
                      <span
                        key={index}
                        className="px-2 py-1 bg-zinc-800 text-gray-300 border border-zinc-600 rounded-full text-xs"
                      >
                        {tag}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              {selectedVoiceDetails.metadata?.use_cases && (
                <div className="md:col-span-2">
                  <span className="font-medium text-gray-400">Use Cases:</span>
                  <div className="flex flex-wrap gap-1 mt-1">
                    {selectedVoiceDetails.metadata.use_cases.map((useCase: string, index: number) => (
                      <span
                        key={index}
                        className="px-2 py-1 bg-zinc-800 text-gray-200 border border-zinc-600 rounded-full text-xs"
                      >
                        {useCase}
                      </span>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        )}

        {error && (
          <div className="text-sm text-red-400 bg-gray-900 border border-red-800 p-3 rounded-lg">
            Error loading voices: {error}
          </div>
        )}

        <div className="text-sm text-muted-foreground">
          <p>Select a voice to see details and preview with audio samples.</p>
        </div>
      </CardContent>
    </Card>
  );
};

export default VoiceSelection;