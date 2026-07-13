import type { TranscriptionProvider, TranscriptionResult, TranscriptionOptions } from './types';
import { TranscriptionError } from './types';
import type { SubtitleTimeline } from '@/modules/subtitles/types';
import { scopedLogger } from '@/lib/logger';

const log = scopedLogger('transcription-service');

export class TranscriptionService {
  constructor(private provider: TranscriptionProvider) {}

  get name(): string {
    return this.provider.name;
  }

  async transcribeToTimeline(
    audioBuffer: Buffer,
    mimeType: string,
    options?: TranscriptionOptions,
  ): Promise<{ timeline: SubtitleTimeline; raw: TranscriptionResult }> {
    log.info('Starting transcription', { mimeType, sizeBytes: audioBuffer.length });

    const result = await this.provider.transcribe(audioBuffer, mimeType, options);

    const cues = result.segments
      .filter((seg) => seg.text.trim().length > 0 && seg.endMs > seg.startMs)
      .map((seg, i) => ({
        id: `seg-${i + 1}`,
        startMs: seg.startMs,
        endMs: seg.endMs,
        text: seg.text.trim(),
        plainText: seg.text.trim(),
        words: extractWords(seg.text, seg.startMs, seg.endMs, i),
      }));

    const timeline: SubtitleTimeline = {
      name: 'Transcription',
      language: result.language,
      cues,
      durationMs: result.durationMs,
      meta: {
        format: 'json',
        source: 'groq-whisper',
        importedAt: new Date().toISOString(),
      },
    };

    log.info('Transcription complete', { cues: cues.length, durationMs: result.durationMs });

    return { timeline, raw: result };
  }

  async healthCheck(): Promise<{ ok: boolean; detail: string }> {
    return this.provider.healthCheck();
  }
}

function extractWords(
  text: string,
  startMs: number,
  endMs: number,
  _segmentIndex: number,
): Array<{ word: string; startOffset: number; endOffset: number; index: number }> {
  const words = text.split(/\s+/).filter(Boolean);
  const duration = endMs - startMs;
  if (duration <= 0 || words.length === 0) return [];

  const avgWordDuration = duration / words.length;

  return words.map((w, i) => ({
    word: w.replace(/[^\w'-]/g, ''),
    startOffset: Math.max(0, (i * avgWordDuration) / duration),
    endOffset: Math.min(1, ((i + 1) * avgWordDuration) / duration),
    index: i,
  }));
}
