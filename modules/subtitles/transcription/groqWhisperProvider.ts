import type { TranscriptionProvider, TranscriptionResult, TranscriptionOptions } from './types';
import { TranscriptionError } from './types';
import { scopedLogger } from '@/lib/logger';

const log = scopedLogger('groq-whisper');

const DEFAULT_MODEL = 'whisper-large-v3';
const BASE_URL = 'https://api.groq.com/openai/v1/audio/transcriptions';
const TIMEOUT_MS = 120_000;

export function createGroqWhisperProvider(apiKey: string): TranscriptionProvider {
  if (!apiKey) {
    log.warn('No GROQ_API_KEY set. Transcription will fail until configured.');
  }

  return {
    name: 'Groq Whisper',

    async transcribe(
      audioBuffer: Buffer,
      mimeType: string,
      options?: TranscriptionOptions,
    ): Promise<TranscriptionResult> {
      if (!apiKey) {
        throw new TranscriptionError('GROQ_API_KEY is not configured.', 'NO_API_KEY');
      }

      const model = DEFAULT_MODEL;
      const fileName = `audio.${mimeType.split('/')[1] ?? 'webm'}`;

      log.info('Transcribing audio', { model, mimeType, sizeBytes: audioBuffer.length });

      const formData = new FormData();
      const blob = new Blob([audioBuffer as unknown as BlobPart], { type: mimeType });
      formData.append('file', blob, fileName);
      formData.append('model', model);
      formData.append('response_format', 'verbose_json');

      if (options?.language) formData.append('language', options.language);
      if (options?.prompt) formData.append('prompt', options.prompt);
      if (options?.temperature !== undefined) {
        formData.append('temperature', String(options.temperature));
      }

      const response = await fetch(BASE_URL, {
        method: 'POST',
        headers: { Authorization: `Bearer ${apiKey}` },
        body: formData,
        signal: AbortSignal.timeout(TIMEOUT_MS),
      });

      if (!response.ok) {
        const body = await response.text();
        if (response.status === 429) {
          throw new TranscriptionError('Groq rate limit hit. Wait a moment and retry.', 'RATE_LIMITED', { body });
        }
        throw new TranscriptionError(
          `Groq Whisper API error ${response.status}: ${body}`,
          'API_ERROR',
          { status: response.status, body },
        );
      }

      const data = await response.json() as {
        text: string;
        segments: Array<{
          id: number;
          start: number;
          end: number;
          text: string;
          avg_logprob?: number;
          no_speech_prob?: number;
        }>;
        language?: string;
      };

      const segments = (data.segments ?? []).map((seg) => ({
        id: seg.id,
        startMs: Math.round(seg.start * 1000),
        endMs: Math.round(seg.end * 1000),
        text: seg.text.trim(),
        avgLogprob: seg.avg_logprob,
      }));

      const durationMs = segments.length > 0 ? segments[segments.length - 1].endMs : 0;

      log.info('Transcription complete', {
        segments: segments.length,
        durationMs,
        language: data.language,
        textLength: data.text.length,
      });

      return {
        text: data.text.trim(),
        segments,
        language: data.language ?? 'en',
        durationMs,
      };
    },

    async healthCheck() {
      if (!apiKey) {
        return { ok: false, detail: 'GROQ_API_KEY not set' };
      }
      try {
        const res = await fetch('https://api.groq.com/openai/v1/models', {
          headers: { Authorization: `Bearer ${apiKey}` },
          signal: AbortSignal.timeout(10_000),
        });
        if (res.ok) return { ok: true, detail: 'Groq Whisper available' };
        return { ok: false, detail: `HTTP ${res.status}` };
      } catch (e) {
        return { ok: false, detail: `Unreachable: ${String(e)}` };
      }
    },
  };
}
