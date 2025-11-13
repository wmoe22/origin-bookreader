'use client';

import TextToSpeech from '@/components/text-to-speech/text-to-speech';
import VoiceSelection from '@/components/text-to-speech/voice-selection';
import { useState } from 'react';

const TextToSpeechPage = () => {
  const [selectedVoice, setSelectedVoice] = useState('aura-asteria-en');

  return (
    <>
      <div className="flex flex-1 flex-col gap-2 p-4">
        <div className="flex justify-between">
          <div className='flex flex-col'>
            <h1 className="text-3xl font-bold mb-2">Text to Speech</h1>
            <p className="text-muted-foreground">

              Convert your text into natural-sounding speech using AI voices
            </p>
          </div>


        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-2">
          <div className="lg:col-span-1">
            <VoiceSelection
              selectedVoice={selectedVoice}
              onVoiceChange={setSelectedVoice}
            />
          </div>
          <div className="lg:col-span-2 flex flex-col">
            <TextToSpeech selectedVoice={selectedVoice} />
            <div className='flex items-center justify-end py-2'>

            </div>
          </div>

        </div>
      </div>
    </>
  );
};

export default TextToSpeechPage;