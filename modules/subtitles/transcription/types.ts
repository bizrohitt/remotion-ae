export interface TranscriptionResult {
  text: string;
  segments: TranscriptionSegment[];
  language: string;
  durationMs: number;
}

export interface TranscriptionSegment {
  id: number;
  startMs: number;
  endMs: number;
  text: string;
  avgLogprob?: number;
}

export interface TranscriptionOptions {
  language?: string;
  prompt?: string;
  temperature?: number;
}

export interface TranscriptionProvider {
  name: string;
  transcribe(
    audioBuffer: Buffer,
    mimeType: string,
    options?: TranscriptionOptions,
  ): Promise<TranscriptionResult>;
  healthCheck(): Promise<{ ok: boolean; detail: string }>;
}

export class TranscriptionError extends Error {
  constructor(
    message: string,
    public code: string = 'TRANSCRIPTION_FAILED',
    public details?: unknown,
  ) {
    super(message);
    this.name = 'TranscriptionError';
  }
}
