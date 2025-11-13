import { createClient } from "@/utils/supabase/server";
import { createClient as createDeepgramClient } from "@deepgram/sdk";
import { NextRequest, NextResponse } from 'next/server';

export async function POST(req: NextRequest) {
  const { text, voice = 'aura-asteria-en' } = await req.json();
  const supabase = createClient();
  const data = await supabase.auth.getUser();
  const user = data.data.user;

  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  }

  if (!text) {
    return NextResponse.json({ error: 'Text is required' }, { status: 400 });
  }

  // Authenticate and sync user
  const { authenticateAndSyncUser, checkCredits, createInsufficientCreditsResponse, createAuthErrorResponse } = await import('@/lib/auth-middleware')

  const authResult = await authenticateAndSyncUser()
  if (!authResult.success) {
    return NextResponse.json(createAuthErrorResponse(authResult.error), { status: 401 })
  }


  // Check if user has enough credits
  const requiredCredits = 1
  const creditCheck = await checkCredits(user.id, requiredCredits)

  if (!creditCheck.hasEnough) {
    return NextResponse.json(
      createInsufficientCreditsResponse(requiredCredits, creditCheck.available, creditCheck.breakdown),
      { status: 200 }
    )
  }

  const deepgram = createDeepgramClient(process.env.DEEPGRAM_API_KEY!);

  try {
    // Optimize for faster processing
    const response = await deepgram.speak.request(
      { text },
      {
        model: voice,
        encoding: 'linear16', // Keep linear16 for quality
        container: 'wav',
        sample_rate: 24000, // Lower sample rate for faster processing
      }
    );

    const stream = await response.getStream();
    if (stream) {
      const buffer = await getAudioBuffer(stream);

      // Deduct credit after successful generation
      const { UserService } = await import('@/lib/user-service')
      await UserService.deductCredits(user?.id, 1, 'Text-to-speech generation', {
        textLength: text.length,
        voice,
        timestamp: new Date().toISOString()
      })

      return new NextResponse(buffer as any, {
        headers: {
          'Content-Type': 'audio/wav',
          'Content-Length': buffer.length.toString(),
        },
      });
    } else {
      throw new Error('No audio stream received');
    }
  } catch (error) {
    console.error('Error generating audio:', error);
    return NextResponse.json({ error: 'Failed to generate audio' }, { status: 500 });
  }
}

async function getAudioBuffer(response: ReadableStream<Uint8Array>): Promise<Buffer> {
  const reader = response.getReader();
  const chunks: Uint8Array[] = [];

  try {
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      chunks.push(value);
    }
  } finally {
    reader.releaseLock();
  }

  const dataArray = chunks.reduce(
    (acc, chunk) => Uint8Array.from([...acc, ...chunk]),
    new Uint8Array(0)
  );

  return Buffer.from(dataArray.buffer);
}

