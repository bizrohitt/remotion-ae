'use client';

import { useState, useRef } from 'react';

interface TranscriptionResult {
  text: string;
  language: string;
  durationMs: number;
  cues: number;
}

export function TranscriptionUploader() {
  const [dragOver, setDragOver] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<TranscriptionResult | null>(null);
  const [language, setLanguage] = useState('');
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFile = async (file: File) => {
    setIsLoading(true);
    setError(null);
    setResult(null);

    try {
      const formData = new FormData();
      formData.append('file', file);
      if (language) formData.append('language', language);

      const res = await fetch('/api/transcribe', {
        method: 'POST',
        body: formData,
      });

      const data = await res.json() as Record<string, unknown>;
      if (!res.ok) {
        throw new Error((data.error as string) ?? `Transcription failed (${res.status})`);
      }

      const raw = data.raw as Record<string, unknown> | undefined;
      const timeline = data.timeline as Record<string, unknown> | undefined;

      setResult({
        text: (raw?.text as string) ?? '',
        language: (raw?.language as string) ?? 'en',
        durationMs: (raw?.durationMs as number) ?? 0,
        cues: ((timeline?.cues as Array<unknown>)?.length) ?? 0,
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : String(err));
    } finally {
      setIsLoading(false);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setDragOver(false);
    const file = e.dataTransfer.files[0];
    if (file) handleFile(file);
  };

  const handleBrowse = () => fileInputRef.current?.click();

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) handleFile(file);
  };

  const handleClear = () => {
    setResult(null);
    setError(null);
  };

  return (
    <div className="rounded-lg border border-neutral-800 bg-neutral-900 p-4">
      <h3 className="mb-3 text-sm font-semibold text-neutral-200">Transcribe Audio/Video</h3>

      {!result && (
        <>
          <div
            onDrop={handleDrop}
            onDragOver={(e) => { e.preventDefault(); setDragOver(true); }}
            onDragLeave={() => setDragOver(false)}
            onClick={handleBrowse}
            className={`flex cursor-pointer flex-col items-center justify-center rounded-lg border-2 border-dashed p-6 text-center transition-colors ${
              dragOver ? 'border-emerald-500 bg-emerald-950/30' : 'border-neutral-700 hover:border-neutral-500'
            } ${isLoading ? 'pointer-events-none opacity-50' : ''}`}
          >
            <span className="mb-2 text-2xl">🎤</span>
            <p className="text-sm text-neutral-400">
              Drop an audio or video file here
            </p>
            <p className="mt-1 text-xs text-neutral-600">or click to browse</p>
            <input
              ref={fileInputRef}
              type="file"
              accept="audio/*,video/mp4,video/webm"
              onChange={handleFileSelect}
              className="hidden"
            />
          </div>

          <div className="mt-3">
            <label className="block text-xs text-neutral-500 mb-1">
              Language (optional, e.g. en, es, fr)
            </label>
            <input
              type="text"
              value={language}
              onChange={(e) => setLanguage(e.target.value)}
              placeholder="auto-detect"
              className="w-full rounded bg-neutral-800 px-3 py-2 text-sm text-neutral-300 placeholder-neutral-600"
              disabled={isLoading}
            />
          </div>
        </>
      )}

      {isLoading && (
        <div className="flex flex-col items-center gap-3 py-6">
          <span className="inline-block h-6 w-6 animate-spin rounded-full border-2 border-emerald-500 border-t-transparent" />
          <p className="text-sm text-neutral-400">Transcribing audio...</p>
        </div>
      )}

      {error && (
        <div className="rounded bg-red-950/50 p-3 text-sm text-red-400 border border-red-900">
          {error}
        </div>
      )}

      {result && (
        <div className="space-y-3">
          <div className="rounded bg-neutral-800 p-3">
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm font-medium text-emerald-400">✓ Transcription complete</span>
              <button onClick={handleClear} className="text-xs text-neutral-500 hover:text-neutral-300">
                Clear
              </button>
            </div>
            <div className="grid grid-cols-3 gap-2 text-xs">
              <div className="rounded bg-neutral-900 p-2">
                <span className="text-neutral-500">Language</span>
                <p className="text-neutral-200">{result.language}</p>
              </div>
              <div className="rounded bg-neutral-900 p-2">
                <span className="text-neutral-500">Cues</span>
                <p className="text-neutral-200">{result.cues}</p>
              </div>
              <div className="rounded bg-neutral-900 p-2">
                <span className="text-neutral-500">Duration</span>
                <p className="text-neutral-200">{(result.durationMs / 1000).toFixed(1)}s</p>
              </div>
            </div>
          </div>
          <div className="max-h-40 overflow-y-auto rounded bg-neutral-800 p-3">
            <p className="text-xs text-neutral-300 whitespace-pre-wrap leading-relaxed">
              {result.text}
            </p>
          </div>
          <p className="text-xs text-neutral-600">
            Transcription appears in the Subtitle Preview tab. Go to Subtitles tab to view cues.
          </p>
        </div>
      )}

      <p className="mt-3 text-xs text-neutral-600">
        Uses Groq Whisper (free tier). Max file size: 25MB.
      </p>
    </div>
  );
}
