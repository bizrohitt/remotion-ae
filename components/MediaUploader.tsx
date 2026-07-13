'use client';

import { useRef, useState, useCallback } from 'react';

interface UploadedFile {
  id: string;
  name: string;
  type: 'image' | 'video' | 'audio' | 'other';
  size: string;
  url: string;
  mime: string;
}

const TYPE_ICONS: Record<string, string> = {
  image: '🖼️',
  video: '🎬',
  audio: '🎵',
  other: '📄',
};

function detectType(mime: string): UploadedFile['type'] {
  if (mime.startsWith('image/')) return 'image';
  if (mime.startsWith('video/')) return 'video';
  if (mime.startsWith('audio/')) return 'audio';
  return 'other';
}

function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

export function MediaUploader() {
  const inputRef = useRef<HTMLInputElement>(null);
  const [files, setFiles] = useState<UploadedFile[]>([]);
  const [isDragging, setIsDragging] = useState(false);

  const addFiles = useCallback((rawFiles: FileList | null) => {
    if (!rawFiles) return;
    const newEntries: UploadedFile[] = Array.from(rawFiles).map((f) => ({
      id: `${f.name}-${Date.now()}-${Math.random()}`,
      name: f.name,
      type: detectType(f.type),
      size: formatBytes(f.size),
      url: URL.createObjectURL(f),
      mime: f.type,
    }));
    setFiles((prev) => [...prev, ...newEntries]);
  }, []);

  const removeFile = (id: string) => {
    setFiles((prev) => {
      const target = prev.find((f) => f.id === id);
      if (target) URL.revokeObjectURL(target.url);
      return prev.filter((f) => f.id !== id);
    });
  };

  const onDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    addFiles(e.dataTransfer.files);
  };

  return (
    <div className="space-y-4 animate-fade-up" style={{ animationDelay: '0.05s' }}>
      <p className="section-label">Reference Media</p>

      {/* Drop zone */}
      <div
        className={`upload-zone flex flex-col items-center justify-center gap-3 py-8 px-4 text-center transition-all ${isDragging ? 'drag-over' : ''}`}
        onClick={() => inputRef.current?.click()}
        onDragOver={(e) => { e.preventDefault(); setIsDragging(true); }}
        onDragLeave={() => setIsDragging(false)}
        onDrop={onDrop}
        role="button"
        tabIndex={0}
        onKeyDown={(e) => { if (e.key === 'Enter') inputRef.current?.click(); }}
        aria-label="Upload reference media files"
      >
        <div className="flex gap-3 text-3xl animate-float">
          <span>🖼️</span><span>🎬</span><span>🎵</span>
        </div>
        <div>
          <p className="text-sm font-semibold" style={{ color: 'var(--text-primary)' }}>
            Drop files here or <span className="gradient-text">click to browse</span>
          </p>
          <p className="mt-1 text-xs" style={{ color: 'var(--text-muted)' }}>
            Images, Videos, Audio — any format accepted
          </p>
        </div>
        <input
          ref={inputRef}
          type="file"
          multiple
          accept="image/*,video/*,audio/*,.pdf,.txt,.srt,.vtt"
          className="hidden"
          onChange={(e) => addFiles(e.target.files)}
        />
      </div>

      {/* File list */}
      {files.length > 0 && (
        <div className="space-y-2">
          {files.map((file) => (
            <div
              key={file.id}
              className="glass flex items-center gap-3 p-3 animate-fade-in"
              style={{ borderRadius: '10px' }}
            >
              {/* Thumbnail / icon */}
              {file.type === 'image' ? (
                <img
                  src={file.url}
                  alt={file.name}
                  className="h-10 w-10 rounded-md object-cover flex-shrink-0"
                />
              ) : (
                <span className="flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-md text-xl"
                  style={{ background: 'var(--bg-panel)' }}>
                  {TYPE_ICONS[file.type]}
                </span>
              )}

              {/* Info */}
              <div className="flex-1 min-w-0">
                <p className="truncate text-sm font-medium" style={{ color: 'var(--text-primary)' }}>
                  {file.name}
                </p>
                <p className="text-xs" style={{ color: 'var(--text-muted)' }}>
                  {file.type} · {file.size}
                </p>
              </div>

              {/* Remove */}
              <button
                onClick={() => removeFile(file.id)}
                className="flex-shrink-0 rounded-full p-1.5 text-xs transition-all hover:scale-110"
                style={{ color: 'var(--text-muted)', background: 'var(--bg-panel)' }}
                aria-label={`Remove ${file.name}`}
              >
                ✕
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
