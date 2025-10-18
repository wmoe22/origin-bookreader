import React from 'react';

const VoiceSelection = ({
  selectedVoice,
  onVoiceChange,
}: {
  selectedVoice: string;
  onVoiceChange: (voice: string) => void;
}) => {
  const voices = [
    'Rachel', 'Drew', 'Clyde', 'Paul', 'Domi', 'Dave', 'Fin', 'Sarah', 'Antoni',
    'Thomas', 'Charlie', 'George', 'Emily', 'Elli', 'Callum', 'Patrick', 'Harry',
    'Liam', 'Dorothy', 'Josh', 'Arnold', 'Charlotte', 'Matilda', 'Matthew', 'James',
    'Joseph', 'Jeremy', 'Michael', 'Ethan', 'Gigi', 'Freya', 'Grace', 'Daniel',
    'Serena', 'Adam', 'Nicole', 'Bill', 'Jessie', 'Ryan', 'Sam', 'Glinda',
    'Giovanni', 'Mimi'
  ];

  return (
    <div className="bg-gray-100 p-4 rounded-lg">
      <h2 className="text-lg font-semibold mb-2">Choose a Voice</h2>
      <select
        value={selectedVoice}
        onChange={(e) => onVoiceChange(e.target.value)}
        className="w-full p-2 border rounded-md"
      >
        {voices.map((voice) => (
          <option key={voice} value={voice}>
            {voice}
          </option>
        ))}
      </select>
    </div>
  );
};

export default VoiceSelection;