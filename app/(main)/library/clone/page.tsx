import { VoiceCloneForm } from "../../../../components/voice-clone-form";

export default function VoiceClonePage() {
    return (
        <div className="container mx-auto py-8">
            <div className="max-w-2xl mx-auto">
                <div className="mb-8">
                    <h1 className="text-3xl font-bold mb-2">Clone Your Voice</h1>
                    <p className="text-muted-foreground">
                        Upload audio samples to create a custom voice clone using ElevenLabs AI
                    </p>
                </div>

                <VoiceCloneForm />
            </div>
        </div>
    );
}