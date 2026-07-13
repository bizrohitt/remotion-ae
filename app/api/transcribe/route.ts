import { NextRequest, NextResponse } from 'next/server';
import { createGroqWhisperProvider } from '@/modules/subtitles/transcription/groqWhisperProvider';
import { TranscriptionService } from '@/modules/subtitles/transcription/transcriptionService';
import { TranscriptionError } from '@/modules/subtitles/transcription/types';
import { scopedLogger } from '@/lib/logger';

const log = scopedLogger('api-transcribe');

export async function POST(request: NextRequest) {
  try {
    const apiKey = process.env.GROQ_API_KEY;
    if (!apiKey) {
      return NextResponse.json(
        { ok: false, error: 'GROQ_API_KEY not configured. Set it in .env.local.' },
        { status: 400 },
      );
    }

    const formData = await request.formData();
    const file = formData.get('file') as File | null;
    const language = (formData.get('language') as string) || undefined;
    const prompt = (formData.get('prompt') as string) || undefined;

    if (!file) {
      return NextResponse.json(
        { ok: false, error: 'Missing required field: file (audio/video file)' },
        { status: 400 },
      );
    }

    const maxSize = 25 * 1024 * 1024;
    if (file.size > maxSize) {
      return NextResponse.json(
        { ok: false, error: 'File too large. Maximum size is 25MB.' },
        { status: 400 },
      );
    }

    const allowedTypes = ['audio/webm', 'audio/mp3', 'audio/mpeg', 'audio/wav', 'audio/ogg', 'video/mp4', 'video/webm'];
    if (!allowedTypes.includes(file.type)) {
      return NextResponse.json(
        { ok: false, error: `Unsupported file type: ${file.type}. Supported: ${allowedTypes.join(', ')}` },
        { status: 400 },
      );
    }

    log.info('Transcribing file', {
      name: file.name,
      type: file.type,
      size: file.size,
      language: language ?? 'auto',
    });

    const arrayBuffer = await file.arrayBuffer();
    const buffer = Buffer.from(arrayBuffer);

    const provider = createGroqWhisperProvider(apiKey);
    const service = new TranscriptionService(provider);

    const { timeline, raw } = await service.transcribeToTimeline(buffer, file.type, { language, prompt });

    log.info('Transcription succeeded', {
      cues: timeline.cues.length,
      durationMs: timeline.durationMs,
    });

    return NextResponse.json({
      ok: true,
      timeline,
      raw: { text: raw.text, language: raw.language, durationMs: raw.durationMs },
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : String(err);
    const code = err instanceof TranscriptionError ? err.code : 'TRANSCRIPTION_FAILED';
    const status = code === 'RATE_LIMITED' ? 429 : code === 'NO_API_KEY' ? 400 : 502;

    log.error('Transcription failed', { error: message, code });
    return NextResponse.json({ ok: false, error: message, code }, { status });
  }
}
