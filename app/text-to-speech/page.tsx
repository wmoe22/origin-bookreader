'use client';
import React, { useState } from 'react';
import VoiceSelection from '@/components/text-to-speech/voice-selection';
import TextToSpeech from '@/components/text-to-speech/text-to-speech';

const TextToSpeechPage = () => {
  const [selectedVoice, setSelectedVoice] = useState('Rachel');

  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-4 p-4">
      <div className="md:col-span-1">
        <VoiceSelection
          selectedVoice={selectedVoice}
          onVoiceChange={setSelectedVoice}
        />
      </div>
      <div className="md:col-span-2">
        <TextToSpeech selectedVoice={selectedVoice} />
      </div>
    </div>
  );
};

export default TextToSpeechPage;