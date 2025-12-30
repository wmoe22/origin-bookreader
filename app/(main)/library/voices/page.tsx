'use client';

import { AppSidebar } from '@/components/app-sidebar';
import { SidebarInset, SidebarTrigger } from '@/components/ui/sidebar';
import { VoiceSelector } from '@/components/voice-selector';
import { useToast } from '@/hooks/use-toast';
import { useVoiceStore } from '@/store/voice-store';

export default function VoicesPage() {
    const { setSelectedVoice } = useVoiceStore();
    const { toast } = useToast();

    const handleVoiceSelect = (voice: any) => {
        setSelectedVoice(voice);
        toast({
            title: 'Voice Updated',
            description: `Selected ${voice.name} from ${voice.provider === 'elevenlabs' ? 'ElevenLabs' : 'Deepgram'}`,
        });
    };

    return (
        <>
            <AppSidebar />
            <SidebarInset>
                <header className="border-b px-6 py-4 flex items-center gap-2">
                    <SidebarTrigger size={"icon"} />
                    <div className="flex items-center justify-between gap-4 flex-1">
                        <h1 className="text-lg font-semibold">Voice Settings</h1>
                    </div>
                </header>

                <div className="p-6">
                    <div className="max-w-4xl mx-auto">
                        <div className="mb-8">
                            <p className="text-muted-foreground">
                                Choose your preferred voice for text-to-speech from ElevenLabs or Deepgram
                            </p>
                        </div>

                        <VoiceSelector
                            onVoiceSelect={handleVoiceSelect}
                        />
                    </div>
                </div>
            </SidebarInset>
        </>
    );
}