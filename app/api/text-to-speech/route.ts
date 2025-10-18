import { NextRequest, NextResponse } from 'next/server';
import ElevenLabs from 'elevenlabs-node';

export async function POST(req: NextRequest) {
  const { text, voice = 'Rachel' } = await req.json();

  if (!text) {
    return NextResponse.json({ error: 'Text is required' }, { status: 400 });
  }

  const voiceId = getVoiceId(voice);

  const elevenLabs = new ElevenLabs({
    apiKey: process.env.ELEVENLABS_API_KEY!,
  });

  try {
    const audio = await elevenLabs.generate({
      voice_id: voiceId,
      text,
      model_id: 'eleven_multilingual_v2',
    });

    return new NextResponse(audio, {
      headers: {
        'Content-Type': 'audio/mpeg',
      },
    });
  } catch (error) {
    console.error('Error generating audio:', error);
    return NextResponse.json({ error: 'Failed to generate audio' }, { status: 500 });
  }
}

function getVoiceId(voiceName: string): string {
  const voices: { [key: string]: string } = {
    Rachel: '21m00Tcm4TlvDq8ikWAM',
    Drew: '29vD33N1CtxCmqQRPO9M',
    Clyde: '2EiwWnXFnvU5JabPnv8n',
    Paul: '5Q0t7uMcjvnagumLfvZi',
    Domi: 'AZnzlk1XvdvUeBnXmlld',
    Dave: 'CYw3kZ02Hs0563khs1Fj',
    Fin: 'D38z5RcWu1voky8WS1ja',
    Sarah: 'EXAVITQu4vr4xnSDxMaL',
    Antoni: 'ErXwobaYiN019PkySvjV',
    Thomas: 'GBv7mTt0atIp3Br8iCZE',
    Charlie: 'IKne3meq5aSn9XLyUdCD',
    George: 'JBFqnCBsd6RMkjVDRZzb',
    Emily: 'LcfcDJNUP1GQjkzn1xUU',
    Elli: 'MF3mGyEYCl7XYWbV9V6O',
    Callum: 'N2lVS1w4EtoT3dr4eOWO',
    Patrick: 'ODq5zmih8GrVes37Dizd',
    Harry: 'SOYHLrjzK2X1ezoPC6cr',
    Liam: 'TX3LPaxmHKxFdv7VOQHJ',
    Dorothy: 'ThT5KcBeYPX3keUQqHPh',
    Josh: 'TxGEqnHWrfWFTfGW9XjX',
    Arnold: 'VR6AewLTigWG4xSOh_se',
    Charlotte: 'XB0fDUnXU5aWgS73wZJz',
    Matilda: 'XrExE9yKIg1WjnnlVkGX',
    Matthew: 'Yko7PKHZNXotIFUBG7I9',
    James: 'ZQe5CZNOzRz5RkgtoEta',
    Joseph: 'Zlb1dXrM653N07WRdYd4',
    Jeremy: 'bVMeCyTHy58xNoL34h3p',
    Michael: 'flq6f7yk4E4fJM5XTYuZ',
    Ethan: 'g5CIjZEefmc0592BvDU1',
    Gigi: 'jBpfuIE2ac6zfxDVrc1v',
    Freya: 'jsCqWAovK2LkecY7zXl4',
    Grace: 'oWAxZDx7w5VEj9dCyTzz',
    Daniel: 'onwK4e9ZLuTAKqWW03F9',
    Serena: 'pMsXgVXv3BLzUgSXRplE',
    Adam: 'pNInz6obpgDQGcFmaJgB',
    Nicole: 'piTKgcLEGmPE4e6mEKli',
    Bill: 'pqHfZKP75CvGvFCB5mZ8',
    Jessie: 't0jbNlBVZ17f02VDIeMI',
    Ryan: 'wViXBPUzp2ZZixB1xQuM',
    Sam: 'yoZ06aMmMVBIvb_1AC6A',
    Glinda: 'z9fAnlkpzviPz146aGWa',
    Giovanni: 'zcAOhNBS3c14rBihAFp1',
    Mimi: 'zrHiDhphv9ZnVXBqCLjz',
  };
  return voices[voiceName] || '21m00Tcm4TlvDq8ikWAM'; // Default to Rachel
}